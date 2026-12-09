import CONFIG from './config.js';

export class AudioManager {
    constructor() {
        const bgmSrc      = CONFIG?.AUDIO?.BGM_SRC       || './assets/audio/bgm.mp3';
        const bgmNightSrc = CONFIG?.AUDIO?.BGM_NIGHT_SRC || './assets/audio/bgm_night.mp3';
        const bgmVol      = CONFIG?.AUDIO?.BGM_VOLUME    ?? 0.4;

        this.bgm = new Audio(bgmSrc);
        this.bgm.loop   = true;
        this.bgm.volume = bgmVol;

        this.bgmNight = new Audio(bgmNightSrc);
        this.bgmNight.loop   = true;
        this.bgmNight.volume = bgmVol;

        this.sfxJump      = new Audio(CONFIG?.AUDIO?.SFX_JUMP_SRC      || './assets/audio/sfx_jump.wav');
        this.sfxFruit     = new Audio(CONFIG?.AUDIO?.SFX_FRUIT_SRC     || './assets/audio/sfx_fruit.mp3');
        this.sfxExplosion = new Audio(CONFIG?.AUDIO?.SFX_EXPLOSION_SRC || './assets/audio/sfx_explosion.wav');

        this._audioCtx = null;

        this.isMusicMuted    = false;
        this.isSfxMuted      = false;
        this.hasStartedBgm   = false;
        this._userInteracted = false;
        this.isNightMode     = false;
    }

    _getAudioCtx() {
        if (!this._audioCtx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this._audioCtx = new AudioCtx();
        }
        if (this._audioCtx && this._audioCtx.state === 'suspended') {
            this._audioCtx.resume().catch(() => {});
        }
        return this._audioCtx;
    }

    onUserInteraction() {
        if (this._userInteracted) return;
        this._userInteracted = true;
        this._getAudioCtx();
    }

    startBgm() {
        if (this.isMusicMuted || !this._userInteracted) return;
        const currentBgm = this.isNightMode ? this.bgmNight : this.bgm;
        const otherBgm   = this.isNightMode ? this.bgm : this.bgmNight;
        otherBgm.pause();
        const p = currentBgm.play();
        if (p !== undefined) {
            p.then(() => { this.hasStartedBgm = true; }).catch(() => {});
        }
    }

    stopBgm() {
        this.bgm.pause();
        this.bgmNight.pause();
    }

    setNightMode(isNight) {
        if (this.isNightMode === isNight) return;
        this.isNightMode = isNight;
        if (this.hasStartedBgm && !this.isMusicMuted) {
            const toPlay = isNight ? this.bgmNight : this.bgm;
            const toStop = isNight ? this.bgm : this.bgmNight;
            toStop.pause();
            toStop.currentTime = 0;
            toPlay.currentTime = 0;
            toPlay.play().catch(() => {});
        }
    }

    toggleMusic() {
        this.isMusicMuted = !this.isMusicMuted;
        if (this.isMusicMuted) {
            this.bgm.pause();
            this.bgmNight.pause();
        } else if (this._userInteracted) {
            this.startBgm();
        }
        return !this.isMusicMuted;
    }

    toggleSfx() {
        this.isSfxMuted = !this.isSfxMuted;
        return !this.isSfxMuted;
    }

    playJump() {
        if (this.isSfxMuted) return;
        try {
            this.sfxJump.currentTime = 0;
            this.sfxJump.play().catch(() => {});
        } catch (e) {}
    }

    playCoin() {
        if (this.isSfxMuted) return;
        const ctx = this._getAudioCtx();
        if (!ctx) return;
        try {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(987.77, now); // B5
            osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.28);
        } catch (e) {}
    }

    playStomp() {
        if (this.isSfxMuted) return;
        const ctx = this._getAudioCtx();
        if (!ctx) return;
        try {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(280, now);
            osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.18);
        } catch (e) {}
    }

    playFruit() {
        if (this.isSfxMuted) return;
        try {
            this.sfxFruit.currentTime = 0;
            this.sfxFruit.play().catch(() => {});
        } catch (e) {}
    }

    playHurt() {
        if (this.isSfxMuted) return;
        const ctx = this._getAudioCtx();
        if (!ctx) return;
        try {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(160, now);
            osc.frequency.linearRampToValueAtTime(80, now + 0.22);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.25);
        } catch (e) {}
    }

    playVictory() {
        if (this.isSfxMuted) return;
        const ctx = this._getAudioCtx();
        if (!ctx) return;
        try {
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            notes.forEach((freq, idx) => {
                const now = ctx.currentTime + idx * 0.12;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.35);
            });
        } catch (e) {}
    }

    playChestAcquire() {
        if (this.isSfxMuted) return;
        const ctx = this._getAudioCtx();
        if (!ctx) return;
        try {
            const notes = [659.25, 880]; // E5 -> A5
            notes.forEach((freq, idx) => {
                const now = ctx.currentTime + idx * 0.07;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(0.18, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.22);
            });
        } catch (e) {}
    }

    playChestOpen() {
        if (this.isSfxMuted) return;
        const ctx = this._getAudioCtx();
        if (!ctx) return;
        try {
            const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // Rising major arpeggio
            notes.forEach((freq, idx) => {
                const now = ctx.currentTime + idx * 0.08;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.35);
            });
        } catch (e) {}
    }

    playGameOver() {
        if (this.isSfxMuted) return;
        const ctx = this._getAudioCtx();
        if (!ctx) return;
        try {
            const notes = [330, 293.66, 261.63, 196]; // E4, D4, C4, G3
            notes.forEach((freq, idx) => {
                const now = ctx.currentTime + idx * 0.18;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.3);
            });
        } catch (e) {}
    }
}
