import CONFIG from './config.js';

export class Player {
    constructor() {
        this.width   = CONFIG.PLAYER.WIDTH;
        this.height  = CONFIG.PLAYER.HEIGHT;

        this.x = 80;
        this.y = CONFIG.LEVEL.GROUND_Y - this.height;

        this.vx = 0;
        this.vy = 0;

        this.isOnGround      = true;
        this.isJumping       = false;
        this.facingRight     = true;
        this.health          = CONFIG.PLAYER.MAX_HEALTH;
        this.maxHealth       = CONFIG.PLAYER.MAX_HEALTH;
        this.coins           = 0;
        this.score           = 0;

        this.invincibleTimer = 0;
        this.starPowerTimer  = 0;
        this.hurtFlashTimer  = 0;
        this.hurtPopupTimer  = 0;

        this.coyoteCounter   = 0;
        this.jumpBuffer      = 0;

        this.frameTimer      = 0;
        this.currentFrame    = 0;

        // Active character (default dino1)
        this.activeChar = CONFIG.CHARACTERS[0];
        this.charImg    = null;

        this.lastSafeX  = 80;
        this.lastSafeY  = CONFIG.LEVEL.GROUND_Y - this.height;
    }

    setCharacter(charDef, img) {
        this.activeChar = charDef;
        this.charImg    = img;
    }

    reset(preserveProgress = false) {
        this.x               = 80;
        this.y               = CONFIG.LEVEL.GROUND_Y - this.height;
        this.vx              = 0;
        this.vy              = 0;
        this.isOnGround      = true;
        this.isJumping       = false;
        this.facingRight     = true;
        this.health          = CONFIG.PLAYER.MAX_HEALTH;
        if (!preserveProgress) {
            this.coins       = 0;
            this.score       = 0;
        }
        this.invincibleTimer = 0;
        this.starPowerTimer  = 0;
        this.hurtFlashTimer  = 0;
        this.hurtPopupTimer  = 0;
        this.coyoteCounter   = 0;
        this.jumpBuffer      = 0;
        this.frameTimer      = 0;
        this.currentFrame    = 0;
        this.lastSafeX       = 80;
        this.lastSafeY       = CONFIG.LEVEL.GROUND_Y - this.height;
    }

    requestJump() {
        this.jumpBuffer = CONFIG.PHYSICS.JUMP_BUFFER;
    }

    cutJump() {
        if (this.vy < -3.5) {
            this.vy *= 0.45; // variable jump height
        }
    }

