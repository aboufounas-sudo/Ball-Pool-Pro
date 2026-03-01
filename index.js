// ============================================================
//  8 Ball Pool Pro – Full Game Engine + LocalStorage Database
// ============================================================

/* ======= DATABASE (localStorage) ======= */
const DB = {
    _key: 'pool8_db',
    _get() { return JSON.parse(localStorage.getItem(this._key) || '{"users":{}}'); },
    _save(db) { localStorage.setItem(this._key, JSON.stringify(db)); },

    register(username, password, avatar) {
        const db = this._get();
        if (db.users[username.toLowerCase()]) return { ok: false, msg: 'Ce nom est déjà pris.' };
        if (username.length < 2) return { ok: false, msg: 'Nom trop court (min 2).' };
        if (password.length < 3) return { ok: false, msg: 'Mot de passe trop court (min 3).' };
        db.users[username.toLowerCase()] = {
            username,
            password,
            avatar: parseInt(avatar),
            coins: 1000,
            cash: 5,
            xp: 0,
            level: 1,
            wins: 0,
            losses: 0,
            totalGames: 0,
            totalPocketed: 0,
            winStreak: 0,
            bestStreak: 0,
            history: [],
            ownedCues: ['basic'],
            selectedCue: 'basic',
            created: Date.now()
        };
        this._save(db);
        return { ok: true };
    },

    login(username, password) {
        const db = this._get();
        const u = db.users[username.toLowerCase()];
        if (!u) return { ok: false, msg: 'Utilisateur introuvable.' };
        if (u.password !== password) return { ok: false, msg: 'Mot de passe incorrect.' };
        return { ok: true, user: u };
    },

    getUser(username) {
        const db = this._get();
        return db.users[username.toLowerCase()] || null;
    },

    updateUser(username, data) {
        const db = this._get();
        const key = username.toLowerCase();
        if (!db.users[key]) return;
        Object.assign(db.users[key], data);
        this._save(db);
    },

    addMatchResult(username, result) {
        const db = this._get();
        const key = username.toLowerCase();
        if (!db.users[key]) return;
        const u = db.users[key];
        u.history.unshift(result);
        if (u.history.length > 20) u.history.pop();
        u.totalGames++;
        if (result.won) {
            u.wins++;
            u.winStreak++;
            if (u.winStreak > u.bestStreak) u.bestStreak = u.winStreak;
            u.coins += result.coins;
        } else {
            u.losses++;
            u.winStreak = 0;
            u.coins = Math.max(0, u.coins - result.coins);
        }
        u.xp += result.xp;
        u.level = Math.floor(u.xp / 500) + 1;
        u.totalPocketed += (result.pocketed || 0);
        this._save(db);
        return db.users[key];
    }
};

/* ======= AVATAR DATA ======= */
const AVATARS = ['🧑','👨','👩','🧔','👱','🦸'];

/* ======= CUE COLLECTION ======= */
const CUES = [
    {
        id: 'basic',
        name: 'Queue Basique',
        price: 0,
        currency: 'coins',
        rarity: 'common',
        icon: '🏠',
        desc: 'La queue de départ. Simple mais fiable.',
        colors: [
            { stop: 0, color: '#f8ecd4' },
            { stop: 0.06, color: '#fceabb' },
            { stop: 0.1, color: '#d4a44a' },
            { stop: 0.55, color: '#b07830' },
            { stop: 1, color: '#4a2010' }
        ],
        tipColor: '#cef',
        width: 7,
        stripes: null
    },
    {
        id: 'patriot',
        name: 'Queue Patriote',
        price: 500,
        currency: 'coins',
        rarity: 'common',
        icon: '🇫🇷',
        desc: 'Bleu, blanc, rouge – un classique indémodable.',
        colors: [
            { stop: 0, color: '#ffffff' },
            { stop: 0.15, color: '#2255cc' },
            { stop: 0.35, color: '#ffffff' },
            { stop: 0.55, color: '#dd2222' },
            { stop: 0.75, color: '#ffffff' },
            { stop: 1, color: '#2255cc' }
        ],
        tipColor: '#88ccff',
        width: 7,
        stripes: { color: 'rgba(255,255,255,0.3)', width: 3, gap: 18 }
    },
    {
        id: 'golden',
        name: 'Queue Dorée',
        price: 1500,
        currency: 'coins',
        rarity: 'rare',
        icon: '✨',
        desc: 'Recouverte d\'or pur. Brillance garantie.',
        colors: [
            { stop: 0, color: '#fff8dc' },
            { stop: 0.1, color: '#ffd700' },
            { stop: 0.3, color: '#ffaa00' },
            { stop: 0.6, color: '#daa520' },
            { stop: 0.85, color: '#b8860b' },
            { stop: 1, color: '#8b6914' }
        ],
        tipColor: '#ffffcc',
        width: 7,
        stripes: { color: 'rgba(255,255,200,0.2)', width: 2, gap: 12 }
    },
    {
        id: 'inferno',
        name: 'Queue Inferno',
        price: 2500,
        currency: 'coins',
        rarity: 'rare',
        icon: '🔥',
        desc: 'Forgée dans les flammes. Rouge incandescent.',
        colors: [
            { stop: 0, color: '#ffcc33' },
            { stop: 0.15, color: '#ff6600' },
            { stop: 0.35, color: '#cc0000' },
            { stop: 0.6, color: '#990000' },
            { stop: 0.85, color: '#330000' },
            { stop: 1, color: '#1a0000' }
        ],
        tipColor: '#ff9966',
        width: 8,
        stripes: { color: 'rgba(255,200,0,0.15)', width: 2, gap: 14 }
    },
    {
        id: 'ice',
        name: 'Queue Glaciale',
        price: 3000,
        currency: 'coins',
        rarity: 'rare',
        icon: '❄️',
        desc: 'Taillée dans la glace éternelle. Précision givrée.',
        colors: [
            { stop: 0, color: '#e0f8ff' },
            { stop: 0.1, color: '#a0d8ef' },
            { stop: 0.3, color: '#60b0e0' },
            { stop: 0.55, color: '#3088cc' },
            { stop: 0.8, color: '#1860a0' },
            { stop: 1, color: '#103860' }
        ],
        tipColor: '#ccf0ff',
        width: 7,
        stripes: { color: 'rgba(200,240,255,0.25)', width: 2, gap: 10 }
    },
    {
        id: 'venom',
        name: 'Queue Venin',
        price: 5000,
        currency: 'coins',
        rarity: 'epic',
        icon: '🐍',
        desc: 'Toxique et mortelle. Effet garanti.',
        colors: [
            { stop: 0, color: '#ccff66' },
            { stop: 0.12, color: '#66cc00' },
            { stop: 0.35, color: '#339900' },
            { stop: 0.6, color: '#1a6600' },
            { stop: 0.8, color: '#0d3300' },
            { stop: 1, color: '#001a00' }
        ],
        tipColor: '#aaffaa',
        width: 7,
        stripes: { color: 'rgba(0,0,0,0.2)', width: 4, gap: 20 }
    },
    {
        id: 'galaxy',
        name: 'Queue Galaxie',
        price: 8000,
        currency: 'coins',
        rarity: 'epic',
        icon: '🌌',
        desc: 'Née des étoiles. Puissance cosmique.',
        colors: [
            { stop: 0, color: '#e8c0ff' },
            { stop: 0.1, color: '#9933ff' },
            { stop: 0.3, color: '#6600cc' },
            { stop: 0.55, color: '#330066' },
            { stop: 0.75, color: '#1a0033' },
            { stop: 1, color: '#0d001a' }
        ],
        tipColor: '#dd99ff',
        width: 8,
        stripes: { color: 'rgba(200,150,255,0.15)', width: 2, gap: 16 }
    },
    {
        id: 'dragon',
        name: 'Queue Dragon',
        price: 12000,
        currency: 'coins',
        rarity: 'legendary',
        icon: '🐉',
        desc: 'Écailles de dragon. Puissance légendaire.',
        colors: [
            { stop: 0, color: '#ffe066' },
            { stop: 0.08, color: '#ff4444' },
            { stop: 0.2, color: '#cc0000' },
            { stop: 0.4, color: '#880000' },
            { stop: 0.6, color: '#440000' },
            { stop: 0.8, color: '#ff6600' },
            { stop: 1, color: '#220000' }
        ],
        tipColor: '#ffcc00',
        width: 8,
        stripes: { color: 'rgba(255,100,0,0.2)', width: 3, gap: 22 }
    },
    {
        id: 'diamond',
        name: 'Queue Diamant',
        price: 3,
        currency: 'cash',
        rarity: 'legendary',
        icon: '💎',
        desc: 'Pure brillance cristalline. Pour les champions.',
        colors: [
            { stop: 0, color: '#ffffff' },
            { stop: 0.1, color: '#e0f0ff' },
            { stop: 0.25, color: '#bbddff' },
            { stop: 0.5, color: '#88bbee' },
            { stop: 0.7, color: '#aaccff' },
            { stop: 0.85, color: '#ddeeff' },
            { stop: 1, color: '#ffffff' }
        ],
        tipColor: '#eeffff',
        width: 7,
        stripes: { color: 'rgba(255,255,255,0.4)', width: 2, gap: 8 }
    },
    {
        id: 'shadow',
        name: 'Queue Ombre',
        price: 5,
        currency: 'cash',
        rarity: 'legendary',
        icon: '🌑',
        desc: 'L\'obscurité absolue. Invisible et redoutable.',
        colors: [
            { stop: 0, color: '#444444' },
            { stop: 0.1, color: '#222222' },
            { stop: 0.3, color: '#111111' },
            { stop: 0.5, color: '#050505' },
            { stop: 0.7, color: '#111111' },
            { stop: 0.85, color: '#0a0a0a' },
            { stop: 1, color: '#000000' }
        ],
        tipColor: '#666666',
        width: 8,
        stripes: { color: 'rgba(100,50,150,0.2)', width: 3, gap: 14 }
    }
];

let selectedCueId = 'basic';

function getSelectedCue() {
    return CUES.find(c => c.id === selectedCueId) || CUES[0];
}

