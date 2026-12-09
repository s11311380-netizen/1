import CONFIG from './config.js';
import { Player } from './player.js';
import { EnemyManager } from './enemy.js';
import { Level } from './level.js';
import { AudioManager } from './audio.js';

export const STATE = {
    LOADING:     'LOADING',
    CHAR_SELECT: 'CHAR_SELECT',
    PLAYING:     'PLAYING',
    GAME_OVER:   'GAME_OVER',
    VICTORY:     'VICTORY',
};

export class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx    = this.canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;

        // DOM UI Elements
        this.loadingScreen     = document.getElementById('loadingScreen');
        this.charSelectScreen  = document.getElementById('charSelectScreen');
        this.charCardsContainer= document.getElementById('charCardsContainer');
        this.confirmCharBtn    = document.getElementById('confirmCharBtn');
        this.startScreen       = document.getElementById('startScreen');
        this.gameOverEl        = document.getElementById('gameOver');
        this.scoreEl           = document.getElementById('score');
        this.highScoreEl       = document.getElementById('highScore');
        this.finalScoreEl      = document.getElementById('finalScore');
        this.speedTextEl       = document.getElementById('speedText');
        this.restartBtn        = document.getElementById('restartBtn');
        this.nightModeBtn      = document.getElementById('nightModeBtn');
        this.musicBtn          = document.getElementById('musicBtn');
        this.sfxBtn            = document.getElementById('sfxBtn');
        this.openChestBtn      = document.getElementById('openChestBtn');
        this.gameOverTreasuresEl = document.getElementById('gameOverTreasures');

        // Victory Modal Element (injected or retrieved)
        this.victoryEl         = document.getElementById('victoryScreen');

        // Systems
        this.audioMgr = new AudioManager();
        this.player   = new Player();
        this.currentLevel       = 1;
        this.selectedStartLevel = 1;
        this.level    = new Level(1);
        this.enemies  = new EnemyManager();

        this.state     = STATE.LOADING;
        this.cameraX   = 0;
        this.score     = 0;
        this.highScore = parseInt(localStorage.getItem(CONFIG.SCORE.HIGH_SCORE_KEY)) || 0;
        this.isNight   = false;
        this.rafId     = null;
        this.startTime = 0;
        this.clearTime = 0;
        this.screenShakeTimer = 0;
        this.collectedTreasures = []; // Purely cosmetic session collectibles

        // Input state
        this.input = { left: false, right: false, jump: false };

        // Assets Store
        this.assets = {
            chars:     {},
            bgDay:     new Image(),
            bgNight:   new Image(),
            fruits:    {},
            enemies:   {},
            chests:    {},
            treasures: {},
            explosion: new Image(),
        };

        this.selectedCharId = CONFIG.CHARACTERS[0].id;

        this._bindEvents();
        this._updateScoreDisplay();
        this.loadAssets();
    }

    loadAssets() {
        let loaded = 0;
        const toLoad = [];

        // 1. Dinosaurs
        CONFIG.CHARACTERS.forEach(c => {
            const img = new Image();
            img.src = c.imgSrc;
            this.assets.chars[c.id] = img;
            toLoad.push(img);
        });

        // 2. Backgrounds
        this.assets.bgDay.src   = './assets/images/bg_day.png';
        this.assets.bgNight.src = './assets/images/bg_night.png';
        toLoad.push(this.assets.bgDay, this.assets.bgNight);

        // 3. Fruits (1..5)
        for (let i = 1; i <= 5; i++) {
            const img = new Image();
            img.src = `./assets/images/fruit${i}.png`;
            this.assets.fruits[i] = img;
            toLoad.push(img);
        }

        // 4. Enemies (trees 1..8, flying 1..3)
        for (let i = 1; i <= 8; i++) {
            const img = new Image();
            img.src = `./assets/images/obstacle_tree${i}.png`;
            this.assets.enemies[`tree${i}`] = img;
            toLoad.push(img);
        }
        for (let i = 1; i <= 3; i++) {
            const img = new Image();
            img.src = `./assets/images/obstacle_flying${i}.png`;
            this.assets.enemies[`flying${i}`] = img;
            toLoad.push(img);
        }

        // 5. Explosion
        this.assets.explosion.src = './assets/images/explosion.png';
        toLoad.push(this.assets.explosion);

        // 6. Chests (6 styles x closed/open)
        for (let i = 0; i < CONFIG.CHEST.STYLES; i++) {
            const closedImg = new Image();
            closedImg.src = `./assets/images/chest_${i}_closed.png`;
            const openImg = new Image();
            openImg.src = `./assets/images/chest_${i}_open.png`;
            this.assets.chests[i] = { closed: closedImg, open: openImg };
            toLoad.push(closedImg, openImg);
        }

        // 7. Treasures
        CONFIG.TREASURES.forEach(t => {
            const img = new Image();
            img.src = t.imgSrc;
            this.assets.treasures[t.id] = img;
            toLoad.push(img);
        });

        const total = toLoad.length;
        const onAssetDone = () => {
            loaded++;
            if (loaded >= total) {
                this._onAssetsLoaded();
            }
        };

        toLoad.forEach(img => {
            img.onload  = onAssetDone;
            img.onerror = onAssetDone;
        });

        // Fallback safety timeout (800ms)
        setTimeout(() => {
            if (this.state === STATE.LOADING) {
                this._onAssetsLoaded();
            }
        }, 800);
    }

    _onAssetsLoaded() {
        if (this.state !== STATE.LOADING) return;
        if (this.loadingScreen) this.loadingScreen.style.display = 'none';
        this.state = STATE.CHAR_SELECT;
        this._buildCharCards();
        this._showCharSelect();
    }

    _buildCharCards() {
        if (!this.charCardsContainer) return;
        this.charCardsContainer.innerHTML = '';

        CONFIG.CHARACTERS.forEach(c => {
            const card = document.createElement('div');
            card.className = `char-card ${c.id === this.selectedCharId ? 'selected' : ''}`;
            card.dataset.id = c.id;

            const preview = document.createElement('canvas');
            preview.width  = 64;
            preview.height = 48;
            preview.style.display = 'block';
            preview.style.margin  = '0 auto';

            const pCtx = preview.getContext('2d');
            pCtx.imageSmoothingEnabled = false;

            const img = this.assets.chars[c.id];
            const drawP = () => {
                if (img && img.complete && img.naturalWidth > 0) {
                    pCtx.drawImage(img, 0, 0, c.frameW, c.frameH, 6, 4, 52, 40);
                } else {
                    pCtx.fillStyle = c.color;
                    pCtx.fillRect(12, 10, 40, 28);
                }
            };
            if (img.complete) drawP();
            else img.onload = drawP;

            const name = document.createElement('div');
            name.className = 'char-name';
            name.textContent = c.name;

            const desc = document.createElement('div');
            desc.className = 'char-desc';
            desc.textContent = c.description;

            card.appendChild(preview);
            card.appendChild(name);
            card.appendChild(desc);

            card.addEventListener('click', () => {
                this.audioMgr.onUserInteraction();
                this.selectedCharId = c.id;
                document.querySelectorAll('.char-card').forEach(el => el.classList.remove('selected'));
                card.classList.add('selected');
            });

            this.charCardsContainer.appendChild(card);
        });
    }

    _showCharSelect() {
        this.state = STATE.CHAR_SELECT;
        this._syncOpenChestButton(false);
        if (this.charSelectScreen) this.charSelectScreen.style.display = 'flex';
        if (this.startScreen)      this.startScreen.style.display      = 'none';
        if (this.gameOverEl)       this.gameOverEl.style.display       = 'none';
        if (this.victoryEl)        this.victoryEl.style.display        = 'none';
    }

    start(levelNum = this.selectedStartLevel, keepSessionProgress = false) {
        this.audioMgr.onUserInteraction();
        this.audioMgr.startBgm();

        this.currentLevel = levelNum;
        if (!keepSessionProgress) {
            this.collectedTreasures = [];
            this.score = 0;
        }

        // Assign chosen character
        const charDef = CONFIG.CHARACTERS.find(c => c.id === this.selectedCharId) || CONFIG.CHARACTERS[0];
        this.player.setCharacter(charDef, this.assets.chars[charDef.id]);
        this.player.reset(keepSessionProgress);

        this.level.reset(this.currentLevel);
        this.enemies.reset(this.currentLevel);

        this.score     = this.player.score;
        this.cameraX   = 0;
        this.screenShakeTimer = 0;
        this.startTime = performance.now();
        this.state     = STATE.PLAYING;

        this._syncOpenChestButton(false);
        if (this.charSelectScreen) this.charSelectScreen.style.display = 'none';
        if (this.startScreen)      this.startScreen.style.display      = 'none';
        if (this.gameOverEl)       this.gameOverEl.style.display       = 'none';
        if (this.victoryEl)        this.victoryEl.style.display        = 'none';

        if (this.rafId) cancelAnimationFrame(this.rafId);
        this._loop();
    }

    toggleNight() {
        this.isNight = !this.isNight;
        this.audioMgr.setNightMode(this.isNight);
        const stage = document.getElementById('game');
        if (stage) {
            stage.classList.toggle('night', this.isNight);
        }
    }

    _loop() {
        if (this.state !== STATE.PLAYING) return;

        this._update();
        this._draw();

        this.rafId = requestAnimationFrame(() => this._loop());
    }

    _update() {
        // ── 1. Update Player ──
        this.player.update(this.input, this.level, this.audioMgr);

        // ── 2. Smooth Camera Follow ──
        const targetCamX = this.player.x - CONFIG.GAME_WIDTH * 0.35;
        this.cameraX += (targetCamX - this.cameraX) * 0.12;
        this.cameraX = Math.max(0, Math.min(this.cameraX, this.level.width - CONFIG.GAME_WIDTH));

        // ── 3. Update Level, Spikes, Chests & Particle Systems ──
        this.level.update(this.player, this.cameraX, this.audioMgr);
        if (this.level.didHurtPlayer) {
            this.screenShakeTimer = 10;
        }
        if (this.screenShakeTimer > 0) this.screenShakeTimer--;

        // ── 4. Update Enemies & Check Stomp/Damage (Level 1 only) ──
        const prevHealth = this.player.health;
        this.enemies.update();
        this.enemies.checkCollisions(this.player, this.level, this.audioMgr);
        if (this.player.health < prevHealth) {
            this.screenShakeTimer = 10;
            this.level.spawnSparkles(this.player.x + this.player.width / 2, this.player.y + this.player.height / 2, '#ff1744', 10);
        }

        // ── 5. Collect Coins ──
        const pBox = this.player.getHitbox();
        for (const coin of this.level.coins) {
            if (!coin.collected) {
                if (pBox.r > coin.x - 10 && pBox.l < coin.x + 10 && pBox.b > coin.y - 10 && pBox.t < coin.y + 10) {
                    coin.collected = true;
                    this.player.coins++;
                    this.player.score += CONFIG.SCORE.COIN;
                    this.audioMgr.playCoin();
                    this.level.spawnSparkles(coin.x, coin.y, '#ffd700', 8);
                }
            }
        }

        // ── 6. Collect Hearts ──
        for (const h of this.level.hearts) {
            if (!h.collected) {
                if (pBox.r > h.x - 12 && pBox.l < h.x + 12 && pBox.b > h.y - 12 && pBox.t < h.y + 12) {
                    h.collected = true;
                    this.player.heal(1);
                    this.player.score += 150;
                    this.audioMgr.playFruit();
                    this.level.spawnSparkles(h.x, h.y, '#ff4081', 10);
                }
            }
        }

        // ── 7. Collect Special Fruits (Star Power) ──
        for (const f of this.level.fruits) {
            if (!f.collected) {
                if (pBox.r > f.x - 14 && pBox.l < f.x + 14 && pBox.b > f.y - 14 && pBox.t < f.y + 14) {
                    f.collected = true;
                    this.player.activateStarPower(this.audioMgr);
                    this.player.score += CONFIG.SCORE.FRUIT;
                    this.level.spawnSparkles(f.x, f.y, '#00e5ff', 16);
                }
            }
        }

        // ── 7.5 Treasure Chests (15 Coins -> Acquire -> Press 「打開」 -> Treasure) ──
        for (const c of this.level.chests) {
            if (c.state === 'UNOPENED') {
                const cTop = c.baseY - c.h;
                if (pBox.r > c.x && pBox.l < c.x + c.w && pBox.b > cTop && pBox.t < c.baseY) {
                    if (this.player.coins >= CONFIG.CHEST.REQUIRED_COINS) {
                        c.state = 'ACQUIRED';
                        this.audioMgr.playChestAcquire();
                        this.level.spawnSparkles(c.x + c.w / 2, cTop + c.h / 2, '#ffd700', 14);
                    } else if (c.toastTimer === 0) {
                        c.toastTimer = 60;
                    }
                }
            } else if (c.state === 'OPENING') {
                c.animTimer--;
                if (c.animTimer <= 0) {
                    c.state = 'OPENED';
                    const chosen = this._pickRandomTreasure();
                    c.treasure = chosen;
                    c.treasureFloat = 0;
                    this.collectedTreasures.push({ ...chosen });
                    this.level.spawnSparkles(c.x + c.w / 2, c.baseY - CONFIG.CHEST.OPEN_HEIGHT / 2, '#ffd700', 22);
                    this.level.spawnSparkles(c.x + c.w / 2, c.baseY - CONFIG.CHEST.OPEN_HEIGHT, '#00e5ff', 12);
                }
            }
        }

        const hasAcquired = this.level.chests.some(c => c.state === 'ACQUIRED');
        const isOpening   = this.level.chests.some(c => c.state === 'OPENING');
        this._syncOpenChestButton(hasAcquired || isOpening, isOpening && !hasAcquired);

        // ── 8. Check Goal Flag / Victory ──
        if (this.player.x >= this.level.goalX - 35) {
            this._onVictory();
            return;
        }

        // ── 9. Check Game Over (Health <= 0) ──
        if (this.player.health <= 0) {
            this._onGameOver();
            return;
        }

        // Sync score
        this.score = this.player.score;
        this._updateScoreDisplay();
    }

    _pickRandomTreasure() {
        const ownedIds = new Set(this.collectedTreasures.map(t => t.id));
        const unowned  = CONFIG.TREASURES.filter(t => !ownedIds.has(t.id));
        const pool     = unowned.length > 0 ? unowned : CONFIG.TREASURES;
        return pool[Math.floor(Math.random() * pool.length)];
    }

    _syncOpenChestButton(visible, opening = false) {
        if (!this.openChestBtn) return;
        this.openChestBtn.style.display = visible ? 'inline-flex' : 'none';
        this.openChestBtn.disabled = opening;
        this.openChestBtn.textContent = opening ? '✨ 開啟中...' : '📦 打開';
    }

    openAcquiredChest() {
        if (this.state !== STATE.PLAYING) return;
        const chest = this.level.chests.find(c => c.state === 'ACQUIRED');
        if (!chest) return;

        // If player walked away before clicking 「打開」, bring chest cleanly onto visible ground ahead of player
        if (chest.x + chest.w < this.cameraX + 20 || chest.x > this.cameraX + CONFIG.GAME_WIDTH - 40) {
            const targetX = Math.max(this.cameraX + 60, Math.min(this.cameraX + CONFIG.GAME_WIDTH - 100, this.player.x + 56));
            chest.x = Math.min(targetX, this.level.goalX - 110);
            chest.baseY = this.level.groundY;
        }

        chest.state = 'OPENING';
        chest.animTimer = CONFIG.CHEST.OPEN_ANIM_FRAMES;
        this.audioMgr.playChestOpen();
        this.level.spawnSparkles(chest.x + chest.w / 2, chest.baseY - chest.h / 2, '#ffd700', 16);
        this._syncOpenChestButton(true, true);
    }

    _draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        if (this.screenShakeTimer > 0) {
            const mag = Math.ceil(this.screenShakeTimer / 3);
            this.ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
        }

        // ── Parallax Background ──
        const bgImg = this.isNight ? this.assets.bgNight : this.assets.bgDay;
        if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
            const bgW = bgImg.width || 885;
            const bgH = this.canvas.height;
            // Parallax offset
            const offset = (this.cameraX * 0.25) % bgW;
            this.ctx.drawImage(bgImg, -offset, 0, bgW, bgH);
            this.ctx.drawImage(bgImg, bgW - offset, 0, bgW, bgH);
            if (bgW - offset < this.canvas.width) {
                this.ctx.drawImage(bgImg, bgW * 2 - offset, 0, bgW, bgH);
            }
        } else {
            this.ctx.fillStyle = this.isNight ? '#0b132b' : '#87ceeb';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }

        // ── Draw Level Platforms, Props, Collectibles, Chests, Spikes, Goal ──
        this.level.draw(
            this.ctx,
            this.cameraX,
            this.assets.fruits,
            this.isNight,
            this.assets.chests,
            this.assets.treasures,
            this.player.coins
        );

        // ── Draw Enemies (Level 1 only) ──
        this.enemies.draw(this.ctx, this.cameraX, this.assets.enemies, this.assets.explosion);

        // ── Draw Player ──
        this.player.draw(this.ctx, this.cameraX);

        this.ctx.restore();

        // ── In-Game Canvas HUD (Level, Hearts, Coins, Progress) ──
        this._drawInGameHUD();
    }

    _drawInGameHUD() {
        const ctx = this.ctx;
        ctx.save();

        // Subtle dark pill backdrop for top-left HUD legibility against bright sky clouds
        ctx.fillStyle = 'rgba(10, 18, 32, 0.52)';
        ctx.beginPath();
        ctx.roundRect(8, 5, 312, 26, 8);
        ctx.fill();

        // 0. Level Badge
        ctx.fillStyle = this.currentLevel === 2 ? 'rgba(229, 57, 53, 0.9)' : 'rgba(25, 118, 210, 0.9)';
        ctx.beginPath();
        ctx.roundRect(12, 8, 46, 20, 6);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`LV.${this.currentLevel}`, 20, 22);

        // 1. Hearts
        const heartsStr = '❤️'.repeat(Math.max(0, this.player.health)) + '🖤'.repeat(Math.max(0, 3 - this.player.health));
        ctx.font = '15px monospace';
        ctx.fillStyle = '#fff';
        ctx.fillText(heartsStr, 66, 23);

        // 2. Coins Counter (with 15-coin chest unlock hint)
        ctx.fillStyle = this.player.coins >= CONFIG.CHEST.REQUIRED_COINS ? '#69f0ae' : '#ffd700';
        ctx.font = 'bold 13px "Microsoft JhengHei", monospace';
        const coinLabel = this.player.coins >= CONFIG.CHEST.REQUIRED_COINS
            ? `🪙 x ${String(this.player.coins).padStart(2, '0')} (可開寶箱)`
            : `🪙 x ${String(this.player.coins).padStart(2, '0')}/${CONFIG.CHEST.REQUIRED_COINS}`;
        ctx.fillText(coinLabel, 150, 23);

        // 3. Star Power Timer Bar (synced 1:1 with starPowerTimer)
        if (this.player.starPowerTimer > 0) {
            const barW = (this.player.starPowerTimer / CONFIG.PLAYER.STAR_TIME) * 90;
            ctx.fillStyle = 'rgba(0,0,0,0.55)';
            ctx.fillRect(326, 11, 94, 14);
            ctx.fillStyle = '#00e5ff';
            ctx.fillRect(328, 13, barW, 10);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 9px monospace';
            ctx.fillText('⭐ STAR POWER', 333, 21);
        }

        // 4. Progress Bar (top center-right)
        const progW   = 155;
        const progX   = this.canvas.width - progW - 135;
        const progY   = 11;
        const pct     = Math.min(1.0, Math.max(0, this.player.x / this.level.goalX));

        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.roundRect(progX, progY, progW, 14, 7);
        ctx.fill();

        ctx.fillStyle = this.currentLevel === 2 ? '#ff7043' : '#4fc3f7';
        ctx.beginPath();
        ctx.roundRect(progX + 2, progY + 2, Math.max(4, (progW - 4) * pct), 10, 5);
        ctx.fill();

        // Flag icon at end
        ctx.fillStyle = '#f44336';
        ctx.font = '12px monospace';
        ctx.fillText('🚩', progX + progW - 8, progY + 12);

        // Mini runner dino
        ctx.fillStyle = '#ffd700';
        ctx.fillText('🦕', progX + (progW - 14) * pct - 4, progY + 12);

        ctx.restore();
    }

    _renderTreasureCollectionHTML() {
        if (this.collectedTreasures.length === 0) {
            return `
                <div class="treasure-summary-title">🎁 本次獲得的寶物</div>
                <div class="treasure-empty">本次沒有獲得寶物</div>
            `;
        }
        const itemsHtml = this.collectedTreasures.map(t => `
            <div class="treasure-badge">
                <img src="${t.imgSrc}" alt="${t.name}" />
                <span>${t.name}</span>
            </div>
        `).join('');
        return `
            <div class="treasure-summary-title">🎁 本次獲得的寶物（共 ${this.collectedTreasures.length} 件）</div>
            <div class="treasure-list">${itemsHtml}</div>
        `;
    }

    _onGameOver() {
        this.state = STATE.GAME_OVER;
        cancelAnimationFrame(this.rafId);
        this._syncOpenChestButton(false);
        this.audioMgr.playGameOver();

        this._updateHighScore();
        if (this.finalScoreEl) {
            this.finalScoreEl.textContent = String(Math.floor(this.score)).padStart(5, '0');
        }
        if (this.gameOverTreasuresEl) {
            this.gameOverTreasuresEl.innerHTML = this._renderTreasureCollectionHTML();
        }
        if (this.gameOverEl) {
            this.gameOverEl.style.display = 'flex';
        }
    }

    _onVictory() {
        this.state = STATE.VICTORY;
        cancelAnimationFrame(this.rafId);
        this._syncOpenChestButton(false);
        this.audioMgr.playVictory();

        this.clearTime = ((performance.now() - this.startTime) / 1000).toFixed(1);
        this.score += CONFIG.SCORE.CLEAR_BONUS;
        this.player.score = this.score;
        this._updateHighScore();
        this._updateScoreDisplay();

        this._showVictoryScreen();
    }

    _showVictoryScreen() {
        let vScreen = document.getElementById('victoryScreen');
        if (!vScreen) {
            vScreen = document.createElement('section');
            vScreen.id = 'victoryScreen';
            vScreen.style.cssText = `
                position: absolute; inset: 0;
                background: rgba(10, 25, 47, 0.94);
                backdrop-filter: blur(5px);
                display: flex; flex-direction: column;
                align-items: center; justify-content: center;
                gap: 8px; z-index: 180;
                color: #fff; font-family: 'Microsoft JhengHei', sans-serif;
                padding: 10px 16px;
            `;
            const mainStage = document.getElementById('game');
            if (mainStage) mainStage.appendChild(vScreen);
            this.victoryEl = vScreen;
        }

        const isLv1 = (this.currentLevel === 1);
        const titleText = isLv1 ? 'LEVEL 1 CLEAR! 第一關過關！' : 'ALL CLEAR! 全部關卡恭喜通關！';
        const subText   = isLv1 ? '成功穿越冒險森林！準備好挑戰隨機尖刺的第二關了嗎？' : '成功征服尖刺峽谷，抵達最終勝利旗桿！';

        vScreen.innerHTML = `
            <div style="font-size: 28px; animation: bounce 1s infinite;">🏆</div>
            <h2 style="font-size: 21px; color: #ffd700; text-shadow: 0 0 15px rgba(255,215,0,0.6); margin: 0;">
                ${titleText}
            </h2>
            <p style="font-size: 12px; color: #b0bec5; margin: 0;">
                ${subText}
            </p>
            <div style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); border-radius: 10px; padding: 6px 20px; font-family: monospace; font-size: 13px; display: flex; gap: 18px;">
                <div>⏱️ 耗時: <span style="color:#4fc3f7;">${this.clearTime}s</span></div>
                <div>🪙 金幣: <span style="color:#ffd700;">${this.player.coins}</span></div>
                <div>⭐ 總分: <span style="color:#69f0ae;">${this.score}</span></div>
            </div>
            <div class="treasure-summary-box">
                ${this._renderTreasureCollectionHTML()}
            </div>
            <div style="display: flex; gap: 12px; margin-top: 2px;">
                ${isLv1 ? `
                <button id="nextLevelBtn" style="
                    background: linear-gradient(135deg, #00e676, #00b0ff);
                    color: #0b132b; border: none; padding: 7px 24px;
                    font-size: 14px; font-weight: bold; border-radius: 20px;
                    cursor: pointer; box-shadow: 0 4px 15px rgba(0,230,118,0.4);
                ">
                    ➡️ 進入第二關
                </button>` : ''}
                <button id="vicRestartBtn" style="
                    background: linear-gradient(135deg, #ffd700, #ff8f00);
                    color: #212121; border: none; padding: 7px 24px;
                    font-size: 13px; font-weight: bold; border-radius: 20px;
                    cursor: pointer; box-shadow: 0 4px 15px rgba(255,215,0,0.35);
                ">
                    🔄 再次挑戰 / 重選角色
                </button>
            </div>
        `;
        vScreen.style.display = 'flex';

        if (isLv1) {
            document.getElementById('nextLevelBtn')?.addEventListener('click', () => {
                this.start(2, true);
            });
        }

        document.getElementById('vicRestartBtn').addEventListener('click', () => {
            this._showCharSelect();
        });
    }

    _updateHighScore() {
        if (this.score > this.highScore) {
            this.highScore = Math.floor(this.score);
            localStorage.setItem(CONFIG.SCORE.HIGH_SCORE_KEY, this.highScore);
        }
        this._updateScoreDisplay();
    }

    _updateScoreDisplay() {
        if (this.scoreEl)     this.scoreEl.textContent     = String(Math.floor(this.score)).padStart(5, '0');
        if (this.highScoreEl) this.highScoreEl.textContent = String(this.highScore).padStart(5, '0');
        if (this.speedTextEl) {
            const pct = Math.min(100, Math.floor((this.player.x / this.level.goalX) * 100));
            this.speedTextEl.textContent = ` 第${this.currentLevel}關進度: ${pct}%`;
        }
    }

    _bindEvents() {
        window.addEventListener('keydown', e => {
            this.audioMgr.onUserInteraction();

            if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
                this.input.left = true;
            }
            if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
                this.input.right = true;
            }
            if ((e.key === 'e' || e.key === 'E') && this.state === STATE.PLAYING) {
                this.openAcquiredChest();
            }
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
                e.preventDefault();
                if (this.state === STATE.CHAR_SELECT) {
                    this.start(this.selectedStartLevel, false);
                    return;
                }
                if (this.state === STATE.GAME_OVER) {
                    this._showCharSelect();
                    return;
                }
                if (this.state === STATE.VICTORY) {
                    if (this.currentLevel === 1) {
                        this.start(2, true);
                    } else {
                        this._showCharSelect();
                    }
                    return;
                }
                if (this.state === STATE.PLAYING) {
                    this.player.requestJump();
                }
            }
        });

        window.addEventListener('keyup', e => {
            if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
                this.input.left = false;
            }
            if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
                this.input.right = false;
            }
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
                if (this.state === STATE.PLAYING) {
                    this.player.cutJump();
                }
            }
        });

        document.querySelectorAll('.level-select-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.audioMgr.onUserInteraction();
                const lvl = parseInt(btn.dataset.level, 10) || 1;
                this.selectedStartLevel = lvl;
                document.querySelectorAll('.level-select-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
            });
        });

        if (this.openChestBtn) {
            this.openChestBtn.addEventListener('click', () => {
                this.audioMgr.onUserInteraction();
                this.openAcquiredChest();
            });
        }

        if (this.confirmCharBtn) {
            this.confirmCharBtn.addEventListener('click', () => {
                this.start(this.selectedStartLevel, false);
            });
        }

        if (this.restartBtn) {
            this.restartBtn.addEventListener('click', () => {
                this._showCharSelect();
            });
        }

        if (this.nightModeBtn) {
            this.nightModeBtn.addEventListener('click', () => {
                this.toggleNight();
            });
        }

        if (this.musicBtn) {
            this.musicBtn.addEventListener('click', () => {
                this.audioMgr.onUserInteraction();
                const on = this.audioMgr.toggleMusic();
                this.musicBtn.textContent = on ? '🎵 音樂: 開' : '🔇 音樂: 關';
                this.musicBtn.classList.toggle('muted', !on);
            });
        }

        if (this.sfxBtn) {
            this.sfxBtn.addEventListener('click', () => {
                this.audioMgr.onUserInteraction();
                const on = this.audioMgr.toggleSfx();
                this.sfxBtn.textContent = on ? '🔊 音效: 開' : '🔈 音效: 關';
                this.sfxBtn.classList.toggle('muted', !on);
            });
        }
    }
}
