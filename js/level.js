import CONFIG from './config.js';

export class Level {
    constructor(levelNumber = 1) {
        this.levelNumber = levelNumber;
        this.width   = CONFIG.LEVEL.WIDTH;
        this.height  = CONFIG.LEVEL.HEIGHT;
        this.groundY = CONFIG.LEVEL.GROUND_Y;
        this.goalX   = CONFIG.LEVEL.GOAL_X;

        this.platforms   = [];
        this.coins       = [];
        this.hearts      = [];
        this.fruits      = [];
        this.chests      = [];
        this.spikes      = [];
        this.particles   = [];
        this.decorations = [];

        this.spikeSpawnTimer = 60;
        this.didHurtPlayer   = false;

        this.init(levelNumber);
    }

    init(levelNumber = this.levelNumber) {
        this.levelNumber = levelNumber;
        this.spikes = [];
        this.particles = [];
        this.spikeSpawnTimer = 60;
        this.didHurtPlayer = false;

        if (levelNumber === 2) {
            this._initLevel2();
            return;
        }
        this._initLevel1();
    }

    _initLevel1() {
        this.platforms = [
            // ── Section 1: Tutorial & Safe Start (x: 0 ~ 650) ──
            { x: 0,    y: this.groundY, w: 620, h: 60, type: 'ground' },
            { x: 180,  y: 205, w: 100, h: 16, type: 'wood' },
            { x: 340,  y: 165, w: 110, h: 16, type: 'wood' },
            { x: 490,  y: 195, w: 90,  h: 16, type: 'stone' },

            // ── Gap 1 (x: 620 ~ 720) with stepping stone ──
            { x: 645,  y: 235, w: 55,  h: 18, type: 'stone' },

            // ── Section 2: Rising Steps & Ground (x: 720 ~ 1350) ──
            { x: 720,  y: this.groundY, w: 600, h: 60, type: 'ground' },
            { x: 800,  y: 210, w: 95,  h: 16, type: 'wood' },
            { x: 930,  y: 160, w: 95,  h: 16, type: 'stone' },
            { x: 1060, y: 125, w: 110, h: 16, type: 'wood' },
            { x: 1200, y: 175, w: 85,  h: 16, type: 'stone' },

            // ── Gap 2 (x: 1320 ~ 1440) with high platform ──
            { x: 1350, y: 190, w: 65,  h: 16, type: 'wood' },

            // ── Section 3: Airborne Challenge & Split Paths (x: 1440 ~ 2150) ──
            { x: 1440, y: this.groundY, w: 680, h: 60, type: 'ground' },
            { x: 1510, y: 200, w: 90,  h: 16, type: 'stone' },
            { x: 1640, y: 150, w: 100, h: 16, type: 'wood' },
            { x: 1780, y: 110, w: 120, h: 16, type: 'cloud' }, // High sky bridge
            { x: 1940, y: 140, w: 100, h: 16, type: 'wood' },
            { x: 2060, y: 190, w: 80,  h: 16, type: 'stone' },

            // ── Gap 3 (x: 2120 ~ 2260) with staggered stepping stones ──
            { x: 2150, y: 220, w: 55,  h: 18, type: 'stone' },
            { x: 2225, y: 180, w: 55,  h: 18, type: 'stone' },

            // ── Section 4: Gauntlet & Fortress Stretch (x: 2260 ~ 3050) ──
            { x: 2260, y: this.groundY, w: 760, h: 60, type: 'ground' },
            { x: 2360, y: 205, w: 90,  h: 16, type: 'wood' },
            { x: 2480, y: 155, w: 95,  h: 16, type: 'stone' },
            { x: 2610, y: 120, w: 110, h: 16, type: 'wood' },
            { x: 2750, y: 155, w: 95,  h: 16, type: 'stone' },
            { x: 2880, y: 200, w: 90,  h: 16, type: 'wood' },

            // ── Gap 4 (x: 3020 ~ 3120) Final leap ──
            { x: 3045, y: 225, w: 50,  h: 16, type: 'stone' },

            // ── Section 5: Goal Runway (x: 3120 ~ 3600) ──
            { x: 3120, y: this.groundY, w: 480, h: 60, type: 'ground' },
            { x: 3220, y: 210, w: 80,  h: 16, type: 'stone' },
            { x: 3330, y: 165, w: 90,  h: 16, type: 'wood' },
        ];

        // ── Coins Placement (along jumps & platforms) ──
        this.coins = [
            // Section 1
            { x: 120, y: 225, collected: false },
            { x: 150, y: 225, collected: false },
            { x: 200, y: 165, collected: false },
            { x: 230, y: 165, collected: false },
            { x: 260, y: 165, collected: false },
            { x: 360, y: 125, collected: false },
            { x: 390, y: 125, collected: false },
            { x: 510, y: 155, collected: false },
            { x: 540, y: 155, collected: false },

            // Section 2
            { x: 750, y: 225, collected: false },
            { x: 820, y: 170, collected: false },
            { x: 850, y: 170, collected: false },
            { x: 950, y: 120, collected: false },
            { x: 980, y: 120, collected: false },
            { x: 1080, y: 85, collected: false },
            { x: 1110, y: 85, collected: false },
            { x: 1220, y: 135, collected: false },

            // Section 3
            { x: 1470, y: 225, collected: false },
            { x: 1530, y: 160, collected: false },
            { x: 1660, y: 110, collected: false },
            { x: 1800, y: 70,  collected: false },
            { x: 1830, y: 70,  collected: false },
            { x: 1860, y: 70,  collected: false },
            { x: 1960, y: 100, collected: false },
            { x: 2080, y: 150, collected: false },

            // Section 4
            { x: 2300, y: 225, collected: false },
            { x: 2380, y: 165, collected: false },
            { x: 2500, y: 115, collected: false },
            { x: 2630, y: 80,  collected: false },
            { x: 2660, y: 80,  collected: false },
            { x: 2770, y: 115, collected: false },
            { x: 2900, y: 160, collected: false },

            // Section 5
            { x: 3160, y: 225, collected: false },
            { x: 3240, y: 170, collected: false },
            { x: 3350, y: 125, collected: false },
            { x: 3380, y: 125, collected: false },
        ];

        // ── Hearts (Health Restores) ──
        this.hearts = [
            { x: 1100, y: 90,  collected: false }, // High platform in section 2
            { x: 2645, y: 85,  collected: false }, // High platform in section 4
        ];

        // ── Special Fruits (Power-up Stars: Invincibility + Speed) ──
        this.fruits = [
            { x: 400,  y: 130, collected: false, imgIdx: 1 }, // Section 1 starter power
            { x: 1830, y: 75,  collected: false, imgIdx: 3 }, // High sky bridge
        ];

        // ── Scenery / Environment Decorations ──
        this.decorations = [
            { x: 40,   y: this.groundY - 32, type: 'sign_start', label: 'LV.1' },
            { x: 250,  y: this.groundY - 24, type: 'bush' },
            { x: 450,  y: this.groundY - 36, type: 'flower' },
            { x: 880,  y: this.groundY - 28, type: 'bush' },
            { x: 1250, y: this.groundY - 24, type: 'flower' },
            { x: 1700, y: this.groundY - 30, type: 'bush' },
            { x: 2400, y: this.groundY - 26, type: 'flower' },
            { x: 2820, y: this.groundY - 30, type: 'bush' },
        ];

        // ── Treasure Chests (Unlocked at 15 coins) ──
        this.chests = [
            this._makeChest('l1_c1', 1850, this.groundY, 0),
            this._makeChest('l1_c2', 3310, this.groundY, 1),
        ];
    }

