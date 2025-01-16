class AudioManagerClass {
    constructor() {
        this.sounds = {
            start: new Audio('sounds/witch-cackle.mp3'),
            bat: new Audio('sounds/bats-flapping.mp3'),
            menu: new Audio('sounds/game-menu.mp3'),
            background: new Audio('sounds/background-sound.mp3'),
            pipe: new Audio('sounds/pipes.mp3'),
            potion: new Audio('sounds/potion.mp3'),
            poison: new Audio('sounds/poison.mp3'),
            win: new Audio('sounds/win.mp3'),
            lose: new Audio('sounds/lose.mp3'),
            pointLoss: new Audio('sounds/point-loss.mp3'),
            thunder: new Audio('sounds/thunder.mp3')
        };

        this.init();
    }

    init() {
        // Set volume levels
        this.sounds.start.volume = 0.3;
        this.sounds.bat.volume = 0.2;
        this.sounds.menu.volume = 0.3;
        this.sounds.background.volume = 0.2;
        this.sounds.pipe.volume = 0.3;
        this.sounds.potion.volume = 0.3;
        this.sounds.poison.volume = 0.3;
        this.sounds.win.volume = 0.4;
        this.sounds.lose.volume = 0.4;
        this.sounds.pointLoss.volume = 0.3;
        this.sounds.thunder.volume = 0.6;

        // Set looping sounds
        this.sounds.background.loop = true;
        this.sounds.thunder.loop = true;
    }

    play(soundName) {
        if (this.sounds[soundName]) {
            this.sounds[soundName].currentTime = 0;
            this.sounds[soundName].play();
        }
    }

    pause(soundName) {
        if (this.sounds[soundName]) {
            this.sounds[soundName].pause();
        }
    }

    stopAll() {
        Object.values(this.sounds).forEach(sound => {
            sound.pause();
            sound.currentTime = 0;
        });
    }
}

// Create and export a single instance
export const AudioManager = new AudioManagerClass();