/* ======= SCREEN MANAGEMENT ======= */
let currentUser = null;

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));
    document.getElementById(id).classList.add('active-screen');
}

/* -- Auth Tabs -- */
document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab === 'login' ? 'login-form' : 'register-form').classList.add('active');
    });
});

/* -- Login -- */
document.getElementById('login-form').addEventListener('submit', e => {
    e.preventDefault();
    const u = document.getElementById('login-username').value.trim();
    const p = document.getElementById('login-password').value;
    const res = DB.login(u, p);
    if (!res.ok) { document.getElementById('login-error').textContent = res.msg; return; }
    currentUser = res.user;
    // Load saved cue selection
    selectedCueId = currentUser.selectedCue || 'basic';
    openMenu();
});

/* -- Register -- */
document.getElementById('register-form').addEventListener('submit', e => {
    e.preventDefault();
    const u = document.getElementById('reg-username').value.trim();
    const p = document.getElementById('reg-password').value;
    const a = document.getElementById('reg-avatar').value;
    const res = DB.register(u, p, a);
    if (!res.ok) { document.getElementById('register-error').textContent = res.msg; return; }
    currentUser = DB.getUser(u);
    openMenu();
});

/* -- Menu -- */
function openMenu() {
    // Refresh user data
    currentUser = DB.getUser(currentUser.username);
    document.getElementById('menu-avatar').textContent = AVATARS[currentUser.avatar] || '🧑';
    document.getElementById('menu-username').textContent = currentUser.username;
    document.getElementById('menu-level-num').textContent = currentUser.level;
    document.getElementById('menu-coins').textContent = currentUser.coins.toLocaleString();
    document.getElementById('menu-cash').textContent = currentUser.cash || 5;

    // XP bar
    const xpNeeded = currentUser.level * 8;
    const xpCurrent = currentUser.xp % xpNeeded;
    document.getElementById('menu-xp-fill').style.width = (xpCurrent / xpNeeded * 100) + '%';
    document.getElementById('menu-xp-text').textContent = xpCurrent + '/' + xpNeeded;

    showScreen('menu-screen');
}

/* -- Play buttons (action cards) -- */
document.querySelectorAll('.action-card').forEach(card => {
    card.addEventListener('click', () => {
        const bet = parseInt(card.dataset.bet) || 100;
        if (currentUser.coins < bet && bet > 0) return;
        const cityNames = {100:'Le Caire', 250:'Londres', 500:'Sydney', 0:'Entraînement'};
        startMatch(bet, cityNames[bet] || 'Le Caire');
    });
});

/* -- Stats Modal -- */
document.getElementById('btn-stats').addEventListener('click', () => {
    currentUser = DB.getUser(currentUser.username);
    const grid = document.getElementById('stats-grid');
    const winRate = currentUser.totalGames > 0 ? Math.round(currentUser.wins / currentUser.totalGames * 100) : 0;
    grid.innerHTML = `
        <div class="stat-card"><div class="stat-val">${currentUser.totalGames}</div><div class="stat-label">Parties</div></div>
        <div class="stat-card"><div class="stat-val">${currentUser.wins}</div><div class="stat-label">Victoires</div></div>
        <div class="stat-card"><div class="stat-val">${currentUser.losses}</div><div class="stat-label">Défaites</div></div>
        <div class="stat-card"><div class="stat-val">${winRate}%</div><div class="stat-label">Taux</div></div>
        <div class="stat-card"><div class="stat-val">${currentUser.bestStreak}</div><div class="stat-label">Meilleure série</div></div>
        <div class="stat-card"><div class="stat-val">${currentUser.totalPocketed}</div><div class="stat-label">Empochées</div></div>
    `;
    const hist = document.getElementById('match-history');
    if (currentUser.history.length === 0) {
        hist.innerHTML = '<p style="color:#8892a4;text-align:center">Aucun match joué.</p>';
    } else {
        hist.innerHTML = currentUser.history.map(h => `
            <div class="history-row ${h.won ? 'win' : 'loss'}">
                <span>${h.city} vs ${h.opponent}</span>
                <span class="history-coins ${h.won ? 'plus' : 'minus'}">${h.won ? '+' : '-'}${h.coins} <i class="fas fa-coins"></i></span>
            </div>
        `).join('');
    }
    document.getElementById('stats-modal').classList.add('show');
});
document.getElementById('close-stats').addEventListener('click', () => document.getElementById('stats-modal').classList.remove('show'));

/* -- Profile Modal -- */
document.getElementById('btn-profile').addEventListener('click', () => {
    document.getElementById('prof-username').value = currentUser.username;
    document.getElementById('prof-avatar').value = currentUser.avatar;
    document.getElementById('profile-modal').classList.add('show');
});
document.getElementById('close-profile').addEventListener('click', () => document.getElementById('profile-modal').classList.remove('show'));
document.getElementById('profile-form').addEventListener('submit', e => {
    e.preventDefault();
    const newName = document.getElementById('prof-username').value.trim();
    const newAvatar = parseInt(document.getElementById('prof-avatar').value);
    DB.updateUser(currentUser.username, { avatar: newAvatar });
    currentUser = DB.getUser(currentUser.username);
    document.getElementById('profile-modal').classList.remove('show');
    openMenu();
});

/* -- Logout -- */
document.getElementById('btn-logout').addEventListener('click', () => {
    currentUser = null;
    showScreen('auth-screen');
});

/* ======= REWARDS / GIFT BOXES SYSTEM ======= */
const REWARD_BOXES = [
    {
        id: 'daily_coins',
        name: 'Cadeau Quotidien',
        icon: '🎁',
        desc: 'Connectez-vous chaque jour !',
        type: 'daily',
        cooldownHours: 24,
        rarity: 'common',
        rewards: { coins: 200 }
    },
    {
        id: 'lucky_box',
        name: 'Boîte Chanceuse',
        icon: '🍀',
        desc: 'Tentez votre chance toutes les 6h.',
        type: 'timed',
        cooldownHours: 6,
        rarity: 'common',
        rewards: { coins: 100, xp: 25 }
    },
    {
        id: 'silver_chest',
        name: 'Coffre Argent',
        icon: '🪙',
        desc: 'Un coffre avec de belles pièces.',
        type: 'timed',
        cooldownHours: 12,
        rarity: 'rare',
        rewards: { coins: 500 }
    },
    {
        id: 'gold_chest',
        name: 'Coffre Or',
        icon: '👑',
        desc: 'Cadeau premium toutes les 24h.',
        type: 'daily',
        cooldownHours: 24,
        rarity: 'rare',
        rewards: { coins: 800, xp: 50 }
    },
    {
        id: 'mystery_box',
        name: 'Boîte Mystère',
        icon: '❓',
        desc: 'Que contient-elle ? Surprise !',
        type: 'timed',
        cooldownHours: 8,
        rarity: 'epic',
        rewards: { coins: 600, cash: 1, xp: 40 }
    },
    {
        id: 'xp_boost',
        name: 'Boost XP',
        icon: '⚡',
        desc: 'Gagnez de l\'XP bonus.',
        type: 'timed',
        cooldownHours: 4,
        rarity: 'common',
        rewards: { xp: 100 }
    },
    {
        id: 'mega_chest',
        name: 'Méga Coffre',
        icon: '💰',
        desc: 'Le plus gros lot de pièces !',
        type: 'timed',
        cooldownHours: 48,
        rarity: 'legendary',
        rewards: { coins: 2000, cash: 2, xp: 100 }
    },
    {
        id: 'streak_reward',
        name: 'Série de Victoires',
        icon: '🔥',
        desc: 'Bonus si vous avez 3+ victoires.',
        type: 'streak',
        cooldownHours: 24,
        rarity: 'epic',
        streakRequired: 3,
        rewards: { coins: 1000, xp: 75 }
    },
    {
        id: 'diamond_box',
        name: 'Boîte Diamant',
        icon: '💎',
        desc: 'Contient du cash précieux.',
        type: 'timed',
        cooldownHours: 72,
        rarity: 'legendary',
        rewards: { cash: 3, xp: 50 }
    },
    {
        id: 'starter_gift',
        name: 'Cadeau de Bienvenue',
        icon: '🎉',
        desc: 'Un cadeau offert une seule fois !',
        type: 'once',
        cooldownHours: 0,
        rarity: 'epic',
        rewards: { coins: 500, cash: 2, xp: 50 }
    }
];

/* -- Rewards Modal -- */
document.getElementById('btn-rewards').addEventListener('click', () => {
    currentUser = DB.getUser(currentUser.username);
    // Ensure rewards field exists (migration)
    if (!currentUser.rewardsClaimed) {
        currentUser.rewardsClaimed = {};
        DB.updateUser(currentUser.username, { rewardsClaimed: {} });
    }
    renderRewards();
    document.getElementById('rewards-modal').classList.add('show');
});
document.getElementById('close-rewards').addEventListener('click', () => {
    document.getElementById('rewards-modal').classList.remove('show');
});

function getRewardTimeLeft(box) {
    const claimed = currentUser.rewardsClaimed || {};
    const lastClaim = claimed[box.id];
    if (!lastClaim) return 0; // never claimed = available now
    const cooldownMs = box.cooldownHours * 3600 * 1000;
    const elapsed = Date.now() - lastClaim;
    const remaining = cooldownMs - elapsed;
    return remaining > 0 ? remaining : 0;
}

function formatTimeLeft(ms) {
    if (ms <= 0) return '';
    const totalSecs = Math.floor(ms / 1000);
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
}

function canClaimReward(box) {
    const claimed = currentUser.rewardsClaimed || {};
    // One-time box: only claimable once
    if (box.type === 'once') {
        return !claimed[box.id];
    }
    // Streak reward
    if (box.type === 'streak') {
        if ((currentUser.winStreak || 0) < box.streakRequired) return false;
    }
    return getRewardTimeLeft(box) <= 0;
}

