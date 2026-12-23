import type { AmbientSoundId } from "../types";

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private intervalIds: number[] = [];
  private currentSound: AmbientSoundId = "off";

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.25;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  public setVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        Math.max(0, Math.min(1, vol)) * 0.45,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public stop() {
    this.intervalIds.forEach((id) => window.clearInterval(id));
    this.intervalIds = [];
    this.activeNodes.forEach((node) => {
      try {
        if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore stopped nodes
      }
    });
    this.activeNodes = [];
    this.currentSound = "off";
  }

  public play(sound: AmbientSoundId, volume: number) {
    if (sound === "off") {
      this.stop();
      return;
    }
    if (this.currentSound === sound && this.activeNodes.length > 0) {
      this.setVolume(volume);
      return;
    }

    this.stop();
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;
    this.setVolume(volume);
    this.currentSound = sound;

    if (sound === "rain" || sound === "waves") {
      const bufferSize = this.ctx.sampleRate * 3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = sound === "rain" ? 1100 : 420;

      const gain = this.ctx.createGain();
      gain.gain.value = sound === "rain" ? 0.6 : 0.85;

      if (sound === "waves") {
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.14;
        lfoGain.gain.value = 260;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        this.activeNodes.push(lfo, lfoGain);
      }

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      source.start();
      this.activeNodes.push(source, filter, gain);
      return;
    }

    if (sound === "pad") {
      const freqs = [174.61, 220.0, 261.63, 329.63]; // soft Fmaj7 chord
      freqs.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 600 + idx * 80;

        const g = this.ctx.createGain();
        g.gain.value = 0.07;

        osc.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);
        osc.start();
        this.activeNodes.push(osc, filter, g);
      });
      return;
    }

    if (sound === "piano" || sound === "chimes") {
      const notes =
        sound === "piano"
          ? [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]
          : [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
      const playNote = () => {
        if (!this.ctx || !this.masterGain) return;
        const now = this.ctx.currentTime;
        const freq = notes[Math.floor(Math.random() * notes.length)];
        const osc = this.ctx.createOscillator();
        osc.type = sound === "piano" ? "triangle" : "sine";
        osc.frequency.value = freq;

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(
          sound === "piano" ? 0.14 : 0.08,
          now + 0.06
        );
        env.gain.exponentialRampToValueAtTime(
          0.0001,
          now + (sound === "piano" ? 2.6 : 3.4)
        );

        osc.connect(env);
        env.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 3.6);
      };
      playNote();
      const id = window.setInterval(playNote, sound === "piano" ? 2100 : 2800);
      this.intervalIds.push(id);
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
