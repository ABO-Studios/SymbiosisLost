import Phaser from 'phaser';
import { MainScene } from '../scenes/MainScene';

export class AudioSystem {
  private scene: MainScene;
  private audioContext?: AudioContext;
  private gainNode?: GainNode;
  private oscillators: OscillatorNode[] = [];
  private noiseBuffer?: AudioBuffer;
  private ambientSound?: AudioBufferSourceNode;
  private lastInfectionLevel: number = 0;

  constructor(scene: MainScene) {
    this.scene = scene;
  }

  initialize() {
    try {
      // Initialize Web Audio API
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.gainNode = this.audioContext.createGain();
      this.gainNode.connect(this.audioContext.destination);
      this.gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      
      // Create noise buffer
      this.createNoiseBuffer();
      
      // Start ambient sounds
      this.startAmbientSounds();
      
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
    }
  }

  private createNoiseBuffer() {
    if (!this.audioContext) return;
    
    const bufferSize = this.audioContext.sampleRate * 2; // 2 seconds
    this.noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const output = this.noiseBuffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
  }

  private startAmbientSounds() {
    if (!this.audioContext || !this.gainNode) return;
    
    // Low frequency hum
    const humOsc = this.audioContext.createOscillator();
    const humGain = this.audioContext.createGain();
    
    humOsc.type = 'sine';
    humOsc.frequency.setValueAtTime(40, this.audioContext.currentTime);
    humGain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    
    humOsc.connect(humGain);
    humGain.connect(this.gainNode);
    humOsc.start();
    
    this.oscillators.push(humOsc);
    
    // Mechanical breathing
    this.createBreathingSound();
    
    // Static noise
    this.playStaticNoise();
  }

  private createBreathingSound() {
    if (!this.audioContext || !this.gainNode) return;
    
    const breathOsc = this.audioContext.createOscillator();
    const breathGain = this.audioContext.createGain();
    const lfo = this.audioContext.createOscillator();
    const lfoGain = this.audioContext.createGain();
    
    // Main breathing oscillator
    breathOsc.type = 'sine';
    breathOsc.frequency.setValueAtTime(200, this.audioContext.currentTime);
    
    // LFO for breathing rhythm
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.3, this.audioContext.currentTime); // Slow breathing
    
    lfoGain.gain.setValueAtTime(0.05, this.audioContext.currentTime);
    breathGain.gain.setValueAtTime(0.02, this.audioContext.currentTime);
    
    lfo.connect(lfoGain);
    lfoGain.connect(breathGain.gain);
    breathOsc.connect(breathGain);
    breathGain.connect(this.gainNode);
    
    lfo.start();
    breathOsc.start();
    
