import CONFIG from './config.js';

export class Enemy {
    constructor(def) {
        this.type       = def.type || 'patrol'; // 'patrol' | 'flying' | 'spikes'
        this.x          = def.x;
        this.y          = def.y;
        this.baseY      = def.y;
        this.width      = def.width  || 36;
        this.height     = def.height || 36;

        this.minX       = def.minX ?? (def.x - 120);
        this.maxX       = def.maxX ?? (def.x + 120);
        this.speed      = def.speed || 1.3;
        this.dir        = def.dir || 1; // 1: right, -1: left

        this.flyingAmp  = def.flyingAmp || 18;
        this.flyingFreq = def.flyingFreq || 2.5;
        this.timeOffset = Math.random() * 10;

        this.imgKey     = def.imgKey || 'tree1';
        this.isDead     = false;
        this.deathTimer = 0;
        this.frameTimer = 0;
    }

    update() {
        if (this.isDead) {
            this.deathTimer++;
            return;
        }

        const time = (performance.now() * 0.001) + this.timeOffset;

        if (this.type === 'patrol') {
            // Patrol horizontally between minX and maxX
            this.x += this.speed * this.dir;
            if (this.x <= this.minX) {
                this.x = this.minX;
                this.dir = 1;
            } else if (this.x >= this.maxX) {
                this.x = this.maxX;
                this.dir = -1;
            }
        } else if (this.type === 'flying') {
            // Patrol horizontally + sine wave vertical hovering
            this.x += this.speed * this.dir;
            if (this.x <= this.minX) {
                this.x = this.minX;
                this.dir = 1;
            } else if (this.x >= this.maxX) {
                this.x = this.maxX;
                this.dir = -1;
            }
            this.y = this.baseY + Math.sin(time * this.flyingFreq) * this.flyingAmp;
        }
    }

    getHitbox() {
        return {
            l: this.x + 4,
            r: this.x + this.width - 4,
            t: this.y + 4,
            b: this.y + this.height - 2,
        };
    }

    draw(ctx, cameraX, enemyImgs, explosionImg) {
        if (this.x + this.width < cameraX - 40 || this.x > cameraX + CONFIG.GAME_WIDTH + 40) return;

        const sx = this.x - cameraX;
        const sy = this.y;

        // Dying squash / explosion animation
        if (this.isDead) {
            if (explosionImg && explosionImg.complete && explosionImg.naturalWidth > 0 && this.deathTimer < 16) {
                const frame = Math.floor(this.deathTimer / 2); // 8 frames total
                ctx.drawImage(
                    explosionImg,
                    frame * 64, 0, 64, 64,
                    sx - 12, sy - 12, this.width + 24, this.height + 24
                );
            }
            return;
        }

        ctx.save();

        // Shadow on ground below enemy
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
        ctx.beginPath();
        const groundY = (this.type === 'flying') ? (CONFIG.LEVEL.GROUND_Y - 2) : (sy + this.height - 2);
        ctx.ellipse(sx + this.width / 2, groundY, this.width * 0.4, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        const img = enemyImgs && enemyImgs[this.imgKey];
        if (img && img.complete && img.naturalWidth > 0) {
            ctx.translate(sx + this.width / 2, sy + this.height / 2);
            if (this.dir > 0) {
                ctx.scale(-1, 1); // Flip depending on art orientation
            }
            ctx.drawImage(img, -this.width / 2, -this.height / 2, this.width, this.height);
        } else {
            // Fallback pixel monster
            ctx.fillStyle = (this.type === 'flying') ? '#9c27b0' : '#d32f2f';
            ctx.fillRect(sx, sy, this.width, this.height);
        }

        ctx.restore();
    }
}

export class EnemyManager {
    constructor() {
        this.enemies = [];
        this.init(1);
    }