    _makeChest(id, x, baseY, styleIdx) {
        return {
            id,
            x,
            baseY,
            w: CONFIG.CHEST.WIDTH,
            h: CONFIG.CHEST.HEIGHT,
            styleIdx: styleIdx % CONFIG.CHEST.STYLES,
            state: 'UNOPENED', // 'UNOPENED' | 'ACQUIRED' | 'OPENING' | 'OPENED'
            animTimer: 0,
            treasure: null,
            treasureFloat: 0,
            toastTimer: 0,
        };
    }

    _initLevel2() {
        this.platforms = [
            // ── Section 1: Spike Canyon Entrance (x: 0 ~ 640) ──
            { x: 0,    y: this.groundY, w: 640, h: 60, type: 'ground' },
            { x: 190,  y: 205, w: 105, h: 16, type: 'stone' },
            { x: 355,  y: 160, w: 115, h: 16, type: 'wood' },
            { x: 515,  y: 195, w: 95,  h: 16, type: 'stone' },

            // ── Gap 1 (x: 640 ~ 735) with stepping stone ──
            { x: 660,  y: 230, w: 58,  h: 18, type: 'stone' },

            // ── Section 2: Twin Ledges & Sky Path (x: 735 ~ 1380) ──
            { x: 735,  y: this.groundY, w: 645, h: 60, type: 'ground' },
            { x: 810,  y: 205, w: 100, h: 16, type: 'wood' },
            { x: 950,  y: 155, w: 110, h: 16, type: 'stone' },
            { x: 1100, y: 115, w: 120, h: 16, type: 'cloud' },
            { x: 1245, y: 170, w: 105, h: 16, type: 'wood' },

            // ── Gap 2 (x: 1380 ~ 1490) ──
            { x: 1405, y: 200, w: 62,  h: 16, type: 'stone' },

            // ── Section 3: Mid Canyon Plaza & Chest 1 (x: 1490 ~ 2160) ──
            { x: 1490, y: this.groundY, w: 670, h: 60, type: 'ground' },
            { x: 1560, y: 195, w: 95,  h: 16, type: 'wood' },
            { x: 1690, y: 145, w: 110, h: 16, type: 'stone' },
            { x: 1920, y: 185, w: 105, h: 16, type: 'wood' },
            { x: 2045, y: 145, w: 95,  h: 16, type: 'cloud' },

            // ── Gap 3 (x: 2160 ~ 2300) staggered stepping stones ──
            { x: 2180, y: 215, w: 56,  h: 18, type: 'stone' },
            { x: 2250, y: 175, w: 56,  h: 18, type: 'stone' },

            // ── Section 4: High Ridge Gauntlet (x: 2300 ~ 3030) ──
            { x: 2300, y: this.groundY, w: 730, h: 60, type: 'ground' },
            { x: 2380, y: 200, w: 100, h: 16, type: 'stone' },
            { x: 2515, y: 150, w: 105, h: 16, type: 'wood' },
            { x: 2655, y: 115, w: 115, h: 16, type: 'cloud' },
            { x: 2800, y: 155, w: 100, h: 16, type: 'stone' },
            { x: 2925, y: 200, w: 90,  h: 16, type: 'wood' },

            // ── Gap 4 (x: 3030 ~ 3130) ──
            { x: 3055, y: 220, w: 56,  h: 16, type: 'stone' },

            // ── Section 5: Final Shrine Runway & Chest 2 (x: 3130 ~ 3600) ──
            { x: 3130, y: this.groundY, w: 470, h: 60, type: 'ground' },
            { x: 3180, y: 205, w: 95,  h: 16, type: 'wood' },
        ];

        // 36 Coins across Level 2 (19+ reachable before Chest 1 at x=1850)
        this.coins = [
            // Section 1 (9)
            { x: 130,  y: 225, collected: false },
            { x: 165,  y: 225, collected: false },
            { x: 215,  y: 165, collected: false },
            { x: 245,  y: 165, collected: false },
            { x: 275,  y: 165, collected: false },
            { x: 380,  y: 120, collected: false },
            { x: 410,  y: 120, collected: false },
            { x: 540,  y: 155, collected: false },
            { x: 570,  y: 155, collected: false },

            // Section 2 (9)
            { x: 765,  y: 225, collected: false },
            { x: 835,  y: 165, collected: false },
            { x: 865,  y: 165, collected: false },
            { x: 975,  y: 115, collected: false },
            { x: 1005, y: 115, collected: false },
            { x: 1125, y: 75,  collected: false },
            { x: 1155, y: 75,  collected: false },
            { x: 1270, y: 130, collected: false },
            { x: 1300, y: 130, collected: false },

            // Section 3 (8)
            { x: 1525, y: 225, collected: false },
            { x: 1585, y: 155, collected: false },
            { x: 1615, y: 155, collected: false },
            { x: 1715, y: 105, collected: false },
            { x: 1745, y: 105, collected: false },
            { x: 1945, y: 145, collected: false },
            { x: 1975, y: 145, collected: false },
            { x: 2075, y: 105, collected: false },

            // Section 4 (7)
            { x: 2335, y: 225, collected: false },
            { x: 2405, y: 160, collected: false },
            { x: 2540, y: 110, collected: false },
            { x: 2680, y: 75,  collected: false },
            { x: 2710, y: 75,  collected: false },
            { x: 2825, y: 115, collected: false },
            { x: 2950, y: 160, collected: false },

            // Section 5 (3)
            { x: 3155, y: 225, collected: false },
            { x: 3205, y: 165, collected: false },
            { x: 3235, y: 165, collected: false },
        ];

        this.hearts = [
            { x: 1185, y: 80,  collected: false },
            { x: 2740, y: 80,  collected: false },
        ];

        this.fruits = [
            { x: 440,  y: 125, collected: false, imgIdx: 2 },
            { x: 2105, y: 110, collected: false, imgIdx: 4 },
        ];

        this.decorations = [
            { x: 40,   y: this.groundY - 32, type: 'sign_start', label: 'LV.2' },
            { x: 310,  y: this.groundY - 24, type: 'bush' },
            { x: 890,  y: this.groundY - 28, type: 'flower' },
            { x: 1650, y: this.groundY - 30, type: 'bush' },
            { x: 2460, y: this.groundY - 26, type: 'flower' },
            { x: 2880, y: this.groundY - 30, type: 'bush' },
        ];

        this.chests = [
            this._makeChest('l2_c1', 1845, this.groundY, 2),
            this._makeChest('l2_c2', 3310, this.groundY, 3),
        ];
    }

