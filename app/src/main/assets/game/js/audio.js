/* THE LAST STATION - Cinematic Layered Web Audio Engine (Convolution Reverb + Subterranean Atmos + Tension) */
(function (global) {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.ambGain = null;
      this.sfxGain = null;
      this.reverb = null;
      this.reverbSend = null;
      this.reverbBusLow = null;
      this.reverbBusHigh = null;
      this.droneOsc1 = null;
      this.droneOsc2 = null;
      this.droneOsc3 = null;
      this.humOsc = null;
      this.humGain = null;
      this.lfo = null;
      this.droneFilter = null;
      this.windFilter = null;
      this.enabled = true;
      this.masterVol = 0.88;
      this.ambVol = 0.72;
      this.sfxVol = 0.95;
      this.heartbeatTimer = 0;
      this.envEventTimer = 3.5;
      this.currentMood = 'menu';
      this.activeVoices = 0;
      this.maxVoices = 12;
      this._timeouts = new Set();
    }

    _later(fn, ms) {
      const id = setTimeout(() => {
        this._timeouts.delete(id);
        if (this.ctx && this.ctx.state === 'running' && this.enabled) fn();
      }, ms);
      this._timeouts.add(id);
    }

    suspend() {
      this._timeouts.forEach(clearTimeout);
      this._timeouts.clear();
      if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
    }

    resume() {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }

    unlock() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

      // Master compressor for punchy, distortion-free cinema mix
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.008;
      comp.release.value = 0.18;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? this.masterVol : 0;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);

      this.ambGain = this.ctx.createGain();
      this.ambGain.gain.value = this.ambVol;
      this.ambGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVol;
      this.sfxGain.connect(this.master);

      // Synthesized subterranean concrete tunnel impulse response reverb with shared zero-leak buses
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = this._createTunnelImpulse(2.4, 2.8);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.42;
      this.reverbSend.connect(this.reverb);
      this.reverb.connect(this.master);

      this.reverbBusLow = this.ctx.createGain();
      this.reverbBusLow.gain.value = 0.32;
      this.reverbBusLow.connect(this.reverbSend);

      this.reverbBusHigh = this.ctx.createGain();
      this.reverbBusHigh.gain.value = 0.78;
      this.reverbBusHigh.connect(this.reverbSend);

      this._startAmbience();
      this.setMood(this.currentMood);
    }

    _createTunnelImpulse(durationSec, decay) {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * durationSec);
      const buf = this.ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, decay);
          // Subtle early slapback echoes simulating tiled metro walls
          const slap = (i === Math.floor(rate * 0.09) || i === Math.floor(rate * 0.21)) ? 0.65 : 1.0;
          d[i] = (Math.random() * 2 - 1) * env * slap * 0.55;
        }
      }
      return buf;
    }

    _startAmbience() {
      const ctx = this.ctx;

      // Triple detuned dark atmospheric drone
      this.droneOsc1 = ctx.createOscillator();
      this.droneOsc1.type = 'sawtooth';
      this.droneOsc1.frequency.value = 41.2;

      this.droneOsc2 = ctx.createOscillator();
      this.droneOsc2.type = 'triangle';
      this.droneOsc2.frequency.value = 61.7;

      this.droneOsc3 = ctx.createOscillator();
      this.droneOsc3.type = 'sine';
      this.droneOsc3.frequency.value = 82.4;

      this.droneFilter = ctx.createBiquadFilter();
      this.droneFilter.type = 'lowpass';
      this.droneFilter.frequency.value = 135;
      this.droneFilter.Q.value = 2.4;

      const dGain = ctx.createGain();
      dGain.gain.value = 0.22;

      // Slow breathing LFO modulating filter cutoff
      this.lfo = ctx.createOscillator();
      this.lfo.frequency.value = 0.11;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 42;
      this.lfo.connect(lfoGain);
      lfoGain.connect(this.droneFilter.frequency);

      this.droneOsc1.connect(this.droneFilter);
      this.droneOsc2.connect(this.droneFilter);
      this.droneOsc3.connect(this.droneFilter);
      this.droneFilter.connect(dGain);
      dGain.connect(this.ambGain);

      this.droneOsc1.start();
      this.droneOsc2.start();
      this.droneOsc3.start();
      this.lfo.start();

      // Subtle 50Hz/100Hz electrical fluorescent hum
      this.humOsc = ctx.createOscillator();
      this.humOsc.type = 'square';
      this.humOsc.frequency.value = 50;
      const hFilter = ctx.createBiquadFilter();
      hFilter.type = 'bandpass';
      hFilter.frequency.value = 110;
      hFilter.Q.value = 3.0;
      this.humGain = ctx.createGain();
      this.humGain.gain.value = 0.032;
      this.humOsc.connect(hFilter);
      hFilter.connect(this.humGain);
      this.humGain.connect(this.ambGain);
      this.humOsc.start();

      // Stereo pink-ish tunnel wind bed
      const bufSize = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(2, bufSize, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufSize; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.95 * b2 + w * 0.048;
          data[i] = (b0 + b1 + b2 + w * 0.015) * 0.65;
        }
      }
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = buf;
      windSrc.loop = true;

      this.windFilter = ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.value = 240;
      this.windFilter.Q.value = 0.9;

      const wGain = ctx.createGain();
      wGain.gain.value = 0.16;

      windSrc.connect(this.windFilter);
      this.windFilter.connect(wGain);
      wGain.connect(this.ambGain);
      windSrc.start();
    }

    setVolumes({ enabled, master, ambience, sfx }) {
      if (enabled !== undefined) this.enabled = enabled;
      if (master !== undefined) this.masterVol = master;
      if (ambience !== undefined) this.ambVol = ambience;
      if (sfx !== undefined) this.sfxVol = sfx;
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.master.gain.setTargetAtTime(this.enabled ? this.masterVol : 0, now, 0.05);
      this.ambGain.gain.setTargetAtTime(this.ambVol, now, 0.05);
      this.sfxGain.gain.setTargetAtTime(this.sfxVol, now, 0.05);
    }

    setMood(mood) {
      this.currentMood = mood;
      if (!this.ctx || !this.droneOsc1) return;
      const now = this.ctx.currentTime;
      const presets = {
        menu:     { f: [41.2, 61.7, 82.4], cut: 145, wind: 230, hum: 0.035 },
        train:    { f: [49.0, 73.4, 98.0], cut: 175, wind: 185, hum: 0.055 },
        street:   { f: [43.6, 65.4, 87.3], cut: 185, wind: 620, hum: 0.018 },
        station:  { f: [38.9, 58.3, 77.8], cut: 125, wind: 260, hum: 0.048 },
        building: { f: [46.2, 69.3, 92.5], cut: 155, wind: 310, hum: 0.032 },
        tunnel:   { f: [32.7, 49.0, 65.4], cut: 98,  wind: 340, hum: 0.022 },
        lab:      { f: [55.0, 82.4, 110.0], cut: 220, wind: 160, hum: 0.06 },
        final:    { f: [36.7, 55.0, 73.4], cut: 160, wind: 290, hum: 0.04 },
        endingA:  { f: [130.8, 196.0, 261.6], cut: 720, wind: 420, hum: 0.0 },
        endingB:  { f: [32.7, 49.0, 98.0], cut: 250, wind: 210, hum: 0.025 }
      };
      const p = presets[mood] || presets.station;
      this.droneOsc1.frequency.setTargetAtTime(p.f[0], now, 0.9);
      this.droneOsc2.frequency.setTargetAtTime(p.f[1], now, 0.9);
      this.droneOsc3.frequency.setTargetAtTime(p.f[2], now, 0.9);
      this.droneFilter.frequency.setTargetAtTime(p.cut, now, 0.9);
      if (this.windFilter) this.windFilter.frequency.setTargetAtTime(p.wind, now, 0.9);
      if (this.humGain) this.humGain.gain.setTargetAtTime(p.hum, now, 0.5);
    }

    _connect(node, wetAmt = 0.25, pan = 0) {
      let target = node;
      if (Math.abs(pan) > 0.04 && this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, pan));
        node.connect(panner);
        target = panner;
      }
      target.connect(this.sfxGain);
      if (wetAmt >= 0.55 && this.reverbBusHigh) target.connect(this.reverbBusHigh);
      else if (wetAmt >= 0.18 && this.reverbBusLow) target.connect(this.reverbBusLow);
      return target;
    }

    _tone(freq, dur, type = 'sine', vol = 0.25, slideTo = null, wet = 0.28, pan = 0) {
      if (!this.ctx || !this.enabled || this.activeVoices >= this.maxVoices) return;
      this.activeVoices++;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.02, dur * 0.15));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      const out = this._connect(gain, wet, pan);
      osc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        osc.disconnect(); gain.disconnect();
        if (out !== gain) out.disconnect();
      };
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }

    _noiseBurst(dur, filterFreq, vol = 0.22, q = 1.1, wet = 0.3, pan = 0) {
      if (!this.ctx || !this.enabled || this.activeVoices >= this.maxVoices) return;
      this.activeVoices++;
      const now = this.ctx.currentTime;
      const len = Math.max(64, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = filterFreq;
      flt.Q.value = q;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(flt);
      flt.connect(gain);
      const out = this._connect(gain, wet, pan);
      src.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        src.disconnect(); flt.disconnect(); gain.disconnect();
        if (out !== gain) out.disconnect();
      };
      src.start(now);
    }

    /* Random ambient environmental storytelling sounds (spatial drips & distant metallic groans) */
    _playWaterDrip() {
      const f = 920 + Math.random() * 580;
      const pan = (Math.random() - 0.5) * 1.4;
      this._tone(f, 0.14, 'sine', 0.065, f * 1.48, 0.85, pan);
    }

    _playDistantMetalGroan() {
      const pan = (Math.random() - 0.5) * 1.2;
      this._tone(86 + Math.random() * 35, 1.8, 'sawtooth', 0.045, 58, 0.9, pan);
      this._noiseBurst(1.1, 210, 0.055, 2.6, 0.9, pan);
    }

    playClick() {
      this._tone(1220, 0.045, 'triangle', 0.12, 640, 0.08);
      this._noiseBurst(0.02, 2400, 0.08, 2.0, 0.0);
    }

    playFlashlight(on) {
      this._noiseBurst(0.035, on ? 2900 : 1900, 0.3, 2.4, 0.12);
      this._tone(on ? 980 : 580, 0.04, 'square', 0.08, on ? 1280 : 380, 0.1);
    }

    playFootstep(surface = 'concrete', crouch = false) {
      const vol = crouch ? 0.065 : 0.2;
      const pitchJit = 0.88 + Math.random() * 0.24;
      if (surface === 'metal') {
        this._noiseBurst(0.08, 520 * pitchJit, vol * 0.9, 1.6, 0.35);
        this._tone(165 * pitchJit, 0.11, 'triangle', vol * 0.65, 62, 0.45);
      } else if (surface === 'wet') {
        this._noiseBurst(0.11, 1350 * pitchJit, vol * 0.72, 0.9, 0.48);
        this._noiseBurst(0.07, 420 * pitchJit, vol * 0.65, 1.4, 0.4);
        this._tone(84 * pitchJit, 0.08, 'sine', vol * 0.6, 40, 0.3);
      } else {
        this._noiseBurst(0.085, 290 * pitchJit, vol, 1.2, 0.42);
        this._tone(72 * pitchJit, 0.075, 'sine', vol * 0.72, 34, 0.35);
      }
    }

    playPickup() {
      this._tone(587.3, 0.16, 'triangle', 0.18, 740, 0.45);
      setTimeout(() => this._tone(880, 0.24, 'sine', 0.16, 1174, 0.55), 85);
    }

    playCoinDrop() {
      // Crisp metallic coin clink bouncing inside metal charity box
      this._tone(3100, 0.09, 'sine', 0.2, 2650, 0.55);
      setTimeout(() => this._tone(3850, 0.12, 'triangle', 0.16, 3300, 0.62), 65);
      setTimeout(() => this._tone(2750, 0.16, 'sine', 0.12, 2200, 0.68), 140);
      this._noiseBurst(0.14, 1800, 0.12, 2.2, 0.5);
    }

    playEnemyStep(proximity = 0.5, pan = 0) {
      // Heavy industrial footfall with a short hydraulic servo tail.
      const v = Math.min(0.30, 0.07 + proximity * 0.23);
      const p = 0.85 + Math.random() * 0.30;
      this._tone(54 * p, 0.18, 'sine', v, 26, 0.65, pan);
      this._noiseBurst(0.11, 310 * p, v * 0.62, 1.3, 0.58, pan);
      this._tone(420 * p, 0.075, 'triangle', v * 0.22, 270 * p, 0.72, pan);
      this._tone(188 * p, 0.22, 'sawtooth', v * 0.10, 74 * p, 0.76, pan);
      this._noiseBurst(0.055, 1450 * p, v * 0.12, 3.2, 0.62, pan);
    }

    /* Spoken Persian robot lines use the device's installed TTS voice when available.
       The layered synthetic servo voice above remains the fallback atmosphere. */
    playRobotSpeech(text) {
      if (!this.enabled || this.masterVol <= 0 || this.sfxVol <= 0) return false;
      if (!text || typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return false;
      const now = Date.now();
      if (this._robotSpeechUntil && now < this._robotSpeechUntil) return false;
      this._robotSpeechUntil = now + 5200;
      try {
        const utterance = new SpeechSynthesisUtterance(String(text));
        utterance.lang = 'fa-IR';
        utterance.rate = 0.82;
        utterance.pitch = 0.58;
        utterance.volume = 0.78;
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const faVoice = voices.find(v => /^fa(-|_)?/i.test(v.lang) || /persian|farsi/i.test(v.name));
        if (faVoice) utterance.voice = faVoice;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
        return true;
      } catch (_) {
        return false;
      }
    }

    playDialogueBlip() {
      const f = 260 + Math.random() * 140;
      this._tone(f, 0.05, 'triangle', 0.08, f * 0.9, 0.12);
    }

    playExamineChime() {
      this._tone(520, 0.14, 'sine', 0.14, 780, 0.45);
      this._later(() => this._tone(920, 0.22, 'sine', 0.12, 1040, 0.55), 90);
    }

    playCutsceneSting() {
      this._tone(44, 1.4, 'sawtooth', 0.22, 32, 0.88);
      this._tone(110, 1.1, 'triangle', 0.14, 82, 0.85);
      this._noiseBurst(0.75, 480, 0.18, 1.6, 0.82);
    }

    playRadioStatic(intensity = 0.5) {
      const v = Math.min(0.24, 0.03 + intensity * 0.18);
      this._noiseBurst(0.14 + intensity * 0.10, 2600 + Math.random() * 1400, v, 0.85, 0.18, (Math.random() - 0.5) * 0.5);
      if (intensity > 0.55 && Math.random() > 0.45) {
        this._tone(980 + Math.random() * 620, 0.06, 'sawtooth', v * 0.28, 720, 0.15);
      }
    }

    playRadioDecoy() {
      this._tone(1480, 0.65, 'sawtooth', 0.22, 620, 0.78);
      this._tone(2120, 0.45, 'square', 0.12, 920, 0.82);
      this._noiseBurst(0.72, 2200, 0.24, 1.1, 0.85);
    }

    playCanClank(pan = 0) {
      this._tone(1420, 0.08, 'triangle', 0.24, 980, 0.65, pan);
      this._noiseBurst(0.11, 2400, 0.20, 1.8, 0.68, pan);
      this._later(() => {
        this._tone(1820, 0.07, 'sine', 0.16, 1280, 0.62, pan);
        this._later(() => this._tone(1620, 0.06, 'triangle', 0.11, 1180, 0.58, pan), 110);
      }, 130);
    }

    playDoorCreak() {
      this._tone(195, 0.52, 'sawtooth', 0.075, 290, 0.58);
      this._later(() => this._tone(268, 0.34, 'triangle', 0.055, 215, 0.62), 180);
    }

    playCameraShutter() {
      this._noiseBurst(0.05, 3600, 0.32, 0.9, 0.22);
      this._tone(920, 0.04, 'square', 0.18, 280, 0.15);
      this._later(() => this._tone(640, 0.78, 'sine', 0.08, 3400, 0.35), 90);
    }

    playGhostTrainPass() {
      this._tone(42, 2.8, 'sawtooth', 0.28, 26, 0.92, -0.5);
      this._tone(74, 2.6, 'triangle', 0.22, 48, 0.9, 0.5);
      this._noiseBurst(2.9, 420, 0.32, 0.7, 0.95, 0);
      this._later(() => this._tone(360, 0.55, 'sawtooth', 0.18, 240, 0.85, -0.3), 450);
    }

    playHallucination() {
      const p = Math.random() > 0.5 ? 0.85 : -0.85;
      this._noiseBurst(0.18, 620, 0.09, 1.4, 0.88, p);
      this._later(() => this._tone(118, 0.22, 'sine', 0.07, 68, 0.9, p), 260);
    }

    playAchievement() {
      this._tone(523.2, 0.18, 'triangle', 0.16, null, 0.6);
      this._later(() => this._tone(659.2, 0.22, 'triangle', 0.16, null, 0.65), 110);
      this._later(() => this._tone(783.9, 0.32, 'sine', 0.18, null, 0.72), 220);
      this._later(() => this._tone(1046.5, 0.52, 'sine', 0.16, null, 0.78), 340);
    }

    playDoor(open = true) {
      // Heavy industrial pneumatic release + sliding metal
      this._noiseBurst(0.18, 2200, 0.16, 1.8, 0.4);
      this._noiseBurst(0.62, open ? 340 : 250, 0.26, 1.1, 0.65);
      this._tone(open ? 128 : 165, 0.58, 'sawtooth', 0.09, open ? 62 : 90, 0.55);
    }

    playLocked() {
      this._tone(162, 0.08, 'square', 0.14, 92, 0.25);
      setTimeout(() => this._tone(132, 0.11, 'square', 0.13, 72, 0.25), 95);
    }

    playPuzzleTick() {
      this._tone(760, 0.045, 'triangle', 0.14, 920, 0.15);
    }

    playPuzzleError() {
      this._tone(215, 0.24, 'sawtooth', 0.19, 118, 0.35);
      setTimeout(() => this._tone(175, 0.22, 'sawtooth', 0.16, 98, 0.35), 110);
    }

    playPuzzleSolve() {
      this._tone(440, 0.2, 'triangle', 0.18, null, 0.55);
      setTimeout(() => this._tone(554.3, 0.22, 'triangle', 0.18, null, 0.55), 110);
      setTimeout(() => this._tone(659.2, 0.38, 'sine', 0.2, null, 0.65), 220);
      setTimeout(() => this._tone(880, 0.55, 'sine', 0.18, null, 0.72), 340);
    }

    playAnnouncementChime() {
      // Classic echoing underground metro chime
      this._tone(523.2, 0.42, 'sine', 0.2, null, 0.85);
      setTimeout(() => this._tone(659.2, 0.48, 'sine', 0.18, null, 0.85), 280);
      setTimeout(() => this._tone(392.0, 0.72, 'sine', 0.16, null, 0.9), 620);
    }

    playEntityAlert() {
      // Chilling horror stinger + sub impact
      this._tone(64, 0.85, 'sine', 0.38, 28, 0.7);
      this._tone(155, 0.68, 'sawtooth', 0.26, 620, 0.85);
      this._tone(168, 0.65, 'triangle', 0.18, 740, 0.85);
      this._noiseBurst(0.55, 1150, 0.3, 1.5, 0.78);
    }

    /* Procedural Spatial Creature Voice Synthesis (NOT pre-recorded human MP3):
       Layers glottal low sawtooth, dual sweeping vowel formant bandpass filters,
       breathy whisper noise, metallic echo delay, and distance-based lowpass muffling. */
    playMonsterVoice(category = 'spot', proximity = 0.6, pan = 0) {
      if (!this.ctx || !this.enabled || this.activeVoices >= this.maxVoices - 1) return;
      const prox = Math.max(0.08, Math.min(1.0, proximity));
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const durMap = {
        first_sight: 2.35, spot: 1.45, approach: 1.85, chase: 1.65,
        player_hide: 2.15, lost: 1.95, zone_enter: 2.45, stage_end: 2.10
      };
      const dur = durMap[category] || 1.7;
      const isChase = category === 'chase';
      const isCalm = category === 'first_sight' || category === 'zone_enter' || category === 'lost' || category === 'player_hide';

      // Master distance-muffled voice bus
      const voiceGain = ctx.createGain();
      const baseVol = (0.14 + prox * 0.26) * (isChase ? 1.15 : 0.92);
      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.linearRampToValueAtTime(baseVol, now + 0.18);
      voiceGain.gain.setValueAtTime(baseVol * 0.86, now + dur * 0.65);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const muffle = ctx.createBiquadFilter();
      muffle.type = 'lowpass';
      muffle.frequency.setValueAtTime(420 + prox * 2380, now);
      muffle.Q.value = 1.2;

      // Subtle tunnel slapback echo
      const delay = ctx.createDelay(0.45);
      delay.delayTime.value = 0.17 + (1 - prox) * 0.14;
      const fb = ctx.createGain();
      fb.gain.value = 0.34;
      muffle.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(voiceGain);
      muffle.connect(voiceGain);

      // Glottal low sawtooth vocal cord carrier
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const fStart = isChase ? 86 : (isCalm ? 62 : 70);
      const fEnd = isChase ? 58 : (isCalm ? 48 : 52);
      osc.frequency.setValueAtTime(fStart, now);
      osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur);

      // Slow creepy pitch vibrato / warble
      const vib = ctx.createOscillator();
      vib.frequency.value = isChase ? 9.5 : 3.2;
      const vibG = ctx.createGain();
      vibG.gain.value = isChase ? 7.5 : 3.6;
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      // Dual sweeping vowel formant filters (F1 / F2)
      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.Q.value = 5.5;
      f1.frequency.setValueAtTime(isChase ? 520 : 340, now);
      f1.frequency.linearRampToValueAtTime(isChase ? 290 : 480, now + dur * 0.45);
      f1.frequency.linearRampToValueAtTime(240, now + dur);

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.Q.value = 6.2;
      f2.frequency.setValueAtTime(isChase ? 1180 : 880, now);
      f2.frequency.linearRampToValueAtTime(isChase ? 760 : 1240, now + dur * 0.55);
      f2.frequency.linearRampToValueAtTime(720, now + dur);

      const mix1 = ctx.createGain(); mix1.gain.value = 0.72;
      const mix2 = ctx.createGain(); mix2.gain.value = 0.46;
      osc.connect(f1); osc.connect(f2);
      f1.connect(mix1); f2.connect(mix2);
      mix1.connect(muffle); mix2.connect(muffle);

      this.activeVoices++;
      const out = this._connect(voiceGain, 0.78, pan);
      osc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        osc.disconnect(); vib.disconnect(); vibG.disconnect();
        f1.disconnect(); f2.disconnect(); mix1.disconnect(); mix2.disconnect();
        muffle.disconnect(); delay.disconnect(); fb.disconnect(); voiceGain.disconnect();
        if (out !== voiceGain) out.disconnect();
      };
      osc.start(now); vib.start(now);
      osc.stop(now + dur + 0.05); vib.stop(now + dur + 0.05);

      // Non-verbal breath / whisper / eerie metallic chuckle layer
      this._noiseBurst(dur * 0.85, isCalm ? 780 : 1260, 0.08 + prox * 0.14, 1.5, 0.78, pan);
      if (category === 'player_hide' || category === 'spot') {
        // Short sinister double exhale / muffled chuckle
        this._later(() => this._noiseBurst(0.14, 520, 0.09 + prox * 0.12, 2.4, 0.72, pan), 280);
        this._later(() => this._noiseBurst(0.16, 440, 0.08 + prox * 0.11, 2.2, 0.76, pan), 480);
      } else if (category === 'lost' || category === 'approach') {
        // Raspy deep breath inhale/exhale
        this._later(() => this._noiseBurst(0.55, 620, 0.07 + prox * 0.10, 1.2, 0.82, pan), 420);
      }
    }

    playHeartbeat(intensity = 0.5) {
      const vol = 0.18 + intensity * 0.34;
      this._tone(64, 0.14, 'sine', vol, 34, 0.15);
      setTimeout(() => this._tone(54, 0.18, 'sine', vol * 0.76, 30, 0.15), 180);
    }

    playEndingA() {
      this.setMood('endingA');
      this._tone(261.6, 3.2, 'triangle', 0.18, null, 0.85);
      this._tone(329.6, 3.4, 'sine', 0.16, null, 0.85);
      this._tone(392.0, 3.6, 'sine', 0.16, null, 0.9);
      this._tone(523.2, 3.8, 'triangle', 0.14, null, 0.9);
    }

    playEndingB() {
      this.setMood('endingB');
      this._tone(49.0, 3.6, 'sawtooth', 0.26, 32.7, 0.9);
      this._tone(98.0, 3.2, 'triangle', 0.18, 146.8, 0.9);
      this._noiseBurst(2.2, 420, 0.22, 1.4, 0.9);
    }

    updateProximity(dt, enemyDist, isChasing) {
      if (!this.ctx || !this.enabled) return;

      // Occasional ambient environmental story sounds
      this.envEventTimer -= dt;
      if (this.envEventTimer <= 0) {
        this.envEventTimer = 4.5 + Math.random() * 7.0;
        if (this.currentMood === 'tunnel' || this.currentMood === 'station') {
          if (Math.random() > 0.42) this._playWaterDrip();
          else this._playDistantMetalGroan();
        } else if (this.currentMood === 'street') {
          if (Math.random() > 0.35) this._noiseBurst(0.45, 920 + Math.random() * 680, 0.04, 0.7, 0.72, (Math.random() - 0.5) * 1.4);
          else this._playDistantMetalGroan();
        } else if (this.currentMood === 'building' || this.currentMood === 'lab' || this.currentMood === 'final') {
          this._playDistantMetalGroan();
        }
      }

      if (enemyDist > 16.5) return;
      const intensity = Math.max(0, Math.min(1, 1 - enemyDist / 16.5));
      const interval = Math.max(0.38, 1.32 - intensity * 0.9 - (isChasing ? 0.14 : 0));
      this.heartbeatTimer += dt;
      if (this.heartbeatTimer >= interval) {
        this.heartbeatTimer = 0;
        this.playHeartbeat(intensity);
      }
    }
  }

  global.SoundEngine = SoundEngine;
})(window);
