const CONFIG = {
    GAME_WIDTH:  900,
    GAME_HEIGHT: 320,

    PHYSICS: {
        GRAVITY:       0.70,
        MAX_FALL:      14.0,
        MOVE_SPEED:    4.6,
        ACCEL:         0.55,
        FRICTION:      0.78,
        JUMP_FORCE:   -13.2,
        STOMP_BOUNCE: -10.0,
        COYOTE_FRAMES: 6,
        JUMP_BUFFER:   6,
    },

    PLAYER: {
        WIDTH:         48,
        HEIGHT:        48,
        HITBOX_INSET_X: 10,
        HITBOX_INSET_Y: 6,
        MAX_HEALTH:    3,
        INVINCIBLE_TIME: 90, // frames (~1.5s)
        STAR_TIME:     390,  // frames (~6.5s, reduced by 1.5s from 480)
    },

    LEVEL: {
        WIDTH:         3600,
        HEIGHT:        320,
        GROUND_Y:      265, // Floor top surface Y
        GOAL_X:        3420,
    },

    SPIKE: {
        WIDTH:             36,
        HEIGHT:            22,
        MIN_INTERVAL:      55,
        MAX_INTERVAL:      110,
        WARNING_FRAMES:    38, // ~0.63s warning telegraph before emerging
        ACTIVE_MIN_FRAMES: 150,
        ACTIVE_MAX_FRAMES: 230,
        RETRACT_FRAMES:    12,
        MAX_CONCURRENT:    5,
        MIN_SPACING_X:     105,
    },

    CHEST: {
        REQUIRED_COINS:   15,
        WIDTH:            46,
        HEIGHT:           38,
        OPEN_HEIGHT:      48,
        OPEN_ANIM_FRAMES: 24,
        STYLES:           6,
    },

    TREASURES: [
        { id: 'treasure_0',  name: '銀質古鑰匙',     imgSrc: './assets/images/treasure_0.png' },
        { id: 'treasure_1',  name: '翡翠黃金鑰匙',   imgSrc: './assets/images/treasure_1.png' },
        { id: 'treasure_2',  name: '藍寶石權杖鑰匙', imgSrc: './assets/images/treasure_2.png' },
        { id: 'treasure_3',  name: '紅寶石紋章鑰匙', imgSrc: './assets/images/treasure_3.png' },
        { id: 'treasure_4',  name: '棘刺黃金鑰匙',   imgSrc: './assets/images/treasure_4.png' },
        { id: 'treasure_5',  name: '森林藤蔓鑰匙',   imgSrc: './assets/images/treasure_5.png' },
        { id: 'treasure_6',  name: '樂韻金飾鑰匙',   imgSrc: './assets/images/treasure_6.png' },
        { id: 'treasure_7',  name: '碧玉戰鏟',       imgSrc: './assets/images/treasure_7.png' },
        { id: 'treasure_8',  name: '蒼藍寶石手環',   imgSrc: './assets/images/treasure_8.png' },
        { id: 'treasure_9',  name: '翡翠寶石項鍊',   imgSrc: './assets/images/treasure_9.png' },
        { id: 'treasure_10', name: '黃金寶石聖杯',   imgSrc: './assets/images/treasure_10.png' },
        { id: 'treasure_11', name: '白銀紅曜石聖杯', imgSrc: './assets/images/treasure_11.png' },
    ],

    // 5 Playable Dinosaur Characters
    CHARACTERS: [
        {
            id: 'dino1',
            name: '金橙疾速龍',
            description: '敏捷獵手・流暢跑動 🔥',
            imgSrc: './assets/images/dinosaur1.png',
            frameW: 94,
            frameH: 49,
            numFrames: 6,
            color: '#e67e22',
            renderScale: 1.0,
            offsetY: 0,
        },
        {
            id: 'dino2',
            name: '青翠迅猛龍',
            description: '叢林霸主・輕靈步伐 🌿',
            imgSrc: './assets/images/dinosaur2.png',
            frameW: 50,
            frameH: 42,
            numFrames: 6,
            color: '#27ae60',
            renderScale: 1.15,
            offsetY: 0,
        },
        {
            id: 'dino3',
            name: '翡翠厚頭龍',
            description: '重裝衝鋒・剛猛踩踏 🛡️',
            imgSrc: './assets/images/dinosaur3.png',
            frameW: 70,
            frameH: 60,
            numFrames: 6,
            color: '#2ecc71',
            renderScale: 0.95,
            offsetY: 0,
        },
        {
            id: 'dino4',
            name: '琥珀迅猛龍',
            description: '狂暴獵捕・矯健姿態 ⚡',
            imgSrc: './assets/images/dinosaur4.png',
            frameW: 85,
            frameH: 55,
            numFrames: 4,
            color: '#d35400',
            renderScale: 0.95,
            offsetY: 0,
        },
        {
            id: 'dino5',
            name: '銀羽似鳥龍',
            description: '靈巧飛馳・輕盈騰躍 💨',
            imgSrc: './assets/images/dinosaur5.png',
            frameW: 62,
            frameH: 61,
            numFrames: 4,
            color: '#95a5a6',
            renderScale: 0.95,
            offsetY: 0,
        },
    ],

    AUDIO: {
        BGM_SRC:            './assets/audio/bgm.mp3',
        BGM_NIGHT_SRC:      './assets/audio/bgm_night.mp3',
        SFX_JUMP_SRC:       './assets/audio/sfx_jump.wav',
        SFX_FRUIT_SRC:      './assets/audio/sfx_fruit.mp3',
        SFX_EXPLOSION_SRC:  './assets/audio/sfx_explosion.wav',
        SFX_METEOR_SRC:     './assets/audio/sfx_meteor.wav',
        BGM_VOLUME:         0.4,
    },

    SCORE: {
        COIN:        100,
        ENEMY_STOMP: 200,
        FRUIT:       300,
        CLEAR_BONUS: 2000,
        HIGH_SCORE_KEY: 'dinoPlatformerHighScore',
    }
};

export default CONFIG;