    reset(levelNumber = this.levelNumber) {
        this.init(levelNumber);
    }

    spawnSparkles(x, y, color = '#ffd700', count = 8) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd   = 1.5 + Math.random() * 2.5;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd - 1.0,
                color,
                size: 2.5 + Math.random() * 2.5,
                life: 25 + Math.random() * 15,
                maxLife: 35
            });
        }
    }

    update(player = null, cameraX = 0, audioMgr = null) {
        this.didHurtPlayer = false;

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            p.life--;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        for (const c of this.chests) {
            if (c.toastTimer > 0) c.toastTimer--;
            if (c.state === 'OPENED') {
                c.treasureFloat++;
            }
        }

        if (this.levelNumber === 2 && player) {
            this._updateSpikes(player, cameraX, audioMgr);
        }
    }

    _updateSpikes(player, cameraX, audioMgr) {
        const S = CONFIG.SPIKE;

        // 1. Random spike spawning (one at a time, spaced apart)
        if (this.spikeSpawnTimer > 0) {
            this.spikeSpawnTimer--;
        } else {
            if (this.spikes.length < S.MAX_CONCURRENT) {
                this._trySpawnRandomSpike(cameraX);
            }
            this.spikeSpawnTimer = S.MIN_INTERVAL + Math.floor(Math.random() * (S.MAX_INTERVAL - S.MIN_INTERVAL + 1));
        }

        // 2. Update each spike's phase & check collision
        const pBox = player.getHitbox();
        for (let i = this.spikes.length - 1; i >= 0; i--) {
            const sp = this.spikes[i];
            sp.timer--;

            if (sp.phase === 'WARNING') {
                if (sp.timer <= 0) {
                    sp.phase = 'ACTIVE';
                    sp.timer = sp.activeDuration;
                    sp.emergeTick = 0;
                }
            } else if (sp.phase === 'ACTIVE') {
                sp.emergeTick = (sp.emergeTick || 0) + 1;
                if (sp.timer <= 0) {
                    sp.phase = 'RETRACTING';
                    sp.timer = S.RETRACT_FRAMES;
                    continue;
                }

                // Active hitbox strictly above baseY on walkable platform
                if (sp.emergeTick >= 3 && player.health > 0) {
                    const spBox = {
                        l: sp.x + 5,
                        r: sp.x + sp.w - 5,
                        t: sp.baseY - sp.h + 4,
                        b: sp.baseY,
                    };
                    if (pBox.r > spBox.l && pBox.l < spBox.r && pBox.b > spBox.t && pBox.t < spBox.b) {
                        if (player.starPowerTimer > 0) {
                            // Star power protects player from spike damage
                            if (sp.emergeTick % 12 === 0) {
                                this.spawnSparkles(sp.x + sp.w / 2, sp.baseY - sp.h / 2, '#ffeb3b', 4);
                            }
                        } else if (player.takeDamage(1, audioMgr)) {
                            this.didHurtPlayer = true;
                            this.spawnSparkles(player.x + player.width / 2, player.y + player.height / 2, '#ff1744', 14);
                        }
                    }
                }
            } else if (sp.phase === 'RETRACTING') {
                if (sp.timer <= 0) {
                    this.spikes.splice(i, 1);
                }
            }
        }
    }

    _trySpawnRandomSpike(cameraX) {
        const S = CONFIG.SPIKE;
        const viewLeft  = Math.max(220, cameraX - 40);
        const viewRight = Math.min(this.goalX - 95, cameraX + CONFIG.GAME_WIDTH + 60);

        // Filter to walkable platforms intersecting visible/nearby play window
        const candidates = this.platforms.filter(plat =>
            plat.w >= S.WIDTH + 16 &&
            plat.x + plat.w >= viewLeft + S.WIDTH + 12 &&
            plat.x <= viewRight - S.WIDTH - 12
        );

        if (candidates.length === 0) return false;

        // Try up to 10 random placements on walkable surfaces
        for (let attempt = 0; attempt < 10; attempt++) {
            const plat = candidates[Math.floor(Math.random() * candidates.length)];
            const minX = Math.max(plat.x + 8, viewLeft);
            const maxX = Math.min(plat.x + plat.w - S.WIDTH - 8, viewRight - S.WIDTH);
            if (maxX <= minX) continue;

            const sx = Math.floor(minX + Math.random() * (maxX - minX));

            // Do not spawn on top of chests
            const nearChest = this.chests.some(c =>
                sx + S.WIDTH > c.x - 28 && sx < c.x + c.w + 28 && Math.abs(plat.y - c.baseY) < 40
            );
            if (nearChest) continue;

            // Keep reasonable horizontal spacing from existing spikes on nearby elevation
            const tooClose = this.spikes.some(other =>
                Math.abs(other.x - sx) < S.MIN_SPACING_X && Math.abs(other.baseY - plat.y) < 36
            );
            if (tooClose) continue;

            const activeDuration = S.ACTIVE_MIN_FRAMES +
                Math.floor(Math.random() * (S.ACTIVE_MAX_FRAMES - S.ACTIVE_MIN_FRAMES + 1));

            this.spikes.push({
                x: sx,
                baseY: plat.y, // Flush on walkable platform surface!
                w: S.WIDTH,
                h: S.HEIGHT,
                phase: 'WARNING',
                timer: S.WARNING_FRAMES,
                activeDuration,
                emergeTick: 0,
            });
            return true;
        }
        return false;
    }

    draw(ctx, cameraX, fruitImgs, isNight, chestImgs = null, treasureImgs = null, playerCoins = 0) {
        const time = performance.now() * 0.003;

        // ── 1. Draw Platforms ──
        for (const plat of this.platforms) {
            // Cull offscreen
            if (plat.x + plat.w < cameraX - 50 || plat.x > cameraX + CONFIG.GAME_WIDTH + 50) continue;

            const rx = plat.x - cameraX;
            const ry = plat.y;

            if (plat.type === 'ground') {
                // Lush Grass Surface
                ctx.fillStyle = isNight ? '#1e3a1e' : '#4caf50';
                ctx.fillRect(rx, ry, plat.w, 14);

                // Grass tufts / blade trim
                ctx.fillStyle = isNight ? '#2e5a2e' : '#81c784';
                for (let gx = 0; gx < plat.w; gx += 16) {
                    ctx.fillRect(rx + gx, ry - 3, 6, 3);
                }

                // Dirt sublayer
                ctx.fillStyle = isNight ? '#3e2723' : '#6d4c41';
                ctx.fillRect(rx, ry + 14, plat.w, plat.h - 14);

                // Dirt speckles
                ctx.fillStyle = isNight ? '#2e1c18' : '#543d37';
                for (let gx = 8; gx < plat.w; gx += 28) {
                    ctx.fillRect(rx + gx, ry + 22, 6, 5);
                    ctx.fillRect(rx + gx + 12, ry + 36, 8, 4);
                }

                // Top highlight line
                ctx.fillStyle = isNight ? '#43a047' : '#a5d6a7';
                ctx.fillRect(rx, ry, plat.w, 2);
            } else if (plat.type === 'stone') {
                // Stone platform
                ctx.fillStyle = isNight ? '#37474f' : '#607d8b';
                ctx.fillRect(rx, ry, plat.w, plat.h);

                // Brick segments
                ctx.strokeStyle = isNight ? '#263238' : '#455a64';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(rx, ry, plat.w, plat.h);

                // Top stone highlight
                ctx.fillStyle = isNight ? '#546e7a' : '#90a4ae';
                ctx.fillRect(rx + 1, ry + 1, plat.w - 2, 3);
            } else if (plat.type === 'wood') {
                // Wooden plank platform
                ctx.fillStyle = isNight ? '#4e342e' : '#8d6e63';
                ctx.fillRect(rx, ry, plat.w, plat.h);

                // Wood grain & border
                ctx.fillStyle = isNight ? '#3e2723' : '#6d4c41';
                ctx.fillRect(rx, ry + plat.h - 3, plat.w, 3);
                for (let wx = 20; wx < plat.w; wx += 24) {
                    ctx.fillRect(rx + wx, ry, 2, plat.h);
                }

                // Golden nails / highlight
                ctx.fillStyle = '#ffb74d';
                ctx.fillRect(rx + 4, ry + 2, 3, 2);
                ctx.fillRect(rx + plat.w - 7, ry + 2, 3, 2);
            } else if (plat.type === 'cloud') {
                // Sky cloud platform
                ctx.fillStyle = isNight ? 'rgba(144, 202, 249, 0.85)' : 'rgba(255, 255, 255, 0.9)';
                ctx.beginPath();
                ctx.roundRect(rx, ry, plat.w, plat.h, 8);
                ctx.fill();
                ctx.fillStyle = '#64b5f6';
                ctx.fillRect(rx + 6, ry + plat.h - 3, plat.w - 12, 3);
            }
        }

        // ── 2. Draw Decorations ──
        for (const dec of this.decorations) {
            if (dec.x < cameraX - 50 || dec.x > cameraX + CONFIG.GAME_WIDTH + 50) continue;
            const dx = dec.x - cameraX;
            const dy = dec.y;

            if (dec.type === 'sign_start') {
                // Start Wooden Sign
                ctx.fillStyle = '#5d4037';
                ctx.fillRect(dx + 10, dy + 14, 6, 20); // post
                ctx.fillStyle = '#8d6e63';
                ctx.fillRect(dx - 2, dy, 32, 16); // board
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 9px monospace';
                ctx.fillText(dec.label || 'START', dx + 2, dy + 11);
            } else if (dec.type === 'bush') {
                ctx.fillStyle = isNight ? '#1b5e20' : '#388e3c';
                ctx.beginPath();
                ctx.arc(dx + 10, dy + 14, 10, 0, Math.PI * 2);
                ctx.arc(dx + 20, dy + 12, 12, 0, Math.PI * 2);
                ctx.arc(dx + 30, dy + 15, 9, 0, Math.PI * 2);
                ctx.fill();
            } else if (dec.type === 'flower') {
                // Cute pixel flowers
                ctx.fillStyle = '#81c784';
                ctx.fillRect(dx + 4, dy + 6, 2, 10);
                ctx.fillStyle = '#ff4081';
                ctx.fillRect(dx + 2, dy + 2, 6, 6);
                ctx.fillStyle = '#ffeb3b';
                ctx.fillRect(dx + 4, dy + 4, 2, 2);
            }
        }

        // ── 3. Draw Coins ──
        for (const coin of this.coins) {
            if (coin.collected) continue;
            if (coin.x < cameraX - 40 || coin.x > cameraX + CONFIG.GAME_WIDTH + 40) continue;

            const cx = coin.x - cameraX;
            const cy = coin.y + Math.sin(time * 1.5 + coin.x * 0.1) * 3;

            // Rotating 3D Coin Effect via horizontal scaling
            const spinScale = Math.abs(Math.cos(time * 2.5 + coin.x));
            const coinW     = Math.max(3, 14 * spinScale);

            ctx.save();
            ctx.translate(cx, cy);

            // Outer gold ring
            ctx.fillStyle = '#f57f17';
            ctx.beginPath();
            ctx.ellipse(0, 0, coinW, 10, 0, 0, Math.PI * 2);
            ctx.fill();

            // Inner gold body
            ctx.fillStyle = '#fbc02d';
            ctx.beginPath();
            ctx.ellipse(0, 0, coinW * 0.8, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            // Center gleam
            if (spinScale > 0.4) {
                ctx.fillStyle = '#fff9c4';
                ctx.fillRect(-coinW * 0.3, -3, coinW * 0.6, 6);
            }
            ctx.restore();
        }

        // ── 4. Draw Hearts ──
        for (const h of this.hearts) {
            if (h.collected) continue;
            if (h.x < cameraX - 40 || h.x > cameraX + CONFIG.GAME_WIDTH + 40) continue;

            const hx = h.x - cameraX;
            const hy = h.y + Math.sin(time * 2 + h.x) * 4;
            const pulse = 1.0 + Math.sin(time * 4) * 0.12;

            ctx.save();
            ctx.translate(hx, hy);
            ctx.scale(pulse, pulse);

            // Heart Shape
            ctx.fillStyle = '#e91e63';
            ctx.beginPath();
            ctx.moveTo(0, 4);
            ctx.bezierCurveTo(-6, -6, -14, -2, -14, 4);
            ctx.bezierCurveTo(-14, 11, -4, 16, 0, 20);
            ctx.bezierCurveTo(4, 16, 14, 11, 14, 4);
            ctx.bezierCurveTo(14, -2, 6, -6, 0, 4);
            ctx.fill();

            // Highlight shine
            ctx.fillStyle = '#ff80ab';
            ctx.beginPath();
            ctx.arc(-5, 3, 2.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }

        // ── 5. Draw Special Fruits (Star Power) ──
        for (const fruit of this.fruits) {
            if (fruit.collected) continue;
            if (fruit.x < cameraX - 40 || fruit.x > cameraX + CONFIG.GAME_WIDTH + 40) continue;

            const fx = fruit.x - cameraX;
            const fy = fruit.y + Math.sin(time * 2.5) * 4;

            // Glowing aura
            ctx.save();
            ctx.shadowColor = '#00e5ff';
            ctx.shadowBlur  = 12;

            const fImg = fruitImgs && fruitImgs[fruit.imgIdx || 1];
            if (fImg && fImg.complete && fImg.naturalWidth > 0) {
                ctx.drawImage(fImg, fx - 16, fy - 16, 32, 32);
            } else {
                // Fallback Golden Star Fruit
                ctx.fillStyle = '#ffeb3b';
                ctx.beginPath();
                ctx.arc(fx, fy, 12, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        // ── 6. Draw Treasure Chests & Spawned Treasures ──
        this._drawChests(ctx, cameraX, chestImgs, treasureImgs, playerCoins, time);

        // ── 7. Draw Random Spikes (Level 2) ──
        if (this.levelNumber === 2) {
            this._drawSpikes(ctx, cameraX, time);
        }

        // ── 8. Draw Goal Flag & Castle/Gate (x = goalX) ──
        const gx = this.goalX - cameraX;
        const gy = this.groundY;

        if (gx > -100 && gx < CONFIG.GAME_WIDTH + 150) {
            // Castle Gate / Podium
            ctx.fillStyle = '#37474f';
            ctx.fillRect(gx - 25, gy - 70, 70, 70);
            ctx.fillStyle = '#263238';
            ctx.fillRect(gx - 10, gy - 55, 40, 55); // Gate door

            // Golden Archway
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 3;
            ctx.strokeRect(gx - 25, gy - 70, 70, 70);

            // Tall Flagpole
            ctx.fillStyle = '#cfd8dc';
            ctx.fillRect(gx + 40, gy - 180, 5, 180);
            ctx.fillStyle = '#ffd700';
            ctx.beginPath();
            ctx.arc(gx + 42.5, gy - 180, 6, 0, Math.PI * 2);
            ctx.fill();

            // Waving Gold & Red Victory Flag
            const wave = Math.sin(time * 3) * 6;
            ctx.fillStyle = '#f44336';
            ctx.beginPath();
            ctx.moveTo(gx + 45, gy - 180);
            ctx.lineTo(gx + 85 + wave, gy - 165);
            ctx.lineTo(gx + 45, gy - 150);
            ctx.closePath();
            ctx.fill();

            // Star on flag
            ctx.fillStyle = '#ffd700';
            ctx.font = 'bold 12px monospace';
            ctx.fillText('★', gx + 52, gy - 162);
        }

        // ── 9. Draw Sparkle Particles ──
        for (const p of this.particles) {
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - cameraX, p.y, p.size, p.size);
        }
    }

    _drawChests(ctx, cameraX, chestImgs, treasureImgs, playerCoins, time) {
        for (const c of this.chests) {
            if (c.x + c.w < cameraX - 80 || c.x > cameraX + CONFIG.GAME_WIDTH + 80) continue;

            const sx = c.x - cameraX;
            const by = c.baseY;
            const unlocked = playerCoins >= CONFIG.CHEST.REQUIRED_COINS;

            ctx.save();

            // Choose closed vs open sprite
            const isOpenedSprite = (c.state === 'OPENED') || (c.state === 'OPENING' && c.animTimer <= Math.floor(CONFIG.CHEST.OPEN_ANIM_FRAMES / 2));
            const dh = isOpenedSprite ? CONFIG.CHEST.OPEN_HEIGHT : c.h;
            const dw = c.w;

            // Opening shake / bounce animation
            let shakeX = 0;
            let bounceY = 0;
            if (c.state === 'OPENING') {
                const progress = 1 - (c.animTimer / CONFIG.CHEST.OPEN_ANIM_FRAMES);
                if (progress < 0.5) {
                    shakeX = Math.sin(progress * 40) * 3;
                } else {
                    bounceY = -Math.sin((progress - 0.5) * Math.PI * 2) * 8;
                }
            } else if (c.state === 'ACQUIRED') {
                bounceY = Math.sin(time * 3.5) * 2.5;
            }

            // Golden aura when unlocked/acquired/opening
            if ((c.state === 'UNOPENED' && unlocked) || c.state === 'ACQUIRED' || c.state === 'OPENING') {
                ctx.shadowColor = '#ffd700';
                ctx.shadowBlur  = c.state === 'ACQUIRED' ? 16 : 10;
            }

            const styleSet = chestImgs && chestImgs[c.styleIdx];
            const sprite = isOpenedSprite ? styleSet?.open : styleSet?.closed;

            if (sprite && sprite.complete && sprite.naturalWidth > 0) {
                ctx.drawImage(sprite, sx + shakeX, by - dh + bounceY, dw, dh);
            } else {
                // Fallback pixel chest (never replaces real sprite once loaded)
                ctx.fillStyle = isOpenedSprite ? '#ffca28' : '#8d6e63';
                ctx.fillRect(sx + shakeX, by - dh + bounceY, dw, dh);
            }
            ctx.restore();

            // Status / Hint label above chest
            ctx.save();
            ctx.font = 'bold 10px "Microsoft JhengHei", monospace';
            ctx.textAlign = 'center';
            const labelX = sx + dw / 2;

            if (c.state === 'UNOPENED') {
                if (c.toastTimer > 0) {
                    const need = Math.max(0, CONFIG.CHEST.REQUIRED_COINS - playerCoins);
                    ctx.fillStyle = '#ff8a80';
                    ctx.fillText(`🔒 還差 ${need} 🪙`, labelX, by - dh - 8);
                } else if (unlocked) {
                    ctx.fillStyle = '#ffd700';
                    ctx.fillText('✨ 觸碰取得寶箱', labelX, by - dh - 8 + Math.sin(time * 4) * 2);
                } else {
                    ctx.fillStyle = 'rgba(255,255,255,0.85)';
                    ctx.fillText(`🔒 ${CONFIG.CHEST.REQUIRED_COINS} 🪙 解鎖`, labelX, by - dh - 8);
                }
            } else if (c.state === 'ACQUIRED') {
                ctx.fillStyle = '#69f0ae';
                ctx.fillText('📦 請按「打開」！', labelX, by - dh - 10 + Math.sin(time * 5) * 2);
            } else if (c.state === 'OPENED' && c.treasure) {
                // Draw obtained treasure floating near/above opened chest
                const floatProgress = Math.min(1, c.treasureFloat / 20);
                const hover = Math.sin(time * 2.5) * 3;
                const ty = by - dh - 14 - floatProgress * 18 + hover;
                const tSize = 30;

                ctx.save();
                ctx.shadowColor = '#ffd700';
                ctx.shadowBlur  = 12;
                const tImg = treasureImgs && treasureImgs[c.treasure.id];
                if (tImg && tImg.complete && tImg.naturalWidth > 0) {
                    ctx.drawImage(tImg, labelX - tSize / 2, ty - tSize / 2, tSize, tSize);
                } else {
                    ctx.fillStyle = '#ffd700';
                    ctx.beginPath();
                    ctx.arc(labelX, ty, 10, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();

                // Treasure name tag
                ctx.fillStyle = 'rgba(0,0,0,0.65)';
                const tagText = c.treasure.name;
                const tw = ctx.measureText(tagText).width + 10;
                ctx.fillRect(labelX - tw / 2, ty - tSize / 2 - 16, tw, 14);
                ctx.fillStyle = '#ffd54f';
                ctx.fillText(tagText, labelX, ty - tSize / 2 - 5);
            }
            ctx.restore();
        }
    }

    _drawSpikes(ctx, cameraX, time) {
        const S = CONFIG.SPIKE;
        for (const sp of this.spikes) {
            if (sp.x + sp.w < cameraX - 40 || sp.x > cameraX + CONFIG.GAME_WIDTH + 40) continue;

            const sx = sp.x - cameraX;
            const by = sp.baseY;

            ctx.save();
            if (sp.phase === 'WARNING') {
                // Pulsing danger strip resting flat on platform surface
                const blink = Math.floor(sp.timer / 4) % 2 === 0;
                ctx.fillStyle = blink ? 'rgba(255, 23, 68, 0.85)' : 'rgba(255, 145, 0, 0.75)';
                ctx.fillRect(sx, by - 4, sp.w, 4);

                ctx.font = 'bold 12px monospace';
                ctx.textAlign = 'center';
                ctx.fillStyle = blink ? '#ff1744' : '#ffea00';
                ctx.fillText('⚠', sx + sp.w / 2, by - 9);
            } else {
                // Compute emerge/retract ratio so spikes rise cleanly from walkable surface
                let ratio = 1.0;
                if (sp.phase === 'ACTIVE' && sp.emergeTick < 6) {
                    ratio = sp.emergeTick / 6;
                } else if (sp.phase === 'RETRACTING') {
                    ratio = Math.max(0, sp.timer / S.RETRACT_FRAMES);
                }

                const curH = Math.max(2, sp.h * ratio);

                // Dark metallic baseplate flush on platform top (by)
                ctx.fillStyle = '#37474f';
                ctx.fillRect(sx, by - 3, sp.w, 3);

                // Draw 3 crisp pixel-style triangular steel spikes
                const toothCount = 3;
                const toothW = sp.w / toothCount;
                for (let i = 0; i < toothCount; i++) {
                    const tx = sx + i * toothW;
                    const tipX = tx + toothW / 2;
                    const tipY = by - curH;

                    // Outer dark steel silhouette
                    ctx.fillStyle = '#263238';
                    ctx.beginPath();
                    ctx.moveTo(tx, by - 2);
                    ctx.lineTo(tipX, tipY);
                    ctx.lineTo(tx + toothW, by - 2);
                    ctx.closePath();
                    ctx.fill();

                    // Left sunlit metallic bevel
                    ctx.fillStyle = '#b0bec5';
                    ctx.beginPath();
                    ctx.moveTo(tx + 2, by - 2);
                    ctx.lineTo(tipX, tipY + 2);
                    ctx.lineTo(tipX, by - 2);
                    ctx.closePath();
                    ctx.fill();

                    // Crimson danger tip highlight
                    ctx.fillStyle = '#ff5252';
                    ctx.beginPath();
                    ctx.moveTo(tipX - 2, tipY + 5);
                    ctx.lineTo(tipX, tipY);
                    ctx.lineTo(tipX + 2, tipY + 5);
                    ctx.closePath();
                    ctx.fill();
                }
            }
            ctx.restore();
        }
    }
}