function renderRewards() {
    const streakInfo = document.getElementById('rewards-streak-info');
    streakInfo.innerHTML = `
        <div class="streak-display">
            <i class="fas fa-fire"></i>
            <span>Série actuelle : <strong>${currentUser.winStreak || 0}</strong> victoires</span>
        </div>
    `;

    const grid = document.getElementById('rewards-grid');
    grid.innerHTML = REWARD_BOXES.map(box => {
        const available = canClaimReward(box);
        const timeLeft = getRewardTimeLeft(box);
        const claimed = currentUser.rewardsClaimed || {};
        const isOnce = box.type === 'once';
        const alreadyClaimedOnce = isOnce && claimed[box.id];
        const rarityClass = 'rarity-' + box.rarity;

        // Build reward preview text
        const rewardParts = [];
        if (box.rewards.coins) rewardParts.push(`<span class="rw-coins"><i class="fas fa-coins"></i> ${box.rewards.coins}</span>`);
        if (box.rewards.cash) rewardParts.push(`<span class="rw-cash"><i class="fas fa-money-bill-wave"></i> ${box.rewards.cash}</span>`);
        if (box.rewards.xp) rewardParts.push(`<span class="rw-xp"><i class="fas fa-bolt"></i> ${box.rewards.xp} XP</span>`);

        let btnHtml;
        if (alreadyClaimedOnce) {
            btnHtml = '<button class="reward-btn reward-btn-done" disabled><i class="fas fa-check"></i> Réclamé</button>';
        } else if (available) {
            btnHtml = `<button class="reward-btn reward-btn-claim" data-reward="${box.id}"><i class="fas fa-gift"></i> Ouvrir</button>`;
        } else if (box.type === 'streak' && (currentUser.winStreak || 0) < box.streakRequired) {
            btnHtml = `<button class="reward-btn reward-btn-locked" disabled><i class="fas fa-lock"></i> ${box.streakRequired} victoires</button>`;
        } else {
            btnHtml = `<button class="reward-btn reward-btn-wait" disabled><i class="fas fa-clock"></i> ${formatTimeLeft(timeLeft)}</button>`;
        }

        return `
        <div class="reward-card ${rarityClass} ${available ? 'available' : ''} ${alreadyClaimedOnce ? 'claimed-once' : ''}">
            <div class="reward-card-glow"></div>
            <div class="reward-card-icon ${available ? 'bounce' : ''}">${box.icon}</div>
            <div class="reward-card-name">${box.name}</div>
            <div class="reward-card-desc">${box.desc}</div>
            <div class="reward-card-loot">${rewardParts.join(' ')}</div>
            ${btnHtml}
        </div>`;
    }).join('');

    // Attach claim handlers
    grid.querySelectorAll('.reward-btn-claim').forEach(btn => {
        btn.addEventListener('click', () => claimReward(btn.dataset.reward));
    });
}

function claimReward(boxId) {
    const box = REWARD_BOXES.find(b => b.id === boxId);
    if (!box || !canClaimReward(box)) return;

    currentUser = DB.getUser(currentUser.username);
    if (!currentUser.rewardsClaimed) currentUser.rewardsClaimed = {};

    // Apply rewards
    const r = box.rewards;
    let addedCoins = 0, addedCash = 0, addedXp = 0;
    if (r.coins) { currentUser.coins += r.coins; addedCoins = r.coins; }
    if (r.cash) { currentUser.cash = (currentUser.cash || 0) + r.cash; addedCash = r.cash; }
    if (r.xp) { currentUser.xp += r.xp; currentUser.level = Math.floor(currentUser.xp / 500) + 1; addedXp = r.xp; }

    // Record claim time
    currentUser.rewardsClaimed[boxId] = Date.now();

    DB.updateUser(currentUser.username, {
        coins: currentUser.coins,
        cash: currentUser.cash,
        xp: currentUser.xp,
        level: currentUser.level,
        rewardsClaimed: currentUser.rewardsClaimed
    });

    // Show open animation
    showRewardOpenAnimation(box, addedCoins, addedCash, addedXp);

    // Re-render
    renderRewards();
    openMenu();
}

function showRewardOpenAnimation(box, coins, cash, xp) {
    document.getElementById('reward-open-icon').textContent = box.icon;
    document.getElementById('reward-open-title').textContent = box.name;
    let descParts = [];
    if (coins > 0) descParts.push(`+${coins.toLocaleString()} pièces 🪙`);
    if (cash > 0) descParts.push(`+${cash} cash 💵`);
    if (xp > 0) descParts.push(`+${xp} XP ⚡`);
    document.getElementById('reward-open-desc').innerHTML = descParts.join('<br>');
    document.getElementById('reward-open-box').className = 'reward-open-box rarity-' + box.rarity;
    document.getElementById('reward-open-modal').classList.add('show');
}

document.getElementById('reward-open-ok').addEventListener('click', () => {
    document.getElementById('reward-open-modal').classList.remove('show');
});

// Auto-update reward timers every minute
setInterval(() => {
    if (document.getElementById('rewards-modal').classList.contains('show') && currentUser) {
        renderRewards();
    }
}, 60000);

/* -- Shop Modal -- */
document.getElementById('btn-shop').addEventListener('click', () => {
    currentUser = DB.getUser(currentUser.username);
    // Ensure DB has cue fields (migration)
    if (!currentUser.ownedCues) {
        currentUser.ownedCues = ['basic'];
        currentUser.selectedCue = 'basic';
        DB.updateUser(currentUser.username, { ownedCues: currentUser.ownedCues, selectedCue: currentUser.selectedCue });
    }
    selectedCueId = currentUser.selectedCue || 'basic';
    renderShop();
    document.getElementById('shop-modal').classList.add('show');
});
document.getElementById('close-shop').addEventListener('click', () => {
    document.getElementById('shop-modal').classList.remove('show');
});

function renderShop() {
    document.getElementById('shop-coins').textContent = currentUser.coins.toLocaleString();
    document.getElementById('shop-cash').textContent = currentUser.cash || 0;
    const grid = document.getElementById('shop-grid');
    const owned = currentUser.ownedCues || ['basic'];
    grid.innerHTML = CUES.map(cue => {
        const isOwned = owned.includes(cue.id);
        const isSelected = selectedCueId === cue.id;
        const canAfford = cue.currency === 'coins' ? currentUser.coins >= cue.price : (currentUser.cash || 0) >= cue.price;
        const rarityClass = 'rarity-' + cue.rarity;
        return `
        <div class="shop-cue-card ${rarityClass} ${isSelected ? 'selected' : ''} ${isOwned ? 'owned' : ''}" data-cue="${cue.id}">
            <div class="cue-card-preview">
                <canvas class="cue-preview-canvas" width="200" height="40" data-cue-id="${cue.id}"></canvas>
            </div>
            <div class="cue-card-icon">${cue.icon}</div>
            <div class="cue-card-name">${cue.name}</div>
            <div class="cue-card-rarity">${cue.rarity.toUpperCase()}</div>
            <div class="cue-card-desc">${cue.desc}</div>
            <div class="cue-card-actions">
                ${isSelected ? '<button class="cue-btn cue-btn-equipped" disabled>✓ Équipée</button>' :
                  isOwned ? `<button class="cue-btn cue-btn-select" data-select="${cue.id}">Équiper</button>` :
                  `<button class="cue-btn cue-btn-buy ${canAfford ? '' : 'disabled'}" data-buy="${cue.id}">
                      ${cue.price === 0 ? 'Gratuit' : `<i class="fas fa-${cue.currency === 'coins' ? 'coins' : 'money-bill-wave'}"></i> ${cue.price.toLocaleString()}`}
                  </button>`
                }
            </div>
        </div>`;
    }).join('');

    // Draw cue previews on canvases
    setTimeout(() => {
        document.querySelectorAll('.cue-preview-canvas').forEach(cvs => {
            const c = CUES.find(cc => cc.id === cvs.dataset.cueId);
            if (!c) return;
            const pctx = cvs.getContext('2d');
            pctx.clearRect(0, 0, 200, 40);
            // Draw cue stick preview
            const sx = 190, sy = 20, ex = 10, ey = 20;
            // Shadow
            pctx.beginPath(); pctx.moveTo(sx, sy + 2); pctx.lineTo(ex, ey + 2);
            pctx.strokeStyle = 'rgba(0,0,0,0.2)'; pctx.lineWidth = c.width + 1; pctx.lineCap = 'round'; pctx.stroke();
            // Gradient
            const cg = pctx.createLinearGradient(sx, sy, ex, ey);
            for (const cs of c.colors) cg.addColorStop(cs.stop, cs.color);
            pctx.beginPath(); pctx.moveTo(sx, sy); pctx.lineTo(ex, ey);
            pctx.strokeStyle = cg; pctx.lineWidth = c.width; pctx.lineCap = 'round'; pctx.stroke();
            // Stripes
            if (c.stripes) {
                pctx.save(); pctx.globalAlpha = 0.5;
                for (let d = c.stripes.gap; d < 180 - c.stripes.gap; d += c.stripes.gap) {
                    const px = sx + (ex - sx) * d / 180;
                    pctx.beginPath();
                    pctx.moveTo(px, sy - c.width * 0.5);
                    pctx.lineTo(px, sy + c.width * 0.5);
                    pctx.strokeStyle = c.stripes.color;
                    pctx.lineWidth = c.stripes.width;
                    pctx.lineCap = 'butt';
                    pctx.stroke();
                }
                pctx.restore();
            }
            // Highlight
            pctx.beginPath(); pctx.moveTo(sx, sy - 1); pctx.lineTo(ex, ey - 1);
            pctx.strokeStyle = 'rgba(255,255,255,0.15)'; pctx.lineWidth = c.width * 0.3;
            pctx.lineCap = 'round'; pctx.stroke();
            // Tip
            pctx.beginPath(); pctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
            pctx.fillStyle = c.tipColor; pctx.fill();
        });
    }, 50);

    // Event listeners for buy & select
    grid.querySelectorAll('.cue-btn-buy:not(.disabled)').forEach(btn => {
        btn.addEventListener('click', () => buyCue(btn.dataset.buy));
    });
    grid.querySelectorAll('.cue-btn-select').forEach(btn => {
        btn.addEventListener('click', () => selectCue(btn.dataset.select));
    });
}

