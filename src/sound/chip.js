// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// A bad sound chip, on purpose. The consoles of the 1970s made a note by dividing one fixed number by
// a whole number from 1 to 32. So most notes didn't exist, and a tune was played on the nearest ones.

const CLOCK = 5240;
const LARGEST_DIVISOR = 32;
const SLIDE_STEPS = 8;
const VOLUME = 0.11;

function nearestFrequency(wanted) {
  const divisor = Math.max(1, Math.min(LARGEST_DIVISOR, Math.round(CLOCK / wanted)));
  return CLOCK / divisor;
}

/** The frequency of a MIDI note number, where 69 is the A that orchestras tune to. */
export function frequencyOf(note) {
  return 440 * 2 ** ((note - 69) / 12);
}

/** Everything here is scheduled, in seconds on the audio clock, and not played at once. */
export class Chip {
  constructor(AudioContext) {
    this.audio = new AudioContext();
    this.output = this.audio.createGain();
    this.output.gain.value = VOLUME;
    this.output.connect(this.audio.destination);
    this.static = this.#makeStatic();
  }

  get now() {
    return this.audio.currentTime;
  }

  /** A square beep. With `to`, it slides there, in steps: the chip had no other way to slide. */
  beep(frequency, start, length, loudness = 1, to = frequency) {
    const oscillator = this.audio.createOscillator();
    oscillator.type = 'square';
    const steps = to === frequency ? 1 : SLIDE_STEPS;
    for (let step = 0; step < steps; step++) {
      const wanted = frequency + ((to - frequency) * step) / Math.max(1, steps - 1);
      const time = start + (length * step) / steps;
      oscillator.frequency.setValueAtTime(nearestFrequency(wanted), time);
    }

    const volume = this.audio.createGain();
    volume.gain.setValueAtTime(loudness, start);
    volume.gain.setValueAtTime(loudness * 0.5, start + length * 0.6);
    volume.gain.setValueAtTime(0, start + length);
    oscillator.connect(volume).connect(this.output);
    oscillator.start(start);
    oscillator.stop(start + length + 0.01);
  }

  noise(start, length, loudness = 0.7) {
    const source = this.audio.createBufferSource();
    source.buffer = this.static;
    source.loop = true;
    const volume = this.audio.createGain();
    volume.gain.setValueAtTime(loudness, start);
    volume.gain.setValueAtTime(0, start + length);
    source.connect(volume).connect(this.output);
    source.start(start);
    source.stop(start + length);
  }

  /** Half a second of noise. Each value is held for nine samples, which makes it coarse. */
  #makeStatic() {
    const { sampleRate } = this.audio;
    const buffer = this.audio.createBuffer(1, sampleRate / 2, sampleRate);
    const samples = buffer.getChannelData(0);
    let value = 1;
    for (let index = 0; index < samples.length; index++) {
      if (index % 9 === 0) value = Math.random() < 0.5 ? -1 : 1;
      samples[index] = value;
    }
    return buffer;
  }
}