    update(input, level, audioMgr) {
        const phys = CONFIG.PHYSICS;

        // ── Timers ──
        if (this.invincibleTimer > 0) this.invincibleTimer--;
        if (this.starPowerTimer > 0)  this.starPowerTimer--;
        if (this.hurtFlashTimer > 0)  this.hurtFlashTimer--;
        if (this.hurtPopupTimer > 0)  this.hurtPopupTimer--;
        if (this.jumpBuffer > 0)       this.jumpBuffer--;

        // Coyote Time
        if (this.isOnGround) {
            this.coyoteCounter = phys.COYOTE_FRAMES;
        } else if (this.coyoteCounter > 0) {
            this.coyoteCounter--;
        }

        // ── Horizontal Input & Acceleration ──
        let moveDir = 0;
        if (input.left)  moveDir -= 1;
        if (input.right) moveDir += 1;

        const maxSpd = (this.starPowerTimer > 0) ? (phys.MOVE_SPEED * 1.35) : phys.MOVE_SPEED;

        if (moveDir !== 0) {
            this.vx += moveDir * phys.ACCEL;
            if (Math.abs(this.vx) > maxSpd) {
                this.vx = Math.sign(this.vx) * maxSpd;
            }
            this.facingRight = (moveDir > 0);
        } else {
            this.vx *= phys.FRICTION;
            if (Math.abs(this.vx) < 0.15) this.vx = 0;
        }

        // ── Jump Trigger ──
        if (this.jumpBuffer > 0 && (this.isOnGround || this.coyoteCounter > 0)) {
            this.vy = phys.JUMP_FORCE;
            this.isOnGround    = false;
            this.isJumping     = true;
            this.coyoteCounter = 0;
            this.jumpBuffer    = 0;
            if (audioMgr) audioMgr.playJump();
        }

        // ── Apply Gravity ──
        this.vy += phys.GRAVITY;
        if (this.vy > phys.MAX_FALL) this.vy = phys.MAX_FALL;

        // ── Horizontal Movement & Bounds ──
        this.x += this.vx;
        if (this.x < 0) {
            this.x = 0;
            this.vx = 0;
        }
        if (this.x > level.width - this.width) {
            this.x = level.width - this.width;
            this.vx = 0;
        }

        // ── Vertical Movement & Platform Collisions ──
        const prevY = this.y;
        this.y += this.vy;
        this.isOnGround = false;

        const pBox = this.getHitbox();

        for (const plat of level.platforms) {
            // Check horizontal overlap
            if (pBox.r > plat.x && pBox.l < plat.x + plat.w) {
                // Landing on platform from above
                const prevBottom = prevY + this.height - CONFIG.PLAYER.HITBOX_INSET_Y;
                const currBottom = this.y + this.height - CONFIG.PLAYER.HITBOX_INSET_Y;

                if (prevBottom <= plat.y + 12 && currBottom >= plat.y && this.vy >= 0) {
                    this.y = plat.y - this.height + CONFIG.PLAYER.HITBOX_INSET_Y;
                    this.vy = 0;
                    this.isOnGround = true;
                    this.isJumping  = false;

                    // Record safe position
                    if (plat.type === 'ground' || plat.w >= 80) {
                        this.lastSafeX = this.x;
                        this.lastSafeY = this.y;
                    }
                    break;
                }
            }
        }

        // ── Pit / Fall Death Handling ──
        if (this.y > CONFIG.LEVEL.HEIGHT + 40) {
            this.takeDamage(1, audioMgr);
            // Respawn at last safe point
            this.x  = this.lastSafeX;
            this.y  = this.lastSafeY;
            this.vx = 0;
            this.vy = 0;
        }

        // ── Animation Cycling ──
        this.frameTimer++;
        const numF = this.activeChar.numFrames || 6;
        if (this.isOnGround) {
            if (Math.abs(this.vx) > 0.4) {
                // Running
                const animSpeed = Math.max(3, Math.floor(10 - Math.abs(this.vx)));
                if (this.frameTimer >= animSpeed) {
                    this.frameTimer = 0;
                    this.currentFrame = (this.currentFrame + 1) % numF;
                }
            } else {
                // Idle
                if (this.frameTimer >= 18) {
                    this.frameTimer = 0;
                    this.currentFrame = 0;
                }
            }
        } else {
            // Airborne pose
            this.currentFrame = (this.vy < 0) ? Math.min(2, numF - 1) : Math.min(1, numF - 1);
        }
    }

    takeDamage(amount = 1, audioMgr = null) {
        if (this.invincibleTimer > 0 || this.starPowerTimer > 0) return false;

        this.health = Math.max(0, this.health - amount);
        this.invincibleTimer = CONFIG.PLAYER.INVINCIBLE_TIME;
        this.hurtFlashTimer  = 18;
        this.hurtPopupTimer  = 42;
        this.vy = -6.5; // hurt knockback pop
        if (audioMgr) audioMgr.playHurt();
        return true;
    }

    heal(amount = 1) {
        if (this.health < this.maxHealth) {
            this.health = Math.min(this.maxHealth, this.health + amount);
            return true;
        }
        return false;
    }

    activateStarPower(audioMgr = null) {
        this.starPowerTimer = CONFIG.PLAYER.STAR_TIME;
        if (audioMgr) audioMgr.playFruit();
    }

