// Moteur sonore léger 100 % Web Audio API — zéro dépendance externe, fonctionne hors-ligne.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Pose d'un atome sur la scène 3D */
  public playAtomPop(): void {
    this.playTone(340, 560, 0.09, 'sine', 0.15);
  }

  /** Aimantation d'une liaison entre deux atomes */
  public playBondSnap(): void {
    this.playTone(520, 780, 0.06, 'triangle', 0.14);
    this.playTone(880, 1040, 0.05, 'sine', 0.08, 0.03);
  }

  /** Clic tactile néo-rétro sur bouton UI */
  public playButtonClick(): void {
    this.playTone(620, 480, 0.04, 'square', 0.045);
  }

  /** Vidage du plateau / suppression */
  public playTrash(): void {
    this.playTone(320, 110, 0.16, 'sawtooth', 0.07);
    this.playTone(210, 85, 0.14, 'triangle', 0.08, 0.04);
  }

  /** Erreur douce (valence maximale atteinte en mode strict) */
  public playSoftReject(): void {
    this.playTone(240, 190, 0.11, 'triangle', 0.09);
  }

  /** Arpège lumineux de nouvelle molécule découverte */
  public playMoleculeDiscovered(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.24, 'triangle', 0.13, idx * 0.075);
      this.playTone(n * 2, n * 2, 0.14, 'sine', 0.04, idx * 0.075 + 0.01);
    });
  }

  /** Récompense de mission complétée */
  public playMissionComplete(): void {
    const notes = [440, 554.37, 659.25, 880]; // A4 C#5 E5 A5
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.22, 'triangle', 0.12, idx * 0.065);
    });
  }

  /** Courte fanfare pour un Badge de Gaz Noble (nouvelle période) */
  public playNobleBadge(): void {
    const chord = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    chord.forEach((n, idx) => {
      this.playTone(n, n, 0.36, 'triangle', 0.12, idx * 0.085);
    });
    this.playTone(523.25, 523.25, 0.55, 'sine', 0.1, 0.45);
    this.playTone(783.99, 783.99, 0.55, 'sine', 0.1, 0.45);
    this.playTone(1046.5, 1046.5, 0.55, 'sine', 0.1, 0.45);
  }
}

export const soundEngine = new SoundEngine();
