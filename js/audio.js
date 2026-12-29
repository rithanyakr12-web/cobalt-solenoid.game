export class SoundEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.musicInterval = null;
        this.musicStep = 0;
    }

    ensureContext() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }

    playTone(freq, duration = 0.12, type = "sine", volume = 0.12, slideTo = null) {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) {
            osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
        }

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
    }

    playJump() {
        this.playTone(260, 0.14, "triangle", 0.1, 520);
    }

    playCoin() {
        this.playTone(660, 0.08, "sine", 0.12, 990);
    }

    playPulse(isOnBeat) {
        if (isOnBeat) {
            this.playTone(440, 0.12, "sine", 0.14, 880);
        } else {
            this.playTone(180, 0.15, "sawtooth", 0.08, 110);
        }
    }

    playEmp() {
        this.playTone(320, 0.35, "sawtooth", 0.12, 70);
    }

    playHit() {
        this.playTone(150, 0.22, "square", 0.12, 60);
    }

    playWin() {
        this.playTone(523, 0.12, "triangle", 0.12, 659);
        setTimeout(() => this.playTone(659, 0.16, "triangle", 0.12, 784), 110);
    }

    startMusic() {
        if (this.musicInterval) return;
        const notes = [110, 130.8, 146.8, 164.8, 146.8, 130.8];
        this.musicInterval = setInterval(() => {
            if (this.muted || !this.ctx || this.ctx.state !== "running") return;
            const note = notes[this.musicStep % notes.length];
            this.playTone(note, 0.22, "sine", 0.035);
            this.musicStep += 1;
        }, 380);
    }
}
