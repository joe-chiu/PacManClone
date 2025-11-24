export class AudioController {
    private ctx: AudioContext;
    private wakaOscillator: OscillatorNode | null = null;
    private wakaGain: GainNode | null = null;
    private isWakaPlaying: boolean = false;

    constructor() {
        this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    public playWaka() {
        if (this.isWakaPlaying) return;
        this.isWakaPlaying = true;

        // Simple triangle wave for waka sound
        this.wakaOscillator = this.ctx.createOscillator();
        this.wakaOscillator.type = 'triangle';
        this.wakaOscillator.frequency.setValueAtTime(300, this.ctx.currentTime);
        this.wakaOscillator.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.2);

        this.wakaGain = this.ctx.createGain();
        this.wakaGain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        this.wakaGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.2);

        this.wakaOscillator.connect(this.wakaGain);
        this.wakaGain.connect(this.ctx.destination);

        this.wakaOscillator.start();
        this.wakaOscillator.stop(this.ctx.currentTime + 0.2);

        this.wakaOscillator.onended = () => {
            this.isWakaPlaying = false;
        };
    }

    public playEatGhost() {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.1);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    public playDeath() {
        const now = this.ctx.currentTime;
        // Rapid series of short notes descending in pitch
        // 5 pulses of 5 notes each? Or just a quick sweep?
        // Arcade is roughly: 12 quick pulses, descending

        const count = 12;
        // const duration = 0.1; // Total duration approx 1.5s

        for (let i = 0; i < count; i++) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';

            // Start high, go low. 
            // Frequencies roughly from 1000Hz down to 100Hz
            const startFreq = 1000 - (i * 80);
            const endFreq = startFreq - 100;

            const startTime = now + (i * 0.12);

            osc.frequency.setValueAtTime(startFreq, startTime);
            osc.frequency.linearRampToValueAtTime(endFreq, startTime + 0.1);

            gain.gain.setValueAtTime(0.2, startTime);
            gain.gain.linearRampToValueAtTime(0, startTime + 0.1);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(startTime);
            osc.stop(startTime + 0.1);
        }

        // Final "bloop"
        setTimeout(() => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(300, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.2);
        }, 1500);
    }

    public resume() {
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    public playGameStart() {
        const now = this.ctx.currentTime + 0.05; // Small buffer to ensure start
        const tempo = 0.11; // Slightly faster (approx 136 BPM)

        // Helper to play a note
        const playNote = (freq: number, startTime: number, duration: number) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'square'; // 8-bit style
            osc.frequency.setValueAtTime(freq, startTime);

            gain.gain.setValueAtTime(0.1, startTime);
            gain.gain.setValueAtTime(0, startTime + duration - 0.01);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(startTime);
            osc.stop(startTime + duration);
        };

        // Intro Jingle Notes
        // Bar 1
        playNote(493.88, now + 0 * tempo, tempo); // B4
        playNote(987.77, now + 1 * tempo, tempo); // B5
        playNote(739.99, now + 2 * tempo, tempo); // F#5
        playNote(622.25, now + 3 * tempo, tempo); // D#5
        playNote(987.77, now + 4 * tempo, tempo); // B5
        playNote(739.99, now + 5 * tempo, tempo / 2); // F#5
        playNote(622.25, now + 5.5 * tempo, tempo * 2.5); // D#5

        // Bar 2
        playNote(523.25, now + 8 * tempo, tempo); // C5
        playNote(1046.50, now + 9 * tempo, tempo); // C6
        playNote(783.99, now + 10 * tempo, tempo); // G5
        playNote(659.25, now + 11 * tempo, tempo); // E5
        playNote(1046.50, now + 12 * tempo, tempo); // C6
        playNote(783.99, now + 13 * tempo, tempo / 2); // G5
        playNote(659.25, now + 13.5 * tempo, tempo * 2.5); // E5

        // Bar 3
        playNote(493.88, now + 16 * tempo, tempo); // B4
        playNote(987.77, now + 17 * tempo, tempo); // B5
        playNote(739.99, now + 18 * tempo, tempo); // F#5
        playNote(622.25, now + 19 * tempo, tempo); // D#5
        playNote(987.77, now + 20 * tempo, tempo); // B5
        playNote(739.99, now + 21 * tempo, tempo / 2); // F#5
        playNote(622.25, now + 21.5 * tempo, tempo * 2.5); // D#5

        // Bar 4 (Rising Scale)
        playNote(622.25, now + 24 * tempo, tempo); // D#5
        playNote(659.25, now + 25 * tempo, tempo); // E5
        playNote(698.46, now + 26 * tempo, tempo); // F5
        playNote(739.99, now + 27 * tempo, tempo); // F#5
        playNote(783.99, now + 28 * tempo, tempo); // G5
        playNote(830.61, now + 29 * tempo, tempo); // G#5
        playNote(880.00, now + 30 * tempo, tempo); // A5
        playNote(987.77, now + 31 * tempo, tempo * 4); // B5 (Held)
    }
}
