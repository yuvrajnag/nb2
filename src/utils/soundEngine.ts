/**
 * Subtle tactile Web Audio synthesizer for Nova Blaze Arena tools.
 * Zero external audio files; automatically respects mute preference.
 */
const MUTE_KEY = 'nb_arena_muted';

class ArenaSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = false;
  private lastTickAt = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = window.localStorage.getItem(MUTE_KEY) === '1';
      } catch {
        this.muted = false;
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      window.localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (!this.muted) this.playTap();
    return this.muted;
  }

  private ensure(): { ctx: AudioContext; out: AudioNode } | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      if (!this.ctx) {
        const ctx = new AudioCtx();
        const gain = ctx.createGain();
        gain.gain.value = 0.72;
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 5200;
        gain.connect(lpf);
        lpf.connect(ctx.destination);
        this.ctx = ctx;
        this.master = gain;
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      if (!this.noiseBuf && this.ctx) {
        const len = Math.floor(this.ctx.sampleRate * 0.1);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i += 1) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
        }
        this.noiseBuf = buf;
      }
      return this.ctx && this.master ? { ctx: this.ctx, out: this.master } : null;
    } catch {
      return null;
    }
  }

  private tickNoise(freq: number, q: number, dur: number, gain: number, delay = 0) {
    const g = this.ensure();
    if (!g || !this.noiseBuf) return;
    try {
      const now = g.ctx.currentTime + delay;
      const src = g.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = g.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, now);
      filter.Q.setValueAtTime(q, now);
      const env = g.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(env);
      env.connect(g.out);
      src.start(now);
      src.stop(now + dur + 0.005);
    } catch {
      // ignore
    }
  }

  private tone(
    f0: number,
    f1: number,
    dur: number,
    gain: number,
    opts?: { type?: OscillatorType; delay?: number; cutoff?: number },
  ) {
    const g = this.ensure();
    if (!g) return;
    try {
      const now = g.ctx.currentTime + (opts?.delay ?? 0);
      const osc = g.ctx.createOscillator();
      const lpf = g.ctx.createBiquadFilter();
      const env = g.ctx.createGain();
      osc.type = opts?.type ?? 'sine';
      osc.frequency.setValueAtTime(f0, now);
      if (f1 !== f0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), now + dur);
      }
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(opts?.cutoff ?? 1800, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(lpf);
      lpf.connect(env);
      env.connect(g.out);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch {
      // ignore
    }
  }

  public playTap() {
    this.tickNoise(1600, 2.2, 0.014, 0.036);
    this.tone(210, 120, 0.035, 0.035, { type: 'sine', cutoff: 800 });
  }

  public playAdvance() {
    this.tickNoise(1800, 2.5, 0.014, 0.042);
    this.tone(330, 330, 0.08, 0.034, { type: 'triangle' });
    this.tone(493.88, 493.88, 0.13, 0.04, { type: 'sine', delay: 0.055 });
  }

  public playWheelTick(speedRatio = 1) {
    const now = performance.now();
    if (now - this.lastTickAt < 26) return;
    this.lastTickAt = now;
    const freq = 1550 + Math.min(1, Math.max(0, speedRatio)) * 780;
    this.tickNoise(freq, 4.2, 0.015, 0.068);
    this.tone(320 + speedRatio * 95, 125, 0.024, 0.042, { type: 'triangle', cutoff: 1200 });
  }

  public playWin() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((f, idx) => {
      this.tone(f, f * 1.003, 0.45, 0.038, {
        type: idx % 2 === 0 ? 'sine' : 'triangle',
        cutoff: 2600,
        delay: idx * 0.062,
      });
    });
    this.tone(130.81, 130.81, 0.62, 0.048, { type: 'sine', cutoff: 420, delay: 0.05 });
  }

  public playLike() {
    this.tone(440, 587.33, 0.09, 0.036, { type: 'sine', cutoff: 1900 });
    this.tone(659.25, 659.25, 0.14, 0.034, { type: 'triangle', delay: 0.045 });
  }
}

export const soundEngine = new ArenaSoundEngine();
