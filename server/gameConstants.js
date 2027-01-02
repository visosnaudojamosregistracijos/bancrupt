// ============================================
// server/gameConstants.js
// Bendros konstantos visam žaidimui
// ============================================

module.exports = {
    // ============================================
    // SPALVŲ GRUPĖS (sklypai pagal spalvą)
    // ============================================
   COLOR_GROUPS: {
    '#ffd700': [1, 3],           // Telšiai, Plungė
    '#4a90d9': [6, 7, 9],        // Kėdainiai, Ariogala, Ramygala
    '#ff8c00': [10, 12, 15],     // Utena, Anykščiai, Zarasai   ← PAKEISTA!
    '#9b59b6': [17, 18, 20],     // Mažeikiai, Skuodas, N.Akmenė
    '#e74c3c': [22, 23, 25],     // Marijampolė, Vilkaviškis, Kalvarija
    '#8B6914': [27, 29, 30],     // Alytus, Lazdijai, Druskininkai
    '#1abc9c': [31, 33, 34],     // Panevėžys, Pasvalys, Kupiškis
    '#ff69b4': [35, 36, 38],     // Šiauliai, Kuršėnai, Radviliškis
    '#2c3e50': [39, 40, 41],     // Klaipėda, Palanga, Gargždai
    '#1a237e': [43, 45, 47],     // Kaunas, Garliava, Raudondvaris
    '#bdc3c7': [49, 51]          // Trakai, Vilnius
},

    // ============================================
    // SERVICE GRUPĖS
    // ============================================
    // SERVICE1: DUJOS, ŠIUKŠLĖS, ELEKTRA, VANDUO
    SERVICE1_IDS: [2, 14, 28, 44],
    
    // SERVICE2: ORO UOSTAS, GEL. STOTIS, UOSTAS, AUTOBUSŲ STOTIS
    SERVICE2_IDS: [8, 19, 37, 46],

    // SERVICE3: CIRKAS, VETERINORIUS, SAUNA, AKROPOLIS
    SERVICE3_IDS: [11, 24, 32, 48],

    // Fiksuota nuoma pagal turimų langelių skaičių (service1, service2, service3)
    SERVICE_RENT: {
        1: 50,
        2: 100,
        3: 150,
        4: 200
    },

    // ============================================
    // KAINŲ KOEFICIENTAI
    // ============================================
    // Pardavimas bankui (80% kortelės vertės)
    BANK_BUYBACK_RATIO: 0.8,
    
    // Aukciono startinė kaina (70% kortelės vertės)
    AUCTION_START_RATIO: 0.7,
    
    // Namo statyba (100% sklypo vertės)
    BUILD_COST_RATIO: 1.0,
    
    // Viešbučio statyba (100% sklypo vertės)
    HOTEL_COST_RATIO: 1.0,
    
    // Namo griovimo grąža (75% statybos kainos – kaip ir viešbučio)
    DEMOLISH_REFUND_RATIO: 0.75,
    
    // Viešbučio griovimo grąža (75% sklypo vertės)
    HOTEL_DEMOLISH_REFUND: 0.75,
    
    // Bazinė nuoma (10% sklypo vertės)
    RENT_BASE_RATIO: 0.1,
    
    // Nuomos daugikliai (nebereikalingi, nes naudojama nauja formulė)
    // RENT_MULTIPLIERS: [10, 20, 30, 40, 50],

    // ============================================
    // ŽAIDIMO KONSTANTOS
    // ============================================
    // Pradinis žaidėjo kapitalas
    START_MONEY: 1500,
    
    // Bonusas praėjus START (nesustojus)
    START_BONUS: 200,
    
    // Bonusas atsistojus ant START
    START_LAND_BONUS: 300,

    // 🚕 TAKSI (26 langelis): nuveža į pasirinktą langelį pirmyn
    TAXI_FIELD_ID: 26,
    TAXI_COST: 100,
    TAXI_TIMEOUT: 30000,
    TAXI_FORBIDDEN: [16, 26, 42],

    // 🎡 LAIMĖS RATAS (4 langelis): visi sektoriai vienodai tikėtini
    WHEEL_FIELD_ID: 4,
    WHEEL_TIMEOUT: 30000,          // tiek laukiama, kol žaidėjas pats užsuks (po to suka automatiškai)
    WHEEL_SPIN_MIN_MS: 3000,
    WHEEL_SPIN_MAX_MS: 5000,
    WHEEL_SECTORS: [
        { type: 'money', amount: 50 },
        { type: 'money', amount: -50 },
        { type: 'money', amount: 100 },
        { type: 'jail' },
        { type: 'money', amount: 150 },
        { type: 'money', amount: -100 },
        { type: 'taxi' },
        { type: 'money', amount: 200 },
        { type: 'collect', amount: 25 },     // gauni po €25 iš kiekvieno žaidėjo
        { type: 'money', amount: -150 },
        { type: 'money', amount: 300 },
        { type: 'nothing' },
        { type: 'money', amount: -200 },
        { type: 'pay_each', amount: 25 },    // moki po €25 kiekvienam žaidėjui
        { type: 'money', amount: 500 }
    ],

    // 🏗️ Statybų langas po sustojimo (kiekvienas pastatytas namas laiką atnaujina)
    // 📱 Metė kauliukus, bet naršyklė nepranešė, kad figūrėlė sustojo (užrakintas telefonas) – langelį apdoroja serveris
    FIELD_FALLBACK_MS: 15000,
    FIELD_FALLBACK_OFFLINE_MS: 2500,   // kai ryšys jau nutrūko

    BUILD_WINDOW_MS: 15000,
    TURN_MAX_MS: 180000,          // ⏱️ ėjimo laikmatis po veiksmų atsinaujina, bet ne ilgiau nei 3 min
    TURN_RESUME_MIN_MS: 20000,    // po aukciono / mainų – bent 20 s
    WINDOW_PAUSE_ALIVE_MS: 40000,   // ⏸️ su botais: atidaryto lango pauzė galioja tiek nuo paskutinio patvirtinimo
    TRADE_PAUSE_MAX_MS: 60000,    // laukiant atsakymo į mainus laikmatis stovi ne ilgiau nei 60 s

    // 🎲 Figūrėlių formos (žaidėjas renkasi laukimo kambaryje)
    PIECES: ['pawn', 'cup', 'lamp', 'cat', 'knight', 'piggy', 'basketball', 'tractor'],
    
    // Kalėjimo išpirkimas
    JAIL_FINE: 50,
    
    // Maksimalus žaidėjų skaičius
    MAX_PLAYERS: 8,

    // ============================================
    // VOTE-KICK KONSTANTOS
    // ============================================
    // Kiek balsų reikia UŽ pašalinimą (pagal žaidėjų skaičių)
    VOTE_KICK_REQUIRED: { 3: 2, 4: 3, 5: 3, 6: 4, 7: 4, 8: 5 },
    
    // Balsavimo trukmė (ms)
    VOTE_KICK_DURATION: 60000,

    // ============================================
    // AUKCIONO KONSTANTOS
    // ============================================
    // Aukciono trukmė (ms)
    AUCTION_DURATION: 60000,

    // 🏛️ Skola: tiek laiko žaidėjas turi susimokėti pats, po to antstolis parduoda jo turtą aukcione
    DEBT_MS: 60000,
    DEBT_GRACE_MS: 2500,         // tiek palaukiama, kol pasirodo nuomos ar mokesčio pranešimas
    DEBT_RECHECK_MS: 5000,
    BAILIFF_AUCTION_MS: 30000,
    
    // Pratęsimas po kiekvieno bid'o (ms)
    AUCTION_EXTENSION: 10000,

    // ============================================
    // PIRKIMO TIMEOUT
    // ============================================
    // Kiek laiko žaidėjas turi nuspręsti pirkti (ms)
    BUY_TIMEOUT: 30000,

    // ============================================
    // AFK (neaktyvus žaidėjas, naršyklė atidaryta)
    // ============================================
    // Ėjimo laikas pagal AFK lygį: 0 – normalus, 1 – po pirmo auto ėjimo, 2+ – toliau AFK
    AFK_TURN_TIMES: [60000, 20000, 5000],
    // Pirkimo sprendimo laikas pagal AFK lygį
    AFK_BUY_TIMES: [30000, 10000, 5000],
    // Jei ėjimai daromi automatiškai tiek laiko be pertraukos – priverstinis bankrotas
    AFK_BANKRUPT_MS: 10 * 60 * 1000,

    // ============================================
    // ATSIJUNGIMAS (naršyklė uždaryta)
    // ============================================
    // Jei žaidėjas negrįžta per tiek laiko – automatinis bankrotas
    DISCONNECT_BANKRUPT_MS: 10 * 60 * 1000,

    // ============================================
    // ŽAIDĖJŲ SPALVOS
    // ============================================
    PLAYER_COLORS: [
        '#9c0505', '#e2de00', '#5506d3', '#05b130',
        '#000000', '#00adc4', '#492b1f', '#0609d6'
    ]
};