    init(levelNumber = 1) {
        if (levelNumber !== 1) {
            // Level 2 removes all Level 1 trees, flying enemies, and fixed obstacles
            this.enemies = [];
            return;
        }
        this.enemies = [
            // ── Section 1 (x: 0 ~ 620) ──
            new Enemy({
                type: 'patrol', x: 280, y: CONFIG.LEVEL.GROUND_Y - 40, width: 36, height: 40,
                minX: 200, maxX: 420, speed: 1.2, dir: 1, imgKey: 'tree1'
            }),

            // ── Section 2 (x: 720 ~ 1350) ──
            new Enemy({
                type: 'patrol', x: 860, y: CONFIG.LEVEL.GROUND_Y - 40, width: 36, height: 40,
                minX: 740, maxX: 920, speed: 1.4, dir: -1, imgKey: 'tree2'
            }),
            new Enemy({
                type: 'patrol', x: 970, y: 160 - 36, width: 34, height: 36,
                minX: 935, maxX: 1020, speed: 1.1, dir: 1, imgKey: 'tree3' // On stone platform
            }),
            new Enemy({
                type: 'flying', x: 1220, y: 110, width: 32, height: 30,
                minX: 1160, maxX: 1300, speed: 1.5, flyingAmp: 16, flyingFreq: 3.0, imgKey: 'flying1'
            }),

            // ── Section 3 (x: 1440 ~ 2150) ──
            new Enemy({
                type: 'patrol', x: 1540, y: CONFIG.LEVEL.GROUND_Y - 42, width: 38, height: 42,
                minX: 1450, maxX: 1680, speed: 1.6, dir: 1, imgKey: 'tree4'
            }),
            new Enemy({
                type: 'flying', x: 1720, y: 95, width: 36, height: 32,
                minX: 1640, maxX: 1820, speed: 1.8, flyingAmp: 22, flyingFreq: 3.2, imgKey: 'flying2'
            }),
            new Enemy({
                type: 'patrol', x: 1980, y: CONFIG.LEVEL.GROUND_Y - 42, width: 38, height: 42,
                minX: 1920, maxX: 2110, speed: 1.5, dir: -1, imgKey: 'tree5'
            }),

            // ── Section 4 (x: 2260 ~ 3050) Gauntlet ──
            new Enemy({
                type: 'flying', x: 2320, y: 120, width: 36, height: 34,
                minX: 2260, maxX: 2420, speed: 2.0, flyingAmp: 24, flyingFreq: 3.5, imgKey: 'flying3'
            }),
            new Enemy({
                type: 'patrol', x: 2520, y: CONFIG.LEVEL.GROUND_Y - 44, width: 40, height: 44,
                minX: 2460, maxX: 2680, speed: 1.8, dir: 1, imgKey: 'tree6'
            }),
            new Enemy({
                type: 'patrol', x: 2650, y: 120 - 36, width: 34, height: 36,
                minX: 2615, maxX: 2715, speed: 1.3, dir: 1, imgKey: 'tree1'
            }),
            new Enemy({
                type: 'flying', x: 2820, y: 105, width: 36, height: 34,
                minX: 2760, maxX: 2950, speed: 2.1, flyingAmp: 25, flyingFreq: 3.5, imgKey: 'flying2'
            }),
            new Enemy({
                type: 'patrol', x: 2940, y: CONFIG.LEVEL.GROUND_Y - 44, width: 40, height: 44,
                minX: 2880, maxX: 3040, speed: 1.7, dir: -1, imgKey: 'tree7'
            }),

            // ── Section 5 (x: 3120 ~ 3600) Final stretch ──
            new Enemy({
                type: 'patrol', x: 3260, y: CONFIG.LEVEL.GROUND_Y - 46, width: 42, height: 46,
                minX: 3160, maxX: 3380, speed: 1.8, dir: 1, imgKey: 'tree8'
            }),
        ];
    }

    reset(levelNumber = 1) {
        this.init(levelNumber);
    }

    update() {
        for (const e of this.enemies) {
            e.update();
        }
    }

    checkCollisions(player, level, audioMgr) {
        if (player.health <= 0) return;

        const pBox = player.getHitbox();

        for (const e of this.enemies) {
            if (e.isDead) continue;

            const eBox = e.getHitbox();

            // AABB Overlap check
            if (pBox.r > eBox.l && pBox.l < eBox.r && pBox.b > eBox.t && pBox.t < eBox.b) {
                // If player has Star Power active -> Instantly defeat enemy!
                if (player.starPowerTimer > 0) {
                    e.isDead = true;
                    player.score += CONFIG.SCORE.ENEMY_STOMP;
                    level.spawnSparkles(e.x + e.width / 2, e.y + e.height / 2, '#ffeb3b', 12);
                    if (audioMgr) audioMgr.playStomp();
                    continue;
                }

                // Check Stomp: Player is falling downwards and player bottom is above enemy mid-point
                const isFallingOnTop = (player.vy > 0) && (pBox.b <= eBox.t + 18);

                if (isFallingOnTop) {
                    // STOMP SUCCESS!
                    e.isDead = true;
                    player.bounceOnEnemy();
                    player.score += CONFIG.SCORE.ENEMY_STOMP;
                    level.spawnSparkles(e.x + e.width / 2, e.y + e.height / 2, '#4fc3f7', 10);
                    if (audioMgr) audioMgr.playStomp();
                } else {
                    // Player takes damage
                    player.takeDamage(1, audioMgr);
                }
            }
        }
    }

    draw(ctx, cameraX, enemyImgs, explosionImg) {
        for (const e of this.enemies) {
            e.draw(ctx, cameraX, enemyImgs, explosionImg);
        }
    }
}
