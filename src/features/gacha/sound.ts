/** Nhạc và tiếng động tự soạn bằng Web Audio, chép từ prototype/rungrinh.html. */
import type { Tier } from '../../lib/catalog';

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Nhạc nền 8 nhịp, Đô trưởng, mỗi ô là một móc đơn (số MIDI, 0 là nghỉ). */
// prettier-ignore
const MELODY = [
  76, 0, 79, 0, 81, 79, 76, 0, 72, 0, 76, 0, 74, 72, 69, 0,
  69, 72, 0, 77, 0, 76, 72, 0, 74, 0, 71, 74, 79, 0, 0, 0,
  76, 76, 0, 79, 0, 84, 0, 79, 83, 0, 79, 0, 76, 0, 79, 0,
  81, 0, 77, 81, 0, 79, 77, 0, 76, 74, 0, 71, 72, 0, 0, 0,
];
const HOME_CHORD = [48, 60, 64, 67];
const CHORDS = [
  HOME_CHORD,
  [45, 60, 64, 69],
  [41, 60, 65, 69],
  [43, 59, 62, 67],
  HOME_CHORD,
  [40, 59, 64, 67],
  [41, 60, 65, 69],
  [43, 59, 62, 67],
];
const STEP = 0.235;

/** [nốt MIDI, giây] */
const FANFARES: Record<Tier, [number, number][]> = {
  blue: [
    [67, 0],
    [64, 0.16],
    [60, 0.32],
  ],
  purple: [
    [67, 0],
    [72, 0.1],
    [76, 0.2],
    [79, 0.3],
  ],
  gold: [
    [67, 0],
    [67, 0.11],
    [72, 0.22],
    [76, 0.33],
    [79, 0.44],
    [84, 0.58],
  ],
  rainbow: [
    [67, 0],
    [72, 0.12],
    [76, 0.24],
    [79, 0.36],
    [84, 0.5],
    [81, 0.74],
    [84, 0.86],
    [88, 1],
    [86, 1.24],
    [88, 1.36],
    [91, 1.5],
    [96, 1.75],
  ],
};

/** Hợp âm báo nhỏ khi hiện món. */
const CHIMES: Record<Tier, number[]> = {
  blue: [523, 587],
  purple: [523, 659, 784],
  gold: [523, 659, 784, 1047],
  rainbow: [523, 659, 784, 988, 1175, 1319, 1568],
};

interface Audio {
  context: AudioContext;
  out: AudioNode;
  music: GainNode;
  noise: AudioBuffer;
}

function openAudio(): Audio {
  const context = new AudioContext();
  const out = context.createDynamicsCompressor();
  out.connect(context.destination);
  const music = context.createGain();
  music.gain.value = 0.8;
  music.connect(out);
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return { context, out, music, noise };
}

