// ============================================
// server/pausedGames.js – ⏸️ ŽAIDIMO PAUZĖ (išsaugojimas DB ir atkūrimas)
// 1 etapas: žaidimas su botais (vienas registruotas žaidėjas + botai).
// Sustabdytas žaidimas laikomas lentelėje paused_games, kad išliktų ir po serverio perkrovimo.
// Neaktyvūs (netęsti) sustabdyti žaidimai ištrinami po PAUSE_KEEP_DAYS dienų.
// ============================================
const Game = require('./gameLogic');

const PAUSE_KEEP_DAYS = 30;

// Laukai, kurių nesaugom (funkcijos, laikmačiai, pagalbiniai objektai, statinė lenta)
const SKIP_KEYS = new Set([
    'emitFunction', 'buildingLogic', 'tradingLogic', 'demolishLogic', 'board',
    'botLoopInterval', 'turnTimer', 'buyTimeoutTimer', 'taxiTimer', 'wheelTimer',
    'buildWindowTimer', 'voteKickTimer', 'disconnectTimers', 'reservedColors', '_idleSince', 'fieldFallback', 'debts', 'debtTimer'
]);

async function init(pool) {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS paused_games (
            game_id    VARCHAR(12) PRIMARY KEY,
            user_ids   JSONB NOT NULL,
            summary    JSONB NOT NULL,
            state      JSONB NOT NULL,
            paused_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            created_at TIMESTAMPTZ
        )
    `);
}

// Ar dabar galima sustabdyti? Grąžina klaidos tekstą arba null
function pauseBlockReason(game, playerId, userId, L) {
    if (!game.gameStarted || game.gameFinished) return L('srv.pause.notStarted');
    const me = game.getPlayerById(playerId);
    if (!me || me.isBot || me.bankrupt || me.left || me.kicked) return L('srv.pause.notInGame');
    if (!userId || String(me.userId) !== String(userId)) return L('srv.pause.onlyRegistered');
    const otherHumans = game.players.filter(p => !p.isBot && p.id !== me.id && !p.bankrupt && !p.left && !p.kicked);
    if (otherHumans.length > 0) return L('srv.pause.onlyWithBots');
    if (game.currentTurn !== me.id) return L('srv.pause.waitYourTurn');
    const busy = game.isRolling || game.waitingForBuy || game.pendingFieldPlayerId !== null && game.pendingFieldPlayerId !== undefined ||
        game.waitingForTaxi || game.waitingForWheel || game.waitingForBuild || game.activeVoteKick || (game.debts && game.debts.size > 0) ||
        game.botTurnInProgress || (game.tradingLogic && game.tradingLogic.auctions && game.tradingLogic.auctions.size > 0);
    if (busy) return L('srv.pause.waitCalm');
    return null;
}

// Sustabdyti visus žaidimo laikmačius
function stopAllTimers(game) {
    try { if (typeof game.clearTurnTimer === 'function') game.clearTurnTimer(); } catch (e) {}
    ['turnTimer', 'buyTimeoutTimer', 'taxiTimer', 'wheelTimer', 'buildWindowTimer', 'voteKickTimer'].forEach(k => {
        if (game[k]) { try { clearTimeout(game[k]); } catch (e) {} game[k] = null; }
    });
    if (game.disconnectTimers) {
        Object.values(game.disconnectTimers).forEach(t => { try { clearTimeout(t); } catch (e) {} });
        game.disconnectTimers = {};
    }
    if (typeof game.stopDebts === 'function') game.stopDebts();
    game.turnTimerEndTime = null;
    game.buyTimeoutEndTime = null;
}

function serialize(game) {
    const state = {};
    for (const key of Object.keys(game)) {
        if (SKIP_KEYS.has(key)) continue;
        const v = game[key];
        if (typeof v === 'function') continue;
        if (v && typeof v === 'object' && v.constructor && v.constructor.name === 'Timeout') continue;
        state[key] = v;
    }
    // Žaidėjai: slaptus laukus (raktą grįžimui ir paskyros ID) išsaugom atskirai
    state.players = game.players.map(p => Object.assign({}, p, { token: p.token, userId: p.userId === undefined ? null : p.userId }));
    state.reservedColors = game.reservedColors instanceof Map ? [...game.reservedColors.entries()] : [];
    return JSON.parse(JSON.stringify(state));
}

function restore(state) {
    const game = new Game();
    for (const key of Object.keys(state)) {
        if (SKIP_KEYS.has(key) || key === 'players') continue;
        game[key] = state[key];
    }
    game.reservedColors = new Map(Array.isArray(state.reservedColors) ? state.reservedColors : []);
    game.players = (state.players || []).map(p => {
        const pl = Object.assign({}, p, { socketId: null, ip: null });
        if (!pl.isBot) pl.isActive = false;
        if (typeof Game.hidePrivatePlayerFields === 'function') Game.hidePrivatePlayerFields(pl);
        return pl;
    });
    game.disconnectTimers = {};
    game.turnTimer = null; game.turnTimerEndTime = null; game.turnPausedAt = null;
    game.buyTimeoutTimer = null; game.taxiTimer = null; game.wheelTimer = null;
    game.buildWindowTimer = null; game.voteKickTimer = null;
    game.isRolling = false; game.botTurnInProgress = false;
    game.lastActivity = Date.now();
    return game;
}

function makeSummary(game) {
    return {
        players: game.players.filter(p => !p.left && !p.kicked).map(p => ({
            name: p.name, isBot: !!p.isBot, money: p.money, bankrupt: !!p.bankrupt,
            color: p.color, properties: (p.properties || []).length
        })),
        turns: Array.isArray(game.turnHistory) ? game.turnHistory.length : 0
    };
}

async function save(pool, game) {
    const userIds = game.players.filter(p => !p.isBot && p.userId !== null && p.userId !== undefined && !p.left && !p.kicked).map(p => String(p.userId));
    await pool.query(
        `INSERT INTO paused_games (game_id, user_ids, summary, state, paused_at, created_at)
         VALUES ($1, $2, $3, $4, NOW(), to_timestamp($5 / 1000.0))
         ON CONFLICT (game_id) DO UPDATE SET user_ids = EXCLUDED.user_ids, summary = EXCLUDED.summary,
             state = EXCLUDED.state, paused_at = NOW()`,
        [game.gameId, JSON.stringify(userIds), JSON.stringify(makeSummary(game)), JSON.stringify(serialize(game)), game.createdAt || Date.now()]
    );
}

async function listForUser(pool, userId) {
    const r = await pool.query(
        `SELECT game_id, summary, paused_at FROM paused_games
         WHERE user_ids @> $1::jsonb ORDER BY paused_at DESC LIMIT 20`,
        [JSON.stringify([String(userId)])]
    );
    return r.rows.map(row => ({
        gameId: row.game_id,
        summary: row.summary,
        pausedAt: row.paused_at,
        expiresAt: new Date(new Date(row.paused_at).getTime() + PAUSE_KEEP_DAYS * 86400000)
    }));
}

async function load(pool, gameId, userId) {
    const r = await pool.query(
        `SELECT game_id, state FROM paused_games WHERE game_id = $1 AND user_ids @> $2::jsonb`,
        [String(gameId), JSON.stringify([String(userId)])]
    );
    return r.rows[0] || null;
}

async function remove(pool, gameId) {
    await pool.query('DELETE FROM paused_games WHERE game_id = $1', [String(gameId)]);
}

async function cleanup(pool) {
    const r = await pool.query(`DELETE FROM paused_games WHERE paused_at < NOW() - ($1 || ' days')::interval`, [String(PAUSE_KEEP_DAYS)]);
    if (r.rowCount) console.log(`🗑️ Ištrinta senų sustabdytų žaidimų: ${r.rowCount}`);
}

module.exports = { init, pauseBlockReason, stopAllTimers, serialize, restore, save, listForUser, load, remove, cleanup, PAUSE_KEEP_DAYS };