function buyCue(cueId) {
    const cue = CUES.find(c => c.id === cueId);
    if (!cue) return;
    currentUser = DB.getUser(currentUser.username);
    if (!currentUser.ownedCues) currentUser.ownedCues = ['basic'];

    if (cue.currency === 'coins') {
        if (currentUser.coins < cue.price) return;
        currentUser.coins -= cue.price;
    } else {
        if ((currentUser.cash || 0) < cue.price) return;
        currentUser.cash = (currentUser.cash || 0) - cue.price;
    }
    currentUser.ownedCues.push(cue.id);
    selectedCueId = cue.id;
    currentUser.selectedCue = cue.id;
    DB.updateUser(currentUser.username, {
        coins: currentUser.coins,
        cash: currentUser.cash,
        ownedCues: currentUser.ownedCues,
        selectedCue: currentUser.selectedCue
    });
    renderShop();
    openMenu();
}

function selectCue(cueId) {
    selectedCueId = cueId;
    currentUser.selectedCue = cueId;
    DB.updateUser(currentUser.username, { selectedCue: cueId });
    renderShop();
}

/* ======= AI OPPONENT NAMES ======= */
const AI_NAMES = ['Alvaro','Sakura','Marco','Yuki','Carlos','Nadia','Ahmed','Lina','Oscar','Chen'];

// ============================================================
//  GAME ENGINE
// ============================================================
const canvas = document.getElementById('poolCanvas');
const ctx = canvas.getContext('2d');

/* -- Table dimensions -- */
const TABLE_W = 960;
const TABLE_H = 540;
const CUSHION = 46;
const PLAY_X = CUSHION;
const PLAY_Y = CUSHION;
const PLAY_W = TABLE_W - CUSHION * 2;
const PLAY_H = TABLE_H - CUSHION * 2;
const BALL_R = 11;
const POCKET_R = 22;
const FRICTION = 0.986;
const MIN_SPEED = 0.12;
const MAX_POWER = 24;

canvas.width = TABLE_W;
canvas.height = TABLE_H;

const POCKETS = [
    { x: CUSHION - 4, y: CUSHION - 4 },
    { x: TABLE_W / 2, y: CUSHION - 8 },
    { x: TABLE_W - CUSHION + 4, y: CUSHION - 4 },
    { x: CUSHION - 4, y: TABLE_H - CUSHION + 4 },
    { x: TABLE_W / 2, y: TABLE_H - CUSHION + 8 },
    { x: TABLE_W - CUSHION + 4, y: TABLE_H - CUSHION + 4 }
];

const BALL_COLORS = {
    0:'#ffffff',1:'#f5e642',2:'#2255cc',3:'#dd2222',4:'#7b2fa8',
    5:'#ee7722',6:'#228844',7:'#8b2222',8:'#111111',
    9:'#f5e642',10:'#2255cc',11:'#dd2222',12:'#7b2fa8',
    13:'#ee7722',14:'#228844',15:'#8b2222'
};

/* -- Game state -- */
let balls = [];
let mouse = { x: 0, y: 0 };
let isDragging = false;
let power = 0;
let gameState = 'idle'; // idle, aiming, moving, placing-cue, game-over
let currentPlayer = 1;
let playerTypes = { 1: null, 2: null };
let pocketed = { 1: [], 2: [] };
let foul = false;
let firstHit = null;
let turnPocketed = [];
let matchBet = 100;
let matchCity = '';
let opponentName = '';
let turnTimer = 30;
let turnTimerInterval = null;
let spinX = 0, spinY = 0;
let gameRunning = false;
let placingCue = false;
let shotsTaken = { 1: 0, 2: 0 };
let animFrameId = null; // prevent duplicate game loops

/* ======= BALL CLASS ======= */
class Ball {
    constructor(x, y, num) {
        this.x = x; this.y = y;
        this.vx = 0; this.vy = 0;
        this.r = BALL_R; this.num = num;
        this.active = true;
        this.color = BALL_COLORS[num];
        this.isStripe = num >= 9;
        this.isCue = num === 0;
        this.is8 = num === 8;
    }
}

/* ======= RACK ======= */
function rackBalls() {
    balls = [];
    balls.push(new Ball(CUSHION + PLAY_W * 0.27, TABLE_H / 2, 0));
    const sx = CUSHION + PLAY_W * 0.71;
    const sy = TABLE_H / 2;
    const sp = BALL_R * 2.08;
    const order = [1,9,2,10,8,11,3,14,6,13,4,12,7,15,5];
    let idx = 0;
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col <= row; col++) {
            const x = sx + row * sp * Math.cos(Math.PI / 6);
            const y = sy + (col - row / 2) * sp;
            balls.push(new Ball(x, y, order[idx++]));
        }
    }
}

/* ======= DRAWING ======= */
function drawTable() {
    // ---- Dark navy background ----
    ctx.fillStyle = '#0a1020';
    ctx.fillRect(0, 0, TABLE_W, TABLE_H);

    // ---- Outer dark-blue beveled frame ----
    const frameGrad = ctx.createLinearGradient(0, 0, 0, TABLE_H);
    frameGrad.addColorStop(0, '#182848');
    frameGrad.addColorStop(0.5, '#1c3058');
    frameGrad.addColorStop(1, '#142240');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(3, 3, TABLE_W - 6, TABLE_H - 6);

    // ---- Draw ornamental gold panels (between tubes and felt) ----
    drawOrnamentalPanels();

    // ---- Silver/gray inner frame border right before felt ----
    ctx.strokeStyle = '#607888';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(CUSHION - 2, CUSHION - 2, PLAY_W + 4, PLAY_H + 4);
    ctx.strokeStyle = '#8898a8';
    ctx.lineWidth = 1;
    ctx.strokeRect(CUSHION - 0.5, CUSHION - 0.5, PLAY_W + 1, PLAY_H + 1);

    // ---- The felt (very light blue-gray like the screenshot) ----
    const fg = ctx.createRadialGradient(TABLE_W / 2, TABLE_H / 2, 15, TABLE_W / 2, TABLE_H / 2, TABLE_W * 0.55);
    fg.addColorStop(0, '#e0e6f0');
    fg.addColorStop(0.3, '#d8e0ed');
    fg.addColorStop(0.7, '#d0d8e8');
    fg.addColorStop(1, '#c8d2e4');
    ctx.fillStyle = fg;
    ctx.fillRect(CUSHION, CUSHION, PLAY_W, PLAY_H);

    // Subtle felt woven texture
    ctx.globalAlpha = 0.012;
    for (let i = 0; i < PLAY_W; i += 2) {
        ctx.fillStyle = (i % 4 === 0) ? '#fff' : '#99a';
        ctx.fillRect(CUSHION + i, CUSHION, 1, PLAY_H);
    }
    for (let j = 0; j < PLAY_H; j += 4) {
        ctx.fillStyle = '#88a';
        ctx.fillRect(CUSHION, CUSHION + j, PLAY_W, 1);
    }
    ctx.globalAlpha = 1.0;

    // ---- Inner shadow along cushion edges (soft) ----
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,60,0.3)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = 'rgba(0,0,60,0.18)';
    ctx.lineWidth = 5;
    ctx.strokeRect(CUSHION + 2, CUSHION + 2, PLAY_W - 4, PLAY_H - 4);
    ctx.restore();

    // ---- Draw 3D blue-white striped tube rails (ON TOP) ----
    drawTubeRails();

    // ---- Draw blue corner/junction bumpers ----
    drawCornerCaps();

    // ---- Center line ----
    ctx.strokeStyle = 'rgba(100,115,150,0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(TABLE_W / 2, CUSHION + 3);
    ctx.lineTo(TABLE_W / 2, TABLE_H - CUSHION - 3);
    ctx.stroke();

    // ---- Head string ----
    const headX = CUSHION + PLAY_W * 0.27;
    ctx.strokeStyle = 'rgba(100,115,150,0.05)';
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(headX, CUSHION + 3);
    ctx.lineTo(headX, TABLE_H - CUSHION - 3);
    ctx.stroke();
    ctx.setLineDash([]);

    // ---- Foot spot ----
    ctx.fillStyle = 'rgba(80,95,130,0.1)';
    ctx.beginPath();
    ctx.arc(CUSHION + PLAY_W * 0.71, TABLE_H / 2, 3, 0, Math.PI * 2);
    ctx.fill();
}

/* -- 3D Cylindrical Tube Rails with diagonal blue-white stripes -- */
function drawTubeRails() {
    const tubeR = 16;
    const tubeOff = 13;
    const pGap = POCKET_R + 10;

    // Top rail tubes (split by center pocket)
    drawTubeH(CUSHION + pGap - 2, tubeOff, TABLE_W / 2 - pGap + 2, tubeR);
    drawTubeH(TABLE_W / 2 + pGap - 2, tubeOff, TABLE_W - CUSHION - pGap + 2, tubeR);

    // Bottom rail tubes
    drawTubeH(CUSHION + pGap - 2, TABLE_H - tubeOff, TABLE_W / 2 - pGap + 2, tubeR);
    drawTubeH(TABLE_W / 2 + pGap - 2, TABLE_H - tubeOff, TABLE_W - CUSHION - pGap + 2, tubeR);

    // Left rail tube
    drawTubeV(tubeOff, CUSHION + pGap - 2, TABLE_H - CUSHION - pGap + 2, tubeR);

    // Right rail tube
    drawTubeV(TABLE_W - tubeOff, CUSHION + pGap - 2, TABLE_H - CUSHION - pGap + 2, tubeR);
}

