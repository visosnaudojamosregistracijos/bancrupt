// ============================================================
// 🟢 NAUJAS LENTOS VIDURYS – vienas žalias stalas vietoj šešių langų (išvaizda – stalas.css)
// Lenta ir langeliai nekeičiami. Senas vidurys: Nustatymai → Lentos vidurys → Senas.
// Rodomas su šviesia tema (tamsi ir neoninė turi savo išvaizdą).
// ============================================================
const STALAS_KEY = 'bancrupt_boardMiddle';

// 🔧 Ką mato žaidėjas, kuris pats nieko nepasirinko: 'senas' – naujas vidurys dar bandomas, 'naujas' – įjungtas visiems
const STALAS_DEFAULT = 'senas';
function stalasPref() { let v = null; try { v = localStorage.getItem(STALAS_KEY); } catch (e) {} return (v || STALAS_DEFAULT) === 'naujas'; }
function stalasOn() { return !!document.body && document.body.classList.contains('stalas'); }

function applyStalas() {
    const b = document.body;
    if (!b) return;
    const on = stalasPref() && !b.classList.contains('dark-mode') && !b.classList.contains('theme-neon');
    const was = b.classList.contains('stalas');
    b.classList.toggle('stalas', on);
    if (on) { stalasTabs(); stalasUpdate(typeof gameState !== 'undefined' ? gameState : null); }
    if (on === was) return;
    stalasTab('');
    if (typeof fitPlayersList === 'function') fitPlayersList();
    setTimeout(() => window.dispatchEvent(new Event('resize')), 60);   // kauliukai ir šešėliai prisitaiko prie naujo dydžio
}
function stSetBoardMiddle(v) {
    try { localStorage.setItem(STALAS_KEY, v === 'senas' ? 'senas' : 'naujas'); } catch (e) {}
    applyStalas();
    if (typeof playClickSound === 'function') playClickSound();
    if (typeof renderSettingsModal === 'function') renderSettingsModal();
}

// 💬 / 📜 Pokalbiai ir žurnalas atsidaro mygtukais; dar kartą paspaudus – užsidaro
function stalasTab(v) {
    const b = document.body;
    b.classList.toggle('st-chat', v === 'chat');
    b.classList.toggle('st-journal', v === 'journal');
    document.querySelectorAll('#stTabs button').forEach(x => {
        const on = x.dataset.tab === v;
        x.classList.toggle('on', on);
        x.setAttribute('aria-expanded', on ? 'true' : 'false');
        if (on) x.classList.remove('new');
    });
    const box = v && document.getElementById(v === 'journal' ? 'journal' : 'chatMessages');
    if (box) box.scrollTop = box.scrollHeight;
}
function stalasTabs() {
    if (document.getElementById('stTabs')) return;
    const mid = document.querySelector('#board .row-middle-center');
    if (!mid) return;
    const t = document.createElement('div');
    t.id = 'stTabs';
    t.innerHTML = '<button type="button" data-tab="chat" data-i18n="stalas.chat"></button><button type="button" data-tab="journal" data-i18n="stalas.journal"></button>';
    t.querySelectorAll('button').forEach(x => {
        x.textContent = tt('stalas.' + x.dataset.tab, x.dataset.tab === 'chat' ? 'Pokalbiai' : 'Žurnalas');
        x.setAttribute('aria-expanded', 'false');
        x.onclick = () => {
            stalasTab(document.body.classList.contains('st-' + x.dataset.tab) ? '' : x.dataset.tab);
            if (typeof playClickSound === 'function') playClickSound();
        };
    });
    mid.appendChild(t);
    // Nauja žinutė, kai pokalbiai uždaryti – raudonas taškas ant mygtuko
    const chat = document.getElementById('chatMessages');
    let n = chat ? chat.children.length : 0;
    if (chat) new MutationObserver(() => {
        const more = chat.children.length > n;
        n = chat.children.length;
        if (more && !document.body.classList.contains('st-chat')) t.querySelector('[data-tab="chat"]').classList.add('new');
    }).observe(chat, { childList: true });
}

// Po „Dabar eina“ – kur tas žaidėjas stovi; mano sklypų kortelės išdėliojamos vėduokle (kviečia updateUI)
function stalasUpdate(state) {
    if (!stalasOn() || !state || !state.players) return;
    const p = state.players.find(x => x.id === state.currentTurn);
    const name = document.getElementById('turnIndicatorName');
    if (name) {
        let pos = document.getElementById('stTurnPos');
        if (!pos) { pos = document.createElement('div'); pos.id = 'stTurnPos'; name.after(pos); }
        const f = p && state.board && state.board[p.position];
        const txt = f ? tt('stalas.standsOn', 'Stovi:') + ' ' + (trCellName(f.name) || p.position) : '';
        if (pos.textContent !== txt) pos.textContent = txt;
    }
    const c1 = document.getElementById('center-1');
    if (c1) c1.dataset.stTitle = tt('stalas.myProps', 'Tavo sklypai');
    const box = document.querySelector('#center-1 > .mini-cards-container');
    if (box) {
        const cards = box.querySelectorAll('.mini-card');
        box.style.setProperty('--n', cards.length || 1);
        cards.forEach((c, i) => c.style.setProperty('--r', cards.length > 1 ? ((i / (cards.length - 1) - 0.5) * Math.min(16, cards.length * 4)).toFixed(1) + 'deg' : '0deg'));
    }
}
