import { STORE_CONFIG } from '../config/store';

export interface SoundState {
  playing: boolean;
  muted: boolean;
  blocked: boolean;
}

type SoundStateListener = (state: SoundState) => void;

/**
 * Panther Cinematic Hit Soundtrack Engine
 * - Handles browser autoplay restrictions cleanly without hanging on suspended AudioContext.
 * - Uses a mastering compressor + full-spectrum synth brass, punchy saturated 808s, crisp
 *   snare/clap, trap hi-hats, and bright melody so it sounds bold on laptop & phone speakers.
 * - Supports dropping in a custom MP3 via STORE_CONFIG.introAudioUrl.
 */
class PantherSoundtrack {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private customAudio: HTMLAudioElement | null = null;

  private isPlaying = false;
  private isMuted = false;
  private isBlocked = false;
  private wantsPlay = false;
  private lastUnlockedAt = 0;

  private stepTimer: number | null = null;
  private fadeOutTimer: number | null = null;
  private stepIndex = 0;
  private listeners = new Set<SoundStateListener>();

  subscribe(listener: SoundStateListener): () => void {
    this.listeners.add(listener);
    listener({ playing: this.isPlaying, muted: this.isMuted, blocked: this.isBlocked });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    const snapshot: SoundState = {
      playing: this.isPlaying,
      muted: this.isMuted,
      blocked: this.isBlocked,
    };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      // Studio mastering compressor so the track sounds loud, warm & punchy without clipping
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.9, this.ctx.currentTime);

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      // 2-second white noise buffer for snares, hi-hats & cinematic whoosh
      const sampleRate = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sampleRate * 2, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    return this.ctx;
  }

  /**
   * Call synchronously inside a click/tap handler OR on mount.
   * Never hangs if the browser blocks cold autoplay — immediately marks `blocked: true`
   * so the very first tap anywhere unlocks & blasts the soundtrack instantaneously.
   */
  start(fromUserGesture = false): void {
    // Avoid restarting an already-running track when PanterIntro mounts right after Replay Intro click
    if (!fromUserGesture && this.isPlaying && !this.isBlocked && this.wantsPlay) {
      return;
    }

    this.clearTimers();
    this.wantsPlay = true;

    // Optional custom MP3 path configured in store.ts
    if (STORE_CONFIG.introAudioUrl) {
      if (this.customAudio) {
        this.customAudio.pause();
        this.customAudio.currentTime = 0;
      }
      const audio = new Audio(STORE_CONFIG.introAudioUrl);
      audio.loop = true;
      audio.volume = this.isMuted ? 0 : 0.85;
      this.customAudio = audio;
      audio
        .play()
        .then(() => {
          if (!this.wantsPlay) return;
          this.isPlaying = true;
          this.isBlocked = false;
          this.emit();
        })
        .catch(() => {
          if (!this.wantsPlay) return;
          this.isPlaying = false;
          this.isBlocked = true;
          this.emit();
        });
      return;
    }

    const ctx = this.ensureGraph();
    if (!ctx || !this.masterGain) return;

    // Trigger resume synchronously (CRITICAL for iOS Safari / Chrome user gestures!)
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (this.wantsPlay && !this.isPlaying && this.ctx?.state === 'running') {
          this.beginSynthLoop();
        }
      });
    }

    if (ctx.state === 'running') {
      this.beginSynthLoop();
      return;
    }

    // If invoked from an explicit click/tap, give Chrome 60ms to flip to running, else mark blocked
    window.setTimeout(() => {
      if (!this.wantsPlay) return;
      if (this.ctx?.state === 'running') {
        if (!this.isPlaying) this.beginSynthLoop();
      } else {
        this.isPlaying = false;
        this.isBlocked = true;
        this.emit();
      }
    }, fromUserGesture ? 80 : 120);
  }

  /** Must be called synchronously inside pointerdown/touchstart/click/keydown to unlock browser audio */
  unlockFromGesture(): void {
    if (!this.wantsPlay) return;
    if (this.isPlaying && !this.isBlocked) return;
    this.isMuted = false;
    this.lastUnlockedAt = Date.now();
    this.start(true);
  }

  private beginSynthLoop(): void {
    if (!this.ctx || !this.masterGain) return;

    this.clearTimers();
    this.isBlocked = false;
    this.isPlaying = true;
    this.stepIndex = 0;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.001, now);
    this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0.001 : 0.92, now + 0.06);

    // Immediate opening punch + first beat right on step 0 (zero silence at start!)
    this.playImpactHit(now);
    this.triggerBeatStep(0, now);
    this.stepIndex = 1;

    // 108 BPM -> 16th note ≈ 139ms
    const stepMs = 139;
    this.stepTimer = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
      this.triggerBeatStep(this.stepIndex, this.ctx.currentTime);
      this.stepIndex += 1;
    }, stepMs);

    this.emit();
  }

  /** Cinematic book-split impact + air whoosh when the Panther mask divides in two */
  playMaskSplitCue(): void {
    if (!this.isPlaying || this.isMuted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.playImpactHit(now);
    this.playWhoosh(now, 0.85);
  }

  /** Gleaming gold shimmer chime when the top-arrow welcome box drops in */
  playWelcomeDropCue(): void {
    if (!this.isPlaying || this.isMuted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [880.0, 1174.66, 1318.51, 1760.0].forEach((freq, idx) => {
      this.playLeadBell(now + idx * 0.05, freq, 0.24, 0.85);
    });
  }

  /** Smooth fade-out right as the welcome notification leaves */
  fadeOutAndStop(durationMs = 1000): void {
    this.wantsPlay = false;
    this.isBlocked = false;

    if (this.customAudio) {
      const audio = this.customAudio;
      const startVol = audio.volume;
      const steps = 16;
      const stepTime = durationMs / steps;
      let i = 0;
      const fadeId = window.setInterval(() => {
        i += 1;
        audio.volume = Math.max(0, startVol * (1 - i / steps));
        if (i >= steps) {
          window.clearInterval(fadeId);
          audio.pause();
          audio.currentTime = 0;
          this.customAudio = null;
          this.isPlaying = false;
          this.emit();
        }
      }, stepTime);
      return;
    }

    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      const durSec = durationMs / 1000;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.001, this.masterGain.gain.value),
        now
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.001, now + durSec);

      this.fadeOutTimer = window.setTimeout(() => {
        this.stopImmediate();
      }, durationMs + 50);
    } else {
      this.stopImmediate();
    }
  }

  stopImmediate(): void {
    this.wantsPlay = false;
    this.clearTimers();
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.currentTime = 0;
      this.customAudio = null;
    }
    this.isPlaying = false;
    this.isBlocked = false;
    this.emit();
  }

  toggleMute(): void {
    if (this.isBlocked || (!this.isPlaying && this.wantsPlay)) {
      this.isMuted = false;
      this.lastUnlockedAt = Date.now();
      this.start(true);
      return;
    }

    // Prevent a tap on the sound button from unlocking on pointerdown then immediately muting on click
    if (!this.isMuted && Date.now() - this.lastUnlockedAt < 350) {
      return;
    }

    this.isMuted = !this.isMuted;

    if (this.customAudio) {
      this.customAudio.volume = this.isMuted ? 0 : 0.85;
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0.001 : 0.92, now, 0.03);
    }

    this.emit();
  }

  private clearTimers(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.fadeOutTimer !== null) {
      window.clearTimeout(this.fadeOutTimer);
      this.fadeOutTimer = null;
    }
  }

  // --- Full-Spectrum Studio Beat (Audible & Punchy on Laptop & Phone Speakers) ---

  private triggerBeatStep(step: number, time: number): void {
    const pos = step % 16;
    const bar = Math.floor(step / 16) % 2;

    // Punchy 808 + mid-bass kick pattern
    if (pos === 0 || pos === 6 || pos === 10) {
      const bassRoot = bar === 0 ? 73.42 : 58.27; // D2 -> Bb1
      this.playPunchyKick(time, bassRoot);
    }
    if (bar === 1 && pos === 14) {
      this.playPunchyKick(time, 65.41); // C2
    }

    // Loud crisp snare/clap on beats 2 & 4
    if (pos === 4 || pos === 12) {
      this.playSnareClap(time);
    }

    // Tight rhythmic hi-hats with trap roll on 11 & 15
    if (pos % 2 === 0 || pos === 11 || pos === 15) {
      const accent = pos % 4 === 0 ? 0.22 : 0.13;
      this.playHiHat(time, accent, pos === 15 ? 0.09 : 0.04);
    }

    // Bold dark luxury synth brass chord stab every bar
    if (pos === 0) {
      const chord =
        bar === 0
          ? [293.66, 349.23, 440.0, 523.25] // Dm7 (midrange rich!)
          : [233.08, 293.66, 349.23, 440.0]; // Bbmaj7
      this.playBrassPad(time, chord, 2.0);
    }

    // Catchy bright gold lead hook (cuts clearly through phone/laptop speakers)
    const melodyBar0: Record<number, number> = {
      0: 587.33, // D5
      3: 659.25, // E5
      6: 698.46, // F5
      8: 880.0, // A5
      10: 783.99, // G5
      12: 659.25, // E5
      14: 587.33, // D5
    };
    const melodyBar1: Record<number, number> = {
      0: 523.25, // C5
      3: 587.33, // D5
      6: 659.25, // E5
      8: 698.46, // F5
      11: 659.25, // E5
      13: 587.33, // D5
    };
    const note = bar === 0 ? melodyBar0[pos] : melodyBar1[pos];
    if (note) {
      this.playLeadBell(time, note, 0.26, 0.45);
    }
  }

  private playPunchyKick(time: number, targetFreq: number): void {
    if (!this.ctx || !this.masterGain) return;

    // Sub layer
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(190, time);
    sub.frequency.exponentialRampToValueAtTime(targetFreq, time + 0.06);
    sub.frequency.exponentialRampToValueAtTime(targetFreq * 0.9, time + 0.36);

    subGain.gain.setValueAtTime(0.001, time);
    subGain.gain.linearRampToValueAtTime(0.85, time + 0.008);
    subGain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);

    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(time);
    sub.stop(time + 0.42);

    // Mid-bass punch layer (audible even on tiny phone speakers!)
    const punch = this.ctx.createOscillator();
    const punchGain = this.ctx.createGain();
    punch.type = 'sawtooth';
    punch.frequency.setValueAtTime(targetFreq * 2, time);
    punch.frequency.exponentialRampToValueAtTime(targetFreq * 1.5, time + 0.14);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, time);

    punchGain.gain.setValueAtTime(0.001, time);
    punchGain.gain.linearRampToValueAtTime(0.28, time + 0.006);
    punchGain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

    punch.connect(lp);
    lp.connect(punchGain);
    punchGain.connect(this.masterGain);
    punch.start(time);
    punch.stop(time + 0.18);
  }

  private playImpactHit(time: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.5);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.9, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.7);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.75);
  }

  private playSnareClap(time: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    // Crisp noise snap
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, time);
    filter.Q.setValueAtTime(0.9, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.45, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.2);

    // Body tone for snare knock
    const tone = this.ctx.createOscillator();
    const toneGain = this.ctx.createGain();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(230, time);
    tone.frequency.exponentialRampToValueAtTime(120, time + 0.09);

    toneGain.gain.setValueAtTime(0.32, time);
    toneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

    tone.connect(toneGain);
    toneGain.connect(this.masterGain);
    tone.start(time);
    tone.stop(time + 0.12);
  }

  private playHiHat(time: number, level: number, decay: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + decay + 0.01);
  }

  private playWhoosh(time: number, duration: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(300, time);
    filter.frequency.exponentialRampToValueAtTime(2600, time + duration * 0.45);
    filter.frequency.exponentialRampToValueAtTime(380, time + duration);
    filter.Q.setValueAtTime(1.8, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.38, time + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + duration + 0.02);
  }

  private playBrassPad(time: number, freqs: number[], duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, time);
    filter.frequency.exponentialRampToValueAtTime(1850, time + 0.28);
    filter.frequency.exponentialRampToValueAtTime(720, time + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.24, time + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    filter.connect(gain);
    gain.connect(this.masterGain);

    freqs.forEach((f) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 12, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    });
  }

  private playLeadBell(time: number, freq: number, level: number, decay: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, time);

    const harmGain = this.ctx.createGain();
    harmGain.gain.setValueAtTime(0.35, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

    osc.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    harmonic.start(time);
    osc.stop(time + decay + 0.02);
    harmonic.stop(time + decay + 0.02);
  }
}

export const pantherSoundtrack = new PantherSoundtrack();
