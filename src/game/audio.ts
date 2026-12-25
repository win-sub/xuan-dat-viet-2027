/**
 * Hệ thống âm thanh Web Audio API tổng hợp hoàn toàn (không thiếu file MP3,
 * không vướng bản quyền). Tạo nhạc ngũ cung Xuân Việt nhẹ nhàng và SFX chân thực.
 */
class FestivalAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.45;
  private bgmTimer: number | null = null;
  private stepIdx = 0;

  // Ngũ cung Việt Nam (Đô - Rê - Mi - Sol - La - Đô')
  private readonly scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
  private readonly melody = [0, 2, 3, 4, 3, 2, 1, 2, 3, 5, 4, 3, 2, 1, 0, -1];

  public ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setConfig(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    if (!enabled) {
      this.stopAmbient();
    } else {
      this.startAmbient();
    }
  }

  public startAmbient(): void {
    if (!this.enabled || this.bgmTimer !== null) return;
    this.bgmTimer = window.setInterval(() => {
      const ctx = this.ensureContext();
      if (!ctx || !this.enabled || this.volume <= 0.01) return;
      const noteIdx = this.melody[this.stepIdx % this.melody.length];
      this.stepIdx++;
      if (noteIdx < 0) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.scale[noteIdx], now);

      const peak = 0.055 * this.volume;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    }, 620);
  }

  public stopAmbient(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public playStep(surface: 'stone' | 'wood' = 'stone'): void {
    const ctx = this.ensureContext();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = surface === 'wood' ? 'sine' : 'triangle';
    const base = surface === 'wood' ? 125 : 195;
    osc.frequency.setValueAtTime(base + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.055);
    gain.gain.setValueAtTime(0.05 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playInteract(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.0001, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.11 * this.volume, now + i * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.24);
    });
  }

  public playDoor(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;
    gain.gain.setValueAtTime(0.09 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playTempleBell(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    const partials = [
      { f: 196, g: 0.22, d: 2.8 },
      { f: 392, g: 0.1, d: 1.9 },
      { f: 587, g: 0.06, d: 1.4 },
      { f: 880, g: 0.03, d: 1.0 }
    ];
    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.f, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(p.g * this.volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.d + 0.05);
    });
  }

  public playCelebrate(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    [392, 523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.14 * this.volume, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.38);
    });
  }

  public playBrush(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.16;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.4;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }
}

export const festivalAudio = new FestivalAudioEngine();