/** Chỉ tạo AudioContext khi bật, vì trình duyệt đòi một cú chạm trước. */
export function createSound() {
  let audio: Audio | null = null;
  let on = false;
  let timer = 0;
  let beat = 0;
  let nextBeat = 0;

  /** Chạy `play` với mốc thời gian bắt đầu, bỏ qua khi đang tắt tiếng. */
  const at = (delay: number, play: (audio: Audio, start: number) => void) => {
    if (on && audio) play(audio, audio.context.currentTime + delay);
  };

  function note(
    { context, out }: Audio,
    frequency: number,
    start: number,
    length: number,
    volume: number,
    type: OscillatorType,
    slideTo?: number,
    to: AudioNode = out,
  ) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain).connect(to);
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  }

  function hiss(
    { context, out, noise }: Audio,
    start: number,
    length: number,
    volume: number,
    frequency: number,
    q = 1,
    to: AudioNode = out,
  ) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = q;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter).connect(gain).connect(to);
    source.start(start, Math.random() * 0.5, length + 0.02);
  }

  /** Xếp trước các nốt nhạc nền trong 0,25 giây tới. */
  function band() {
    if (!on || !audio || audio.context.state !== 'running') return;
    const { context, music } = audio;
    if (nextBeat < context.currentTime) nextBeat = context.currentTime + 0.06;
    while (nextBeat < context.currentTime + 0.25) {
      const b = beat % 64;
      const k = b % 8;
      const chord = CHORDS[b >> 3] ?? HOME_CHORD;
      const start = nextBeat + (b % 2 ? STEP * 0.14 : 0);
      const melody = MELODY[b] ?? 0;
      const ending = b > 59;
      if (melody) {
        note(audio, hz(melody), start, 0.34, 0.13, 'triangle', undefined, music);
        note(audio, hz(melody + 12), start, 0.16, 0.035, 'sine', undefined, music);
      }
      if (beat % 128 >= 64 && melody && k % 4 === 0) {
        note(audio, hz(melody + 12), start + STEP, 0.3, 0.04, 'sine', undefined, music);
      }
      if (k === 0 || k === 4) {
        const bass = ending ? 48 : (chord[0] ?? 48) + (k === 4 ? 7 : 0);
        note(audio, hz(bass), start, 0.36, 0.2, 'triangle', undefined, music);
        note(audio, 110, start, 0.09, 0.16, 'sine', 50, music);
      }
      if (k === 2 || k === 6 || k === 7) {
        for (const [i, midi] of (ending ? HOME_CHORD : chord).slice(1).entries()) {
          note(audio, hz(midi), start + i * 0.012, 0.16, 0.045, 'square', undefined, music);
        }
      }
      hiss(audio, start, 0.04, b % 2 ? 0.035 : 0.06, 7000, 1, music);
      if (k === 2 || k === 6) hiss(audio, start, 0.09, 0.13, 1900, 0.8, music);
      beat++;
      nextBeat += STEP;
    }
  }

  const tone = (frequencies: number[], gap = 0.09, volume = 0.11) =>
    at(0.01, (a, start) => {
      for (const [i, frequency] of frequencies.entries()) {
        note(a, frequency, start + i * gap, 0.4, volume, 'triangle');
        note(a, frequency * 2, start + i * gap, 0.25, volume * 0.3, 'sine');
      }
    });

  const onVisibility = () => {
    if (!on || !audio) return;
    void (document.hidden ? audio.context.suspend() : audio.context.resume());
  };
  document.addEventListener('visibilitychange', onVisibility);

  /** Nhỏ nhạc nền khi sôi và hiện món, to lại ở tổng kết. */
  const duck = (volume: number, seconds = 0.15) =>
    audio?.music.gain.setTargetAtTime(volume, audio.context.currentTime, seconds);

  const turnOff = () => {
    on = false;
    window.clearInterval(timer);
  };

  return {
    setOn(value: boolean) {
      if (value === on) return;
      if (!value) {
        turnOff();
        void audio?.context.suspend();
        return;
      }
      on = true;
      audio ??= openAudio();
      void audio.context.resume();
      beat = 0;
      nextBeat = 0;
      timer = window.setInterval(band, 50);
      duck(0.8);
    },
    close() {
      turnOff();
      document.removeEventListener('visibilitychange', onVisibility);
      void audio?.context.close();
      audio = null;
    },
    duck,
    start: () => tone([392, 494], 0.1),
    secondBoil: () => tone([784, 1047, 1319, 1568], 0.06),
    chime: (tier: Tier) =>
      tone(
        CHIMES[tier].map((frequency) => frequency * 1.5),
        0.07,
      ),
    bubble: () =>
      at(0.01, (a, start) => {
        const frequency = 220 + Math.random() * 320;
        note(a, frequency, start, 0.09, 0.09, 'sine', frequency * 2.1);
      }),
    /** Trống dồn khi sôi lăn tăn. */
    roll: () =>
      at(0.02, (a, start) => {
        for (let i = 0; i < 16; i++) {
          const u = i / 16;
          const hit = start + 1.2 * (1 - (1 - u) ** 1.35);
          note(a, 120 + u * 90, hit, 0.09, 0.06 + u * 0.14, 'sine', 60);
          hiss(a, hit, 0.05, 0.03 + u * 0.09, 1500);
        }
        note(a, 260, start, 1.15, 0.05, 'triangle', 880);
      }),
    /** Nồi trào, càng to khi `power` càng cao. */
    splash: (power: number) =>
      at(0.01, (a, start) => {
        hiss(a, start, 0.5 + power * 0.35, 0.3 + power * 0.07, 900 + power * 300, 0.6);
        note(a, 90, start, 0.3, 0.3, 'sine', 40);
      }),
    step: () =>
      at(0.01, (a, start) => {
        note(a, 150, start, 0.07, 0.14, 'sine', 80);
        hiss(a, start, 0.05, 0.1, 3000);
      }),
    pop: (k: number) =>
      at(0.01, (a, start) => note(a, 330 + k * 90, start, 0.16, 0.13, 'triangle', 700 + k * 160)),
    whoosh: () =>
      at(0.01, (a, start) => {
        note(a, 200, start, 1, 0.1, 'triangle', 2400);
        note(a, 70, start, 0.8, 0.22, 'sawtooth', 180);
        for (let i = 0; i < 8; i++) {
          hiss(a, start + i * 0.11, 0.24, 0.26 - i * 0.025, 700 + i * 500, 0.7);
        }
      }),
    fanfare: (tier: Tier) =>
      at(0.06, (a, start) => {
        const notes = FANFARES[tier];
        for (const [i, [midi, delay]] of notes.entries()) {
          const length = i === notes.length - 1 ? 0.9 : 0.22;
          note(a, hz(midi), start + delay, length, 0.16, 'triangle');
          if (tier === 'gold' || tier === 'rainbow') {
            note(a, hz(midi - 12), start + delay, length, 0.05, 'sawtooth');
            note(a, hz(midi + 7), start + delay, length, 0.05, 'triangle');
          }
        }
      }),
  };
}

export type Sound = ReturnType<typeof createSound>;