    this.oscillators.push(breathOsc, lfo);
  }

  private playStaticNoise() {
    if (!this.audioContext || !this.noiseBuffer || !this.gainNode) return;
    
    const staticSource = this.audioContext.createBufferSource();
    const staticGain = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();
    
    staticSource.buffer = this.noiseBuffer;
    staticSource.loop = true;
    
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1000, this.audioContext.currentTime);
    
    staticGain.gain.setValueAtTime(0.01, this.audioContext.currentTime);
    
    staticSource.connect(filter);
    filter.connect(staticGain);
    staticGain.connect(this.gainNode);
    
    staticSource.start();
  }

  update() {
    const currentInfectionLevel = this.scene.getInfectionLevel();
    
    if (currentInfectionLevel !== this.lastInfectionLevel) {
      this.updateInfectionAudio(currentInfectionLevel);
      this.lastInfectionLevel = currentInfectionLevel;
    }
    
    // Add random whispers at high infection levels
    if (currentInfectionLevel > 60 && Math.random() < 0.001) {
      this.playWhisper();
    }
  }

  private updateInfectionAudio(infectionLevel: number) {
    if (!this.audioContext || !this.gainNode) return;
    
    // Increase overall volume as infection spreads
    const volume = 0.3 + (infectionLevel / 100) * 0.4;
    this.gainNode.gain.exponentialRampToValueAtTime(volume, this.audioContext.currentTime + 1);
    
    // Add distortion at high infection levels
    if (infectionLevel > 50) {
      this.addDistortion(infectionLevel);
    }
  }

  private addDistortion(infectionLevel: number) {
    if (!this.audioContext || !this.gainNode) return;
    
    // Create a distorted oscillator
    const distortionOsc = this.audioContext.createOscillator();
    const distortionGain = this.audioContext.createGain();
    const waveshaper = this.audioContext.createWaveShaper();
    
    // Create distortion curve
    const samples = 44100;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;
    const amount = (infectionLevel - 50) / 50; // 0-1 scale
    
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    
    waveshaper.curve = curve;
    waveshaper.oversample = '4x';
    
    distortionOsc.type = 'sawtooth';
    distortionOsc.frequency.setValueAtTime(66.6, this.audioContext.currentTime);
    distortionGain.gain.setValueAtTime(amount * 0.1, this.audioContext.currentTime);
    
    distortionOsc.connect(waveshaper);
    waveshaper.connect(distortionGain);
    distortionGain.connect(this.gainNode);
    
    distortionOsc.start();
    
    // Stop after a while
    this.scene.time.delayedCall(2000, () => {
      distortionOsc.stop();
    });
  }

  private playWhisper() {
    if (!this.audioContext || !this.gainNode) return;
    
    // Create whisper-like sound using filtered noise
    const whisperSource = this.audioContext.createBufferSource();
    const whisperGain = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();
    const lfo = this.audioContext.createOscillator();
    const lfoGain = this.audioContext.createGain();
    
    if (this.noiseBuffer) {
      whisperSource.buffer = this.noiseBuffer;
    }
    
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, this.audioContext.currentTime);
    filter.Q.setValueAtTime(10, this.audioContext.currentTime);
    
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(3, this.audioContext.currentTime);
    lfoGain.gain.setValueAtTime(0.02, this.audioContext.currentTime);
    
    whisperGain.gain.setValueAtTime(0, this.audioContext.currentTime);
    whisperGain.gain.linearRampToValueAtTime(0.05, this.audioContext.currentTime + 0.1);
    whisperGain.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 1);
    
    lfo.connect(lfoGain);
    lfoGain.connect(whisperGain.gain);
    whisperSource.connect(filter);
    filter.connect(whisperGain);
    whisperGain.connect(this.gainNode);
    
    lfo.start();
    whisperSource.start();
    
    // Clean up
    this.scene.time.delayedCall(1100, () => {
      lfo.stop();
      whisperSource.stop();
    });
  }

  playCorruptionSound() {
    if (!this.audioContext || !this.gainNode) return;
    
    // Reversed piano-like tone
    const osc1 = this.audioContext.createOscillator();
    const osc2 = this.audioContext.createOscillator();
    const gain1 = this.audioContext.createGain();
    const gain2 = this.audioContext.createGain();
    
    osc1.type = 'sine';
    osc2.type = 'sine';
    
    // Create dissonant chord
    osc1.frequency.setValueAtTime(440, this.audioContext.currentTime);
    osc2.frequency.setValueAtTime(466.2, this.audioContext.currentTime); // Slightly detuned
    
    // Reverse envelope (start loud, fade out)
    gain1.gain.setValueAtTime(0.2, this.audioContext.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 2);
    gain2.gain.setValueAtTime(0.15, this.audioContext.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 2);
    
    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(this.gainNode);
    gain2.connect(this.gainNode);
    
    osc1.start();
    osc2.start();
    
    this.scene.time.delayedCall(2100, () => {
      osc1.stop();
      osc2.stop();
    });
  }

  playAbandonSound() {
    if (!this.audioContext || !this.gainNode) return;
    
    // Hollow, empty sound
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, this.audioContext.currentTime);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, this.audioContext.currentTime);
    
    gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 3);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.gainNode);
    
    osc.start();
    
    this.scene.time.delayedCall(3100, () => {
      osc.stop();
    });
  }

  destroy() {
    // Clean up audio resources
    this.oscillators.forEach(osc => {
      try {
        osc.stop();
      } catch (e) {
        // Oscillator might already be stopped
      }
    });
    
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}