function drawTubeH(x1, cy, x2, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x1, cy, r, Math.PI * 0.5, Math.PI * 1.5);
    ctx.lineTo(x2, cy - r);
    ctx.arc(x2, cy, r, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.lineTo(x1, cy + r);
    ctx.closePath();
    ctx.clip();

    // Deep blue base
    ctx.fillStyle = '#2858b8';
    ctx.fillRect(x1 - r, cy - r, (x2 - x1) + r * 2, r * 2);

    // Thick diagonal white stripes
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    const stripeW = 14, gap = 30;
    for (let i = x1 - r - 100; i < x2 + r + 100; i += gap) {
        ctx.save();
        ctx.translate(i, cy);
        ctx.rotate(Math.PI / 3.8);
        ctx.fillRect(-stripeW / 2, -r * 5, stripeW, r * 10);
        ctx.restore();
    }

    // Cylindrical 3D shading (very glossy)
    const grad = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    grad.addColorStop(0.0, 'rgba(0,5,40,0.6)');
    grad.addColorStop(0.08, 'rgba(0,10,50,0.35)');
    grad.addColorStop(0.18, 'rgba(20,60,140,0.12)');
    grad.addColorStop(0.32, 'rgba(120,180,255,0.15)');
    grad.addColorStop(0.44, 'rgba(200,235,255,0.3)');
    grad.addColorStop(0.5, 'rgba(240,250,255,0.35)');
    grad.addColorStop(0.56, 'rgba(200,235,255,0.25)');
    grad.addColorStop(0.68, 'rgba(120,180,255,0.1)');
    grad.addColorStop(0.82, 'rgba(20,60,140,0.12)');
    grad.addColorStop(0.92, 'rgba(0,10,50,0.35)');
    grad.addColorStop(1.0, 'rgba(0,5,40,0.6)');
    ctx.fillStyle = grad;
    ctx.fillRect(x1 - r, cy - r, (x2 - x1) + r * 2, r * 2);

    ctx.restore();

    // Outline
    ctx.beginPath();
    ctx.arc(x1, cy, r, Math.PI * 0.5, Math.PI * 1.5);
    ctx.lineTo(x2, cy - r);
    ctx.arc(x2, cy, r, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(10,25,70,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Top specular highlight
    ctx.beginPath();
    ctx.moveTo(x1 + r * 0.5, cy - r * 0.42);
    ctx.lineTo(x2 - r * 0.5, cy - r * 0.42);
    ctx.strokeStyle = 'rgba(220,240,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
}

function drawTubeV(cx, y1, y2, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, y1, r, Math.PI, 0);
    ctx.lineTo(cx + r, y2);
    ctx.arc(cx, y2, r, 0, Math.PI);
    ctx.lineTo(cx - r, y1);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = '#2858b8';
    ctx.fillRect(cx - r, y1 - r, r * 2, (y2 - y1) + r * 2);

    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    const stripeW = 14, gap = 30;
    for (let i = y1 - r - 100; i < y2 + r + 100; i += gap) {
        ctx.save();
        ctx.translate(cx, i);
        ctx.rotate(Math.PI / 3.8);
        ctx.fillRect(-stripeW / 2, -r * 5, stripeW, r * 10);
        ctx.restore();
    }

    const grad = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
    grad.addColorStop(0.0, 'rgba(0,5,40,0.6)');
    grad.addColorStop(0.08, 'rgba(0,10,50,0.35)');
    grad.addColorStop(0.18, 'rgba(20,60,140,0.12)');
    grad.addColorStop(0.32, 'rgba(120,180,255,0.15)');
    grad.addColorStop(0.44, 'rgba(200,235,255,0.3)');
    grad.addColorStop(0.5, 'rgba(240,250,255,0.35)');
    grad.addColorStop(0.56, 'rgba(200,235,255,0.25)');
    grad.addColorStop(0.68, 'rgba(120,180,255,0.1)');
    grad.addColorStop(0.82, 'rgba(20,60,140,0.12)');
    grad.addColorStop(0.92, 'rgba(0,10,50,0.35)');
    grad.addColorStop(1.0, 'rgba(0,5,40,0.6)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - r, y1 - r, r * 2, (y2 - y1) + r * 2);

    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, y1, r, Math.PI, 0);
    ctx.lineTo(cx + r, y2);
    ctx.arc(cx, y2, r, 0, Math.PI);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(10,25,70,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Left specular highlight
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.42, y1 + r * 0.5);
    ctx.lineTo(cx - r * 0.42, y2 - r * 0.5);
    ctx.strokeStyle = 'rgba(220,240,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
}

/* -- Blue rounded bumper caps at tube-pocket junctions -- */
function drawCornerCaps() {
    const capR = 17;

    const capPositions = [
        // Top-left corner (2 tube ends)
        { x: CUSHION + 4, y: 13 },
        { x: 13, y: CUSHION + 4 },
        // Top-right corner
        { x: TABLE_W - CUSHION - 4, y: 13 },
        { x: TABLE_W - 13, y: CUSHION + 4 },
        // Bottom-left corner
        { x: CUSHION + 4, y: TABLE_H - 13 },
        { x: 13, y: TABLE_H - CUSHION - 4 },
        // Bottom-right corner
        { x: TABLE_W - CUSHION - 4, y: TABLE_H - 13 },
        { x: TABLE_W - 13, y: TABLE_H - CUSHION - 4 },
        // Top center pocket (2 tube ends flanking)
        { x: TABLE_W / 2 - POCKET_R - 8, y: 13 },
        { x: TABLE_W / 2 + POCKET_R + 8, y: 13 },
        // Bottom center pocket
        { x: TABLE_W / 2 - POCKET_R - 8, y: TABLE_H - 13 },
        { x: TABLE_W / 2 + POCKET_R + 8, y: TABLE_H - 13 },
    ];

    for (const p of capPositions) {
        // Outer dark ring
        ctx.beginPath();
        ctx.arc(p.x, p.y, capR + 1, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(8,15,45,0.6)';
        ctx.fill();

        // Main blue sphere body
        ctx.beginPath();
        ctx.arc(p.x, p.y, capR, 0, Math.PI * 2);
        const cg = ctx.createRadialGradient(p.x - capR * 0.3, p.y - capR * 0.3, 2, p.x, p.y, capR);
        cg.addColorStop(0, '#6098e8');
        cg.addColorStop(0.25, '#4878d0');
        cg.addColorStop(0.55, '#3060b8');
        cg.addColorStop(0.85, '#2248a0');
        cg.addColorStop(1, '#183880');
        ctx.fillStyle = cg;
        ctx.fill();

        // Outline
        ctx.strokeStyle = 'rgba(8,20,60,0.55)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Specular highlight
        ctx.beginPath();
        ctx.ellipse(p.x - capR * 0.2, p.y - capR * 0.22, capR * 0.4, capR * 0.28, -0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(160,210,255,0.2)';
        ctx.fill();

        // Tiny bright spot
        ctx.beginPath();
        ctx.arc(p.x - capR * 0.25, p.y - capR * 0.3, capR * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(220,240,255,0.25)';
        ctx.fill();
    }
}

/* -- Ornamental gold/ivory panels with red filigree decorations -- */
function drawOrnamentalPanels() {
    const panelEdge = 28; // from table outer edge
    const panelInner = CUSHION - 1;
    const pGap = POCKET_R + 16;
    const PC = TABLE_W / 2;

    // Top panels (left and right of center pocket)
    drawPanel(CUSHION + pGap, panelEdge, PC - pGap - CUSHION - pGap, panelInner - panelEdge, true);
    drawPanel(PC + pGap, panelEdge, TABLE_W - CUSHION - pGap - PC - pGap, panelInner - panelEdge, true);

    // Bottom panels
    drawPanel(CUSHION + pGap, TABLE_H - panelInner, PC - pGap - CUSHION - pGap, panelInner - panelEdge, true);
    drawPanel(PC + pGap, TABLE_H - panelInner, TABLE_W - CUSHION - pGap - PC - pGap, panelInner - panelEdge, true);

    // Left panel
    drawPanel(panelEdge, CUSHION + pGap, panelInner - panelEdge, TABLE_H - CUSHION * 2 - pGap * 2, false);

    // Right panel
    drawPanel(TABLE_W - panelInner, CUSHION + pGap, panelInner - panelEdge, TABLE_H - CUSHION * 2 - pGap * 2, false);
}

function drawPanel(x, y, w, h, horizontal) {
    if (w <= 0 || h <= 0) return;

    // Silver/ivory outer frame with emboss
    ctx.fillStyle = '#505868';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);

    // Base ivory/cream gradient with 3D carved look
    const grad = horizontal
        ? ctx.createLinearGradient(x, y, x, y + h)
        : ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#a09058');
    grad.addColorStop(0.05, '#c8b878');
    grad.addColorStop(0.15, '#e8d8a8');
    grad.addColorStop(0.3, '#f0e4b8');
    grad.addColorStop(0.5, '#f5ecc8');
    grad.addColorStop(0.7, '#f0e4b8');
    grad.addColorStop(0.85, '#e8d8a8');
    grad.addColorStop(0.95, '#c8b878');
    grad.addColorStop(1, '#a09058');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Fine gold border
    ctx.strokeStyle = '#8a7228';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

    // Inner highlight border
    ctx.strokeStyle = 'rgba(255,245,210,0.5)';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);

    // Horizontal gold lines through panel
    if (horizontal && h > 6) {
        ctx.strokeStyle = 'rgba(160,130,60,0.25)';
        ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + w - 3, y + 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 3, y + h - 3); ctx.lineTo(x + w - 3, y + h - 3); ctx.stroke();
    } else if (!horizontal && w > 6) {
        ctx.strokeStyle = 'rgba(160,130,60,0.25)';
        ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + 3, y + h - 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + w - 3, y + 3); ctx.lineTo(x + w - 3, y + h - 3); ctx.stroke();
    }

    // Red ornamental filigree decorations
    if (horizontal) {
        const numDecos = Math.max(1, Math.floor(w / 40));
        const spacing = w / (numDecos + 1);
        for (let i = 1; i <= numDecos; i++) {
            const dx = x + i * spacing;
            const dy = y + h / 2;
            drawFiligree(dx, dy, true);
        }
    } else {
        const numDecos = Math.max(1, Math.floor(h / 50));
        const spacing = h / (numDecos + 1);
        for (let i = 1; i <= numDecos; i++) {
            const dx = x + w / 2;
            const dy = y + i * spacing;
            drawFiligree(dx, dy, false);
        }
    }
}

