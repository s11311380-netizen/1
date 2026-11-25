import CONFIG from './config.js';

export class Level {
    constructor() {
        this.width   = CONFIG.LEVEL.WIDTH;
        this.height  = CONFIG.LEVEL.HEIGHT;
        this.groundY = CONFIG.LEVEL.GROUND_Y;
        this.goalX   = CONFIG.LEVEL.GOAL_X;

        this.platforms = [];
        this.coins     = [];
        this.hearts    = [];
        this.fruits    = [];
        this.particles = [];
        this.decorations = [];

        this.init();
    }

    init() {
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
            { x: 40,   y: this.groundY - 32, type: 'sign_start' },
            { x: 250,  y: this.groundY - 24, type: 'bush' },
            { x: 450,  y: this.groundY - 36, type: 'flower' },
            { x: 880,  y: this.groundY - 28, type: 'bush' },
            { x: 1250, y: this.groundY - 24, type: 'flower' },
            { x: 1700, y: this.groundY - 30, type: 'bush' },
            { x: 2400, y: this.groundY - 26, type: 'flower' },
            { x: 2820, y: this.groundY - 30, type: 'bush' },
        ];
    }

    reset() {
        this.coins.forEach(c => c.collected = false);
        this.hearts.forEach(h => h.collected = false);
        this.fruits.forEach(f => f.collected = false);
        this.particles = [];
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

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            p.life--;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
    }

    draw(ctx, cameraX, fruitImgs, isNight) {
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
                ctx.fillRect(dx, dy, 26, 16); // board
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 9px monospace';
                ctx.fillText('START', dx + 2, dy + 11);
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

        // ── 6. Draw Goal Flag & Castle/Gate (x = goalX) ──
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

        // ── 7. Draw Sparkle Particles ──
        for (const p of this.particles) {
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - cameraX, p.y, p.size, p.size);
        }
    }
}
