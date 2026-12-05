class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.05,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), ctx.currentTime + durationSec);
      }

      gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationSec);
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  }

  playClick() {
    this.playTone(320, 0.05, 'triangle', 0.04, 240);
  }

  playProduce() {
    this.playTone(440, 0.09, 'sine', 0.04, 587);
  }

  playUpgrade() {
    this.playTone(523, 0.12, 'triangle', 0.05, 784);
  }

  playUnlock() {
    this.playTone(392, 0.14, 'triangle', 0.05, 587);
    setTimeout(() => this.playTone(587, 0.22, 'sine', 0.05, 880), 90);
  }

  playHit(crit = false) {
    if (crit) {
      this.playTone(210, 0.14, 'sawtooth', 0.06, 95);
    } else {
      this.playTone(165, 0.08, 'square', 0.035, 90);
    }
  }

  playEnemyHit() {
    this.playTone(115, 0.1, 'sawtooth', 0.045, 55);
  }

  playVictory() {
    this.playTone(440, 0.12, 'triangle', 0.05, 554);
    setTimeout(() => this.playTone(554, 0.12, 'triangle', 0.05, 659), 100);
    setTimeout(() => this.playTone(659, 0.24, 'sine', 0.06, 880), 200);
  }
}

export const soundFX = new SoundEngine();