function drawFiligree(cx, cy, horizontal) {
    // Central red diamond
    ctx.fillStyle = '#8a1818';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx, cy + 5);
    ctx.lineTo(cx - 5, cy);
    ctx.closePath();
    ctx.fill();

    // Darker outline
    ctx.strokeStyle = '#5a0808';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    if (horizontal) {
        // Red dot pairs flanking diamond
        ctx.fillStyle = '#a82828';
        ctx.beginPath(); ctx.arc(cx - 12, cy, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 12, cy, 2.2, 0, Math.PI * 2); ctx.fill();

        // Small scroll curves
        ctx.strokeStyle = '#9a2020';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx - 9, cy - 1, 3.5, 0.2, Math.PI * 0.85); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 9, cy + 1, 3.5, Math.PI + 0.2, Math.PI * 1.85); ctx.stroke();

        // Outer gold accent dots
        ctx.fillStyle = '#c0a040';
        ctx.beginPath(); ctx.arc(cx - 18, cy, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 18, cy, 1.5, 0, Math.PI * 2); ctx.fill();

        // Fine red stems
        ctx.strokeStyle = 'rgba(140,30,30,0.4)';
        ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx - 11, cy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 6, cy); ctx.lineTo(cx + 11, cy); ctx.stroke();
    } else {
        ctx.fillStyle = '#a82828';
        ctx.beginPath(); ctx.arc(cx, cy - 12, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy + 12, 2.2, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = '#9a2020';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx - 1, cy - 9, 3.5, Math.PI * 0.7, Math.PI * 1.35); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 1, cy + 9, 3.5, -Math.PI * 0.3, Math.PI * 0.35); ctx.stroke();

        ctx.fillStyle = '#c0a040';
        ctx.beginPath(); ctx.arc(cx, cy - 18, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy + 18, 1.5, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = 'rgba(140,30,30,0.4)';
        ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy - 11); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy + 6); ctx.lineTo(cx, cy + 11); ctx.stroke();
    }
}

function drawDiamond(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.lineTo(x + s, y);
    ctx.lineTo(x, y + s); ctx.lineTo(x - s, y);
    ctx.closePath(); ctx.fill();
}