    bounceOnEnemy() {
        this.vy = CONFIG.PHYSICS.STOMP_BOUNCE;
        this.isOnGround = false;
        this.isJumping  = true;
    }

    getHitbox() {
        const inX = CONFIG.PLAYER.HITBOX_INSET_X;
        const inY = CONFIG.PLAYER.HITBOX_INSET_Y;
        return {
            l: this.x + inX,
            r: this.x + this.width - inX,
            t: this.y + inY,
            b: this.y + this.height - inY,
        };
    }

    draw(ctx, cameraX) {
        const sx = this.x - cameraX;
        const sy = this.y;

        // Invincibility flicker (only when not flashing red hurt)
        if (this.invincibleTimer > 0 && this.hurtFlashTimer <= 0 && Math.floor(performance.now() / 60) % 2 === 0) {
            this._drawHurtPopup(ctx, sx, sy);
            return;
        }

        ctx.save();

        // Star power rainbow glow aura + orbiting pixel stars (strictly tied to starPowerTimer > 0)
        if (this.starPowerTimer > 0) {
            const time = performance.now() * 0.01;
            const hue  = (time * 50) % 360;
            ctx.shadowColor = `hsl(${hue}, 100%, 60%)`;
            ctx.shadowBlur  = 16;
        }

        // Hurt red glow feedback
        if (this.hurtFlashTimer > 0) {
            ctx.shadowColor = '#ff1744';
            ctx.shadowBlur  = 14;
        }

        // Draw character shadow on ground / platform
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(sx + this.width / 2, sy + this.height - 2, this.width * 0.35, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        const img = this.charImg;
        if (img && img.complete && img.naturalWidth > 0) {
            const cfg = this.activeChar;
            const fw = cfg.frameW || (img.width / (cfg.numFrames || 6));
            const fh = cfg.frameH || img.height;
            const frame = this.currentFrame % (cfg.numFrames || 6);

            const scale = cfg.renderScale || 1.0;
            const dw = this.width * scale;
            const dh = this.height * scale;

            ctx.translate(sx + this.width / 2, sy + this.height / 2);
            if (!this.facingRight) {
                ctx.scale(-1, 1);
            }

            ctx.drawImage(
                img,
                frame * fw, 0, fw, fh,
                -dw / 2, -dh / 2 + (cfg.offsetY || 0), dw, dh
            );
        } else {
            // Fallback pixel dinosaur body
            ctx.fillStyle = this.activeChar.color || '#4caf50';
            ctx.fillRect(sx, sy, this.width, this.height);
        }

        ctx.restore();

        // Orbiting pixel stars synced exactly with starPowerTimer > 0
        if (this.starPowerTimer > 0) {
            ctx.save();
            const t = performance.now() * 0.008;
            const cx = sx + this.width / 2;
            const cy = sy + this.height / 2;
            for (let i = 0; i < 3; i++) {
                const ang = t + i * ((Math.PI * 2) / 3);
                const ox = cx + Math.cos(ang) * 26;
                const oy = cy + Math.sin(ang) * 20;
                ctx.fillStyle = i % 2 === 0 ? '#ffeb3b' : '#00e5ff';
                ctx.font = 'bold 12px monospace';
                ctx.textAlign = 'center';
                ctx.fillText('★', ox, oy + 4);
            }
            ctx.restore();
        }

        this._drawHurtPopup(ctx, sx, sy);
    }

    _drawHurtPopup(ctx, sx, sy) {
        if (this.hurtPopupTimer <= 0) return;
        ctx.save();
        const progress = 1 - (this.hurtPopupTimer / 42);
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.font = 'bold 13px "Microsoft JhengHei", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff1744';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        const py = sy - 6 - progress * 24;
        ctx.strokeText('-1 ❤️', sx + this.width / 2, py);
        ctx.fillText('-1 ❤️', sx + this.width / 2, py);
        ctx.restore();
    }
}