function drawPockets() {
    for (let pi = 0; pi < POCKETS.length; pi++) {
        const p = POCKETS[pi];

        // Outer wide dark shadow (recessed look)
        ctx.beginPath();
        ctx.arc(p.x, p.y, POCKET_R + 10, 0, Math.PI * 2);
        ctx.fillStyle = '#04040a';
        ctx.fill();

        // Silver-gray metallic outer ring
        ctx.beginPath();
        ctx.arc(p.x, p.y, POCKET_R + 7, 0, Math.PI * 2);
        const silverGrad = ctx.createRadialGradient(p.x - 3, p.y - 3, POCKET_R * 0.4, p.x, p.y, POCKET_R + 7);
        silverGrad.addColorStop(0, '#909ca8');
        silverGrad.addColorStop(0.35, '#778490');
        silverGrad.addColorStop(0.6, '#5a6878');
        silverGrad.addColorStop(1, '#384858');
        ctx.fillStyle = silverGrad;
        ctx.fill();

        // Dark red/maroon inner rim
        ctx.beginPath();
        ctx.arc(p.x, p.y, POCKET_R + 4, 0, Math.PI * 2);
        const rimGrad = ctx.createRadialGradient(p.x - 2, p.y - 2, POCKET_R * 0.3, p.x, p.y, POCKET_R + 4);
        rimGrad.addColorStop(0, '#6a1414');
        rimGrad.addColorStop(0.5, '#7a1a1a');
        rimGrad.addColorStop(0.8, '#5a0c0c');
        rimGrad.addColorStop(1, '#2a0404');
        ctx.fillStyle = rimGrad;
        ctx.fill();

        // Rim ring highlights
        ctx.beginPath();
        ctx.arc(p.x, p.y, POCKET_R + 6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(140,160,180,0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, POCKET_R + 3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(160,50,50,0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Deep inner pocket hole
        ctx.beginPath();
        ctx.arc(p.x, p.y, POCKET_R, 0, Math.PI * 2);
        const pg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, POCKET_R);
        pg.addColorStop(0, '#010103');
        pg.addColorStop(0.4, '#030308');
        pg.addColorStop(0.8, '#0a0508');
        pg.addColorStop(1, '#100808');
        ctx.fillStyle = pg;
        ctx.fill();

        // Tiny inner reflection
        ctx.beginPath();
        ctx.arc(p.x - 5, p.y - 5, POCKET_R * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(60,20,20,0.1)';
        ctx.fill();
    }
}

function drawBall(ball) {
    if (!ball.active) return;
    const { x, y, r, color, num, isStripe, isCue } = ball;

    // Shadow
    ctx.beginPath();
    ctx.arc(x + 2, y + 3, r + 1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fill();

    if (isStripe) {
        // White base
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
        // Colored stripe band
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - r, y - r * 0.42, r * 2, r * 0.84);
        ctx.clip();
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.fill();
        ctx.restore();
    } else {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.fill();
    }

    // Gloss
    const gloss = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r);
    gloss.addColorStop(0, 'rgba(255,255,255,0.55)');
    gloss.addColorStop(0.4, 'rgba(255,255,255,0.1)');
    gloss.addColorStop(1, 'rgba(0,0,0,0.2)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = gloss; ctx.fill();

    // Number
    if (!isCue) {
        ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.fillStyle = '#000';
        ctx.font = `bold ${r * 0.68}px Arial`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(num, x, y + 0.5);
    } else {
        // Cue ball cross-hair hint
        ctx.strokeStyle = 'rgba(200,200,200,0.2)';
        ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(x - r * 0.4, y); ctx.lineTo(x + r * 0.4, y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - r * 0.4); ctx.lineTo(x, y + r * 0.4); ctx.stroke();
    }

    // Outline
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 0.5; ctx.stroke();
}

function drawCueStick() {
    const cb = balls[0];
    if (!cb || !cb.active || gameState !== 'aiming') return;

    const cue = getSelectedCue();
    const angle = Math.atan2(mouse.y - cb.y, mouse.x - cb.x);
    const pull = power * 3.5;
    const cueLen = 220;

    const sx = cb.x - Math.cos(angle) * (BALL_R + 6 + pull);
    const sy = cb.y - Math.sin(angle) * (BALL_R + 6 + pull);
    const ex = cb.x - Math.cos(angle) * (BALL_R + 6 + pull + cueLen);
    const ey = cb.y - Math.sin(angle) * (BALL_R + 6 + pull + cueLen);

    // Shadow
    ctx.beginPath(); ctx.moveTo(sx + 2, sy + 3); ctx.lineTo(ex + 2, ey + 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = cue.width + 2; ctx.lineCap = 'round'; ctx.stroke();

    // Cue gradient (from selected cue)
    const cg = ctx.createLinearGradient(sx, sy, ex, ey);
    for (const cs of cue.colors) {
        cg.addColorStop(cs.stop, cs.color);
    }
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
    ctx.strokeStyle = cg; ctx.lineWidth = cue.width; ctx.lineCap = 'round'; ctx.stroke();

    // Decorative stripes if present
    if (cue.stripes) {
        ctx.save();
        ctx.globalAlpha = 0.6;
        const len = Math.hypot(ex - sx, ey - sy);
        const dx = (ex - sx) / len;
        const dy = (ey - sy) / len;
        const perpX = -dy;
        const perpY = dx;
        for (let d = cue.stripes.gap; d < len - cue.stripes.gap; d += cue.stripes.gap) {
            const px = sx + dx * d;
            const py = sy + dy * d;
            ctx.beginPath();
            ctx.moveTo(px + perpX * cue.width * 0.5, py + perpY * cue.width * 0.5);
            ctx.lineTo(px - perpX * cue.width * 0.5, py - perpY * cue.width * 0.5);
            ctx.strokeStyle = cue.stripes.color;
            ctx.lineWidth = cue.stripes.width;
            ctx.lineCap = 'butt';
            ctx.stroke();
        }
        ctx.restore();
    }

    // Glossy highlight along the cue
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = cue.width * 0.35;
    ctx.lineCap = 'round'; ctx.stroke();

    // Cue tip highlight
    ctx.beginPath();
    ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = cue.tipColor; ctx.fill();

    // Aim line
    ctx.save();
    ctx.setLineDash([3, 6]);
    ctx.beginPath();
    ctx.moveTo(cb.x, cb.y);
    ctx.lineTo(cb.x + Math.cos(angle) * 400, cb.y + Math.sin(angle) * 400);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1; ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Ghost ball
    drawGhost(cb, angle);
}

function drawGhost(cb, angle) {
    const step = 2;
    let gx = cb.x, gy = cb.y;
    const dx = Math.cos(angle) * step, dy = Math.sin(angle) * step;
    for (let i = 0; i < 500; i++) {
        gx += dx; gy += dy;
        if (gx < PLAY_X + BALL_R || gx > PLAY_X + PLAY_W - BALL_R ||
            gy < PLAY_Y + BALL_R || gy > PLAY_Y + PLAY_H - BALL_R) break;
        for (let j = 1; j < balls.length; j++) {
            const b = balls[j];
            if (!b.active) continue;
            const d = Math.hypot(gx - b.x, gy - b.y);
            if (d < BALL_R * 2) {
                // Ghost cue ball
                ctx.beginPath(); ctx.arc(gx, gy, BALL_R, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1; ctx.stroke();
                // Predicted target direction
                const na = Math.atan2(b.y - gy, b.x - gx);
                ctx.beginPath(); ctx.moveTo(b.x, b.y);
                ctx.lineTo(b.x + Math.cos(na) * 50, b.y + Math.sin(na) * 50);
                ctx.strokeStyle = 'rgba(255,255,0,0.25)'; ctx.lineWidth = 1; ctx.stroke();
                return;
            }
        }
    }
}

/* ======= PHYSICS ======= */
function isNearPocket(x, y) {
    for (const p of POCKETS) {
        if (Math.hypot(x - p.x, y - p.y) < POCKET_R + BALL_R + 4) return true;
    }
    return false;
}

function updatePhysics() {
    // Sub-steps for accuracy
    const steps = 4;
    for (let s = 0; s < steps; s++) {
        for (const b of balls) {
            if (!b.active) continue;
            if (Math.abs(b.vx) < MIN_SPEED && Math.abs(b.vy) < MIN_SPEED) {
                b.vx = 0; b.vy = 0; continue;
            }
            b.x += b.vx / steps;
            b.y += b.vy / steps;
            b.vx *= Math.pow(FRICTION, 1 / steps);
            b.vy *= Math.pow(FRICTION, 1 / steps);

            // Pocket check FIRST (before cushion bounce, so balls near pockets can enter)
            let pocketed = false;
            for (const p of POCKETS) {
                if (Math.hypot(b.x - p.x, b.y - p.y) < POCKET_R - 1) {
                    b.active = false; b.vx = 0; b.vy = 0;
                    onBallPocketed(b);
                    pocketed = true;
                    break;
                }
            }
            if (pocketed) continue;

            // Cushion bounce — skip if ball is near a pocket (let it fall in)
            if (!isNearPocket(b.x, b.y)) {
                if (b.x - b.r < PLAY_X) { b.x = PLAY_X + b.r; b.vx = -b.vx * 0.78; }
                if (b.x + b.r > PLAY_X + PLAY_W) { b.x = PLAY_X + PLAY_W - b.r; b.vx = -b.vx * 0.78; }
                if (b.y - b.r < PLAY_Y) { b.y = PLAY_Y + b.r; b.vy = -b.vy * 0.78; }
                if (b.y + b.r > PLAY_Y + PLAY_H) { b.y = PLAY_Y + PLAY_H - b.r; b.vy = -b.vy * 0.78; }
            }
        }

        // Ball-ball collisions
        for (let i = 0; i < balls.length; i++) {
            for (let j = i + 1; j < balls.length; j++) {
                if (!balls[i].active || !balls[j].active) continue;
                collide(balls[i], balls[j]);
            }
        }
    }

    // Check if any ball is still moving (done AFTER all sub-steps)
    for (const b of balls) {
        if (b.active && (Math.abs(b.vx) > MIN_SPEED || Math.abs(b.vy) > MIN_SPEED)) return true;
    }
    // Final cleanup: zero out tiny velocities
    for (const b of balls) { b.vx = 0; b.vy = 0; }
    return false;
}

function collide(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const min = a.r + b.r;
    if (dist >= min || dist === 0) return;

    if (a.isCue && firstHit === null) firstHit = b;
    if (b.isCue && firstHit === null) firstHit = a;

    const nx = dx / dist, ny = dy / dist;
    const overlap = (min - dist) / 2;
    a.x -= nx * overlap; a.y -= ny * overlap;
    b.x += nx * overlap; b.y += ny * overlap;

    const dvx = a.vx - b.vx, dvy = a.vy - b.vy;
    const dot = dvx * nx + dvy * ny;
    if (dot > 0) {
        a.vx -= dot * nx; a.vy -= dot * ny;
        b.vx += dot * nx; b.vy += dot * ny;
    }
}

/* ======= GAME LOGIC ======= */
function getBallOwner(ball) {
    // Returns which player "owns" this ball based on types
    if (ball.isCue || ball.is8) return 0;
    if (!playerTypes[1]) return 0; // types not assigned yet
    if (playerTypes[1] === 'solids') {
        return (ball.num >= 1 && ball.num <= 7) ? 1 : 2;
    } else {
        return (ball.num >= 9 && ball.num <= 15) ? 1 : 2;
    }
}

function onBallPocketed(ball) {
    turnPocketed.push(ball);
    if (ball.isCue) { foul = true; return; }
    if (ball.is8) { handle8Ball(); return; }

    // Assign types on first legal pocket
    if (playerTypes[1] === null) {
        if (ball.num >= 1 && ball.num <= 7) {
            playerTypes[currentPlayer] = 'solids';
            playerTypes[currentPlayer === 1 ? 2 : 1] = 'stripes';
        } else {
            playerTypes[currentPlayer] = 'stripes';
            playerTypes[currentPlayer === 1 ? 2 : 1] = 'solids';
        }
        updateHudBalls();
    }

    // Track pocketed ball for the correct owner, not always currentPlayer
    const owner = getBallOwner(ball);
    if (owner > 0) {
        pocketed[owner].push(ball);
    } else {
        // Types not assigned yet (break shot) — credit to current player
        pocketed[currentPlayer].push(ball);
    }
}

function handle8Ball() {
    const type = playerTypes[currentPlayer];
    const needed = type === 'solids' ? [1,2,3,4,5,6,7] : type === 'stripes' ? [9,10,11,12,13,14,15] : [];
    const allIn = needed.every(n => !balls.find(b => b.num === n && b.active));
    const winner = (allIn && !foul) ? currentPlayer : (currentPlayer === 1 ? 2 : 1);
    endGame(winner);
}

function endTurn() {
    if (gameState === 'game-over') return;
    // Guard: don't endTurn while placing cue
    if (gameState === 'placing-cue') return;
    const cb = balls[0];

    // Check fouls: wrong first ball hit
    if (!foul && firstHit) {
        const type = playerTypes[currentPlayer];
        if (type) {
            const hitNum = firstHit.num;
            const legal = type === 'solids' ? (hitNum >= 1 && hitNum <= 7) : (hitNum >= 9 && hitNum <= 15);
            const needed = type === 'solids' ? [1,2,3,4,5,6,7] : [9,10,11,12,13,14,15];
            const allIn = needed.every(n => !balls.find(b => b.num === n && b.active));
            if (!legal && !(allIn && firstHit.is8)) foul = true;
        }
    } else if (!firstHit && !foul) {
        // Didn't hit any ball = foul
        foul = true;
    }

    // Did current player pocket one of their own?
    let pocketedOwn = false;
    const type = playerTypes[currentPlayer];
    if (!foul && type) {
        pocketedOwn = turnPocketed.some(b =>
            type === 'solids' ? (b.num >= 1 && b.num <= 7) : (b.num >= 9 && b.num <= 15)
        );
    } else if (!foul && !type && turnPocketed.some(b => !b.isCue && !b.is8)) {
        // Break shot: player pocketed something (types just got assigned) => continue
        pocketedOwn = true;
    }

    if (foul) {
        // Respawn cue ball
        if (!cb.active) {
            cb.active = true;
            cb.vx = 0; cb.vy = 0;
        }
        // Find a safe position for cue ball
        cb.x = CUSHION + PLAY_W * 0.27;
        cb.y = TABLE_H / 2;
        // Avoid overlapping other balls
        let safe = false;
        let attempts = 0;
        while (!safe && attempts < 50) {
            safe = true;
            for (let i = 1; i < balls.length; i++) {
                if (!balls[i].active) continue;
                if (Math.hypot(cb.x - balls[i].x, cb.y - balls[i].y) < BALL_R * 2 + 6) {
                    cb.y += BALL_R * 3;
                    if (cb.y > PLAY_Y + PLAY_H - BALL_R) { cb.y = PLAY_Y + BALL_R; cb.x += BALL_R * 3; }
                    safe = false;
                    break;
                }
            }
            attempts++;
        }
        switchPlayer();
        gameState = 'placing-cue';
        placingCue = true;
        showMsg('⚠️ Faute ! Placez la bille blanche.');

        // AI auto-places cue ball
        if (currentPlayer === 2) {
            setTimeout(() => {
                placingCue = false;
                gameState = 'aiming';
                showMsg(`${opponentName} vise...`);
                resetTurnTimer();
                setTimeout(aiTurn, 800);
            }, 700);
        }
    } else if (pocketedOwn) {
        gameState = 'aiming';
        showMsg('✅ Beau tir ! Continuez.');
    } else {
        switchPlayer();
        gameState = 'aiming';
        showMsg(`Tour de ${currentPlayer === 1 ? currentUser.username : opponentName}`);
    }

    foul = false; firstHit = null; turnPocketed = [];
    updateHudBalls();
    updateTurnHighlight();
    resetTurnTimer();

    // AI turn
    if (currentPlayer === 2 && gameState === 'aiming') {
        stopTurnTimer(); // AI doesn't need timer pressure
        setTimeout(aiTurn, 1200);
    }
}

function switchPlayer() { currentPlayer = currentPlayer === 1 ? 2 : 1; }

function shoot(angleDeg) {
    if (gameState !== 'aiming') return;
    const cb = balls[0];
    if (!cb.active || power < 1) return;

    const angle = angleDeg !== undefined ? angleDeg : Math.atan2(mouse.y - cb.y, mouse.x - cb.x);

    // Apply spin effect
    const spinFactor = 0.15;
    cb.vx = Math.cos(angle) * power + spinX * spinFactor;
    cb.vy = Math.sin(angle) * power + spinY * spinFactor;

    gameState = 'moving';
    firstHit = null; turnPocketed = []; foul = false;
    shotsTaken[currentPlayer]++;
    power = 0;
    updatePowerBar();
    showMsg('');
    stopTurnTimer();
}

/* ======= AI ======= */
function aiTurn() {
    if (gameState !== 'aiming' || currentPlayer !== 2) return;
    const cb = balls[0];
    if (!cb.active) return;

    // Find best target
    let bestAngle = 0;
    let bestScore = -Infinity;
    const type = playerTypes[2];

    for (let i = 1; i < balls.length; i++) {
        const b = balls[i];
        if (!b.active) continue;

        // Skip opponent's balls if types assigned
        if (type === 'solids' && b.num >= 9 && b.num <= 15 && !b.is8) continue;
        if (type === 'stripes' && b.num >= 1 && b.num <= 7 && !b.is8) continue;

        // Skip 8 ball unless all own balls pocketed (and types are assigned)
        if (b.is8) {
            if (!type) continue; // never target 8 before types are assigned
            const needed = type === 'solids' ? [1,2,3,4,5,6,7] : [9,10,11,12,13,14,15];
            const allIn = needed.every(n => !balls.find(bb => bb.num === n && bb.active));
            if (!allIn) continue;
        }

        const angle = Math.atan2(b.y - cb.y, b.x - cb.x);

        // Check if path to ball is clear
        let clear = true;
        const step = 3;
        for (let t = 0; t < Math.hypot(b.x - cb.x, b.y - cb.y) / step; t++) {
            const tx = cb.x + Math.cos(angle) * t * step;
            const ty = cb.y + Math.sin(angle) * t * step;
            for (let k = 1; k < balls.length; k++) {
                if (k === i || !balls[k].active) continue;
                if (Math.hypot(tx - balls[k].x, ty - balls[k].y) < BALL_R * 2.2) {
                    clear = false; break;
                }
            }
            if (!clear) break;
        }

        // Score: closer to pocket + clear line = better
        let score = clear ? 50 : 0;
        for (const p of POCKETS) {
            const distToP = Math.hypot(b.x - p.x, b.y - p.y);
            score += Math.max(0, 300 - distToP);
        }
        score -= Math.hypot(b.x - cb.x, b.y - cb.y) * 0.3; // prefer closer
        // Add randomness
        score += (Math.random() - 0.5) * 80;

        if (score > bestScore) { bestScore = score; bestAngle = angle; }
    }

    // If no valid target, aim randomly
    if (bestScore === -Infinity) bestAngle = Math.random() * Math.PI * 2;

    power = 8 + Math.random() * 12;
    updatePowerBar();
    showMsg(`${opponentName} tire...`);
    setTimeout(() => shoot(bestAngle), 600);
}

/* ======= MATCH FLOW ======= */
function startMatch(bet, city) {
    matchBet = bet;
    matchCity = city;
    opponentName = AI_NAMES[Math.floor(Math.random() * AI_NAMES.length)];
    currentPlayer = 1;
    playerTypes = { 1: null, 2: null };
    pocketed = { 1: [], 2: [] };
    foul = false; firstHit = null; turnPocketed = [];
    shotsTaken = { 1: 0, 2: 0 };
    power = 0; spinX = 0; spinY = 0;
    placingCue = false;
    gameState = 'aiming';
    gameRunning = true;

    rackBalls();
    setupHud();
    showScreen('game-screen');
    updatePowerBar();
    updateHudBalls();
    updateTurnHighlight();
    resetTurnTimer();
    showMsg('À vous de jouer ! Cliquez et tirez pour viser.');

    // Cancel any previous game loop before starting a new one
    if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }
    gameLoop();
}

function endGame(winner) {
    gameState = 'game-over';
    gameRunning = false;
    stopTurnTimer();
    if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }

    const won = winner === 1;
    const coinsWon = matchBet;
    const xpEarned = won ? 100 : 30;
    const pockCount = pocketed[1].length;

    DB.addMatchResult(currentUser.username, {
        won, coins: coinsWon, xp: xpEarned, pocketed: pockCount,
        city: matchCity, opponent: opponentName, date: Date.now()
    });
    currentUser = DB.getUser(currentUser.username);

    // Show result modal
    const goRes = document.getElementById('go-result');
    goRes.textContent = won ? '🏆 Victoire !' : '😞 Défaite';
    goRes.className = won ? 'win' : 'loss';
    document.getElementById('go-coins').innerHTML =
        `<i class="fas fa-coins"></i> ${won ? '+' : '-'}${coinsWon} pièces`;
    document.getElementById('go-xp').textContent = `+${xpEarned} XP`;
    document.getElementById('gameover-modal').classList.add('show');
}

document.getElementById('go-btn').addEventListener('click', () => {
    document.getElementById('gameover-modal').classList.remove('show');
    openMenu();
});

/* ======= HUD ======= */
function setupHud() {
    document.getElementById('hud-p1-avatar').textContent = AVATARS[currentUser.avatar];
    document.getElementById('hud-p1-name').textContent = currentUser.username;
    document.getElementById('hud-p1-level').textContent = currentUser.level;

    document.getElementById('hud-p2-avatar').textContent = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    document.getElementById('hud-p2-name').textContent = opponentName;
    document.getElementById('hud-p2-level').textContent = Math.floor(Math.random() * 10) + 1;

    document.getElementById('hud-bet-amount').textContent = matchBet.toLocaleString();
}

function updateHudBalls() {
    for (let p = 1; p <= 2; p++) {
        const el = document.getElementById(`hud-p${p}-balls`);
        el.innerHTML = '';
        const type = playerTypes[p];
        if (!type) continue;
        const nums = type === 'solids' ? [1,2,3,4,5,6,7] : [9,10,11,12,13,14,15];
        for (const n of nums) {
            const dot = document.createElement('div');
            dot.className = 'hud-ball-dot';
            const ball = balls.find(b => b.num === n);
            if (ball && !ball.active) {
                dot.style.backgroundColor = BALL_COLORS[n];
            } else {
                dot.classList.add('empty');
            }
            el.appendChild(dot);
        }
    }
}

function updateTurnHighlight() {
    document.getElementById('hud-left').classList.toggle('active-turn', currentPlayer === 1);
    document.getElementById('hud-right').classList.toggle('active-turn', currentPlayer === 2);
}

function showMsg(msg) {
    const el = document.getElementById('game-message');
    el.textContent = msg;
    el.classList.toggle('show', msg.length > 0);
}

function updatePowerBar() {
    const pct = (power / MAX_POWER) * 100;
    document.getElementById('power-fill-v').style.height = pct + '%';
}

/* ======= TURN TIMER ======= */
function resetTurnTimer() {
    stopTurnTimer();
    turnTimer = 30;
    document.getElementById('turn-bar-fill').style.width = '100%';
    turnTimerInterval = setInterval(() => {
        // Pause timer during movement, game-over, placing-cue, or AI turn
        if (gameState === 'moving' || gameState === 'game-over' || gameState === 'placing-cue') return;
        if (currentPlayer === 2) return; // AI doesn't use timer
        turnTimer--;
        document.getElementById('turn-bar-fill').style.width = (turnTimer / 30 * 100) + '%';
        if (turnTimer <= 0) {
            stopTurnTimer();
            // Timeout = foul — simulate a bad shot instead of calling endTurn directly
            if (gameState === 'aiming') {
                foul = true;
                power = 2; // weak shot in random direction
                shoot(Math.random() * Math.PI * 2);
            }
        }
    }, 1000);
}
function stopTurnTimer() {
    if (turnTimerInterval) { clearInterval(turnTimerInterval); turnTimerInterval = null; }
}

/* ======= INPUT ======= */
canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    const sx = TABLE_W / rect.width, sy = TABLE_H / rect.height;
    mouse.x = (e.clientX - rect.left) * sx;
    mouse.y = (e.clientY - rect.top) * sy;

    if (placingCue && currentPlayer === 1) {
        const cb = balls[0];
        cb.x = clamp(mouse.x, PLAY_X + BALL_R, PLAY_X + PLAY_W - BALL_R);
        cb.y = clamp(mouse.y, PLAY_Y + BALL_R, PLAY_Y + PLAY_H - BALL_R);
        // Avoid overlaps
        for (let i = 1; i < balls.length; i++) {
            if (!balls[i].active) continue;
            if (Math.hypot(cb.x - balls[i].x, cb.y - balls[i].y) < BALL_R * 2 + 4) {
                cb.x += 25;
            }
        }
    }

    if (isDragging && gameState === 'aiming' && currentPlayer === 1) {
        const cb = balls[0];
        power = clamp(Math.hypot(mouse.x - cb.x, mouse.y - cb.y) / 15, 0, MAX_POWER);
        updatePowerBar();
    }
});

canvas.addEventListener('mousedown', e => {
    if (e.button !== 0 || currentPlayer !== 1) return;
    if (placingCue) {
        placingCue = false;
        gameState = 'aiming';
        showMsg('Visez et tirez !');
        resetTurnTimer();
        return;
    }
    if (gameState === 'aiming') {
        isDragging = true;
        power = 0;
    }
});

canvas.addEventListener('mouseup', e => {
    if (e.button !== 0) return;
    if (isDragging && gameState === 'aiming' && currentPlayer === 1) {
        isDragging = false;
        shoot();
    }
});

canvas.addEventListener('contextmenu', e => e.preventDefault());

/* -- Spin pad -- */
const spinPad = document.getElementById('spin-pad');
let spinDragging = false;
spinPad.addEventListener('mousedown', e => { spinDragging = true; updateSpin(e); });
document.addEventListener('mousemove', e => { if (spinDragging) updateSpin(e); });
document.addEventListener('mouseup', () => { spinDragging = false; });

function updateSpin(e) {
    const rect = spinPad.getBoundingClientRect();
    const cx = rect.width / 2, cy = rect.height / 2;
    const mx = e.clientX - rect.left - cx, my = e.clientY - rect.top - cy;
    const maxR = cx - 6;
    const dist = Math.min(Math.hypot(mx, my), maxR);
    const angle = Math.atan2(my, mx);
    spinX = Math.cos(angle) * dist / maxR * 5;
    spinY = Math.sin(angle) * dist / maxR * 5;
    const dot = document.getElementById('spin-dot');
    dot.style.left = (cx + Math.cos(angle) * dist) + 'px';
    dot.style.top = (cy + Math.sin(angle) * dist) + 'px';
}

/* -- Menu button -- */
document.getElementById('hud-menu-btn').addEventListener('click', () => {
    if (gameRunning || gameState !== 'game-over') {
        gameRunning = false;
        stopTurnTimer();
        if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }
        // Forfeit = loss
        endGame(2);
    }
});

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

/* ======= MAIN LOOP ======= */
function gameLoop() {
    // Always keep rendering as long as we're on the game screen
    ctx.clearRect(0, 0, TABLE_W, TABLE_H);
    drawTable();
    drawPockets();

    for (let i = 1; i < balls.length; i++) drawBall(balls[i]);
    if (balls[0]) drawBall(balls[0]);

    if (gameState === 'moving') {
        if (!updatePhysics()) endTurn();
    }

    if (gameState === 'aiming' && currentPlayer === 1) drawCueStick();

    // Keep loop running unless game is fully over
    if (gameRunning || gameState === 'moving') {
        animFrameId = requestAnimationFrame(gameLoop);
    } else if (gameState === 'game-over') {
        // One last frame to show final state, then stop
        animFrameId = null;
    } else {
        animFrameId = requestAnimationFrame(gameLoop);
    }
}

/* ======= INIT ======= */
showScreen('auth-screen');