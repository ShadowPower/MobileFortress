'use strict';
const Sound = (() => {
  let ctx,
    master,
    music,
    sfx,
    noise,
    mode = 'menu',
    zone = 0,
    boss = false,
    surge = false,
    tick = 0,
    next = 0,
    active = true;
  let settings = { music: 42, sfx: 64, mute: false };
  function init() {
    if (!window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createDynamicsCompressor();
      master.threshold.value = -15;
      master.ratio.value = 7;
      master.connect(ctx.destination);
      music = ctx.createGain();
      music.connect(master);
      sfx = ctx.createGain();
      sfx.connect(master);
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.65, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      next = ctx.currentTime + 0.03;
      mix(settings);
      setInterval(schedule, 38);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function mix(s) {
    settings = s;
    if (!ctx) return;
    const val = settings.mute || !active ? 0 : 0.01;
    music.gain.setTargetAtTime(val * s.music, ctx.currentTime, 0.035);
    sfx.gain.setTargetAtTime(val * s.sfx, ctx.currentTime, 0.02);
  }
  function note(hz, end, dur, vol, type, offset = 0, bus = sfx) {
    if (!ctx || !active || settings.mute) return;
    const t = ctx.currentTime + offset,
      amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    amp.connect(bus);
    let src, freq;
    if (type === 'noise') {
      src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      src.connect(filter);
      filter.connect(amp);
      freq = filter.frequency;
    } else {
      src = ctx.createOscillator();
      src.type = type;
      src.connect(amp);
      freq = src.frequency;
    }
    freq.setValueAtTime(hz, t);
    freq.exponentialRampToValueAtTime(end, t + dur);
    src.start(t);
    src.stop(t + dur + 0.01);
  }
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const theme = [
    76, 79, 81, 83, 84, 83, 81, 79, 76, 72, 74, 76, 79, 0, 74, 0, 76, 79, 81, 83, 86, 84, 83, 79, 81, 79, 76, 74,
    72, 0, 74, 0,
  ];
  const bridge = [
    81, 84, 88, 86, 84, 79, 76, 0, 77, 81, 84, 81, 79, 83, 86, 0, 84, 83, 81, 76, 79, 76, 74, 72, 69, 72, 76, 77,
    74, 79, 83, 0,
  ];
  const showdown = [
    69, 76, 81, 79, 77, 76, 72, 0, 74, 77, 81, 84, 83, 79, 76, 0, 69, 72, 76, 81, 84, 81, 77, 76, 74, 76, 77, 81,
    83, 80, 76, 0,
  ];
  const harmonies = [
    [48, 43, 45, 41, 48, 47, 41, 43],
    [45, 48, 41, 43, 45, 40, 41, 43],
    [45, 41, 38, 40, 45, 41, 38, 40],
  ];
  const motifs = {
    '01': [72, 79, 84],
    '02': [71, 79, 83],
    '03': [64, 69, 76],
    '04': [72, 67, 60],
    12: [79, 86, 91],
    13: [76, 81, 88],
    14: [88, 84, 81],
    23: [76, 83, 86],
    24: [69, 76, 83],
    34: [76, 72, 57],
  };
  function schedule() {
    if (!ctx || ctx.state !== 'running') return;
    if (next < ctx.currentTime) next = ctx.currentTime + 0.02;
    while (next < ctx.currentTime + 0.12) {
      const battle = mode === 'battle',
        dt = 60 / (battle ? (boss ? 161 : 148 + zone * 2) : 116) / 2,
        k = tick % 8,
        bar = Math.floor(tick / 8) % 8,
        at = next - ctx.currentTime;
      const section = boss ? 2 : (zone + Math.floor(tick / 64)) % 2;
      const transpose = [0, 2, -3, -5, 0, 3][zone];
      const root = harmonies[section][bar] + transpose;
      if (mode !== 'pause') {
        const melody = [theme, bridge, showdown][section][(tick >> 1) % 32];
        const lead = melody + transpose;
        if (melody && tick % 2 === 0) {
          note(hz(lead), hz(lead), dt * 2.4, 0.073, 'square', at, music);
          note(hz(lead + 12), hz(lead + 12), dt * 2, 0.047, 'triangle', at + 0.065, music);
        }
        if (k % 2 === 0 || battle) {
          let n = root + (k % 2 === 0 ? 0 : 12);
          note(hz(n), hz(n), dt * 1.8, 0.19, 'triangle', at, music);
        }
        const arp = root + [12, 19, 24, 19, 12, 19, 24, 31][k];
        note(hz(arp), hz(arp), dt * 1.45, 0.038, 'square', at, music);
        if (surge) note(hz(arp + 12), hz(arp + 12), dt * 0.85, 0.065, 'triangle', at + dt * 0.5, music);
        if (boss && k % 2 === 0) note(hz(root - 12), hz(root - 12), dt * 2, 0.09, 'sawtooth', at, music);
        if (k % 4 === 0 || (battle && k === 3)) note(148, 42, 0.19, 0.24, 'sine', at, music);
        if (k % 4 === 2) note(4200, 380, 0.15, 0.09, 'noise', at, music);
        if (battle || k % 2 === 1) note(8500, 4800, 0.044, 0.036, 'noise', at, music);
      }
      next += dt;
      tick++;
    }
  }
  const last = {};
  function play(key, id) {
    if (!ctx || settings.mute || !active) return;
    if (ctx.currentTime - last[key] < (key === 'shot' ? 0.056 : key === 'react' ? 0.14 : 0.07)) return;
    last[key] = ctx.currentTime;
    const chord = (notes, gap = 0.07, wave = 'square') =>
      notes.forEach((n, i) => note(hz(n), hz(n), 0.34, 0.105, wave, gap * i));
    switch (key) {
      case 'tap':
        note(700, 1100, 0.083, 0.09, 'square');
        break;
      case 'buy':
        chord([76, 79, 84]);
        break;
      case 'start':
        chord([60, 64, 67, 72, 76, 79]);
        break;
      case 'wave':
        chord([55, 60, 67], 0.12);
        break;
      case 'elite':
        chord([69, 76], 0.075, 'triangle');
        break;
      case 'boss':
      case 'rage':
        note(210, 42, 0.65, 0.36, 'triangle');
        chord([57, 60, 64, 69], 0.09, 'square');
        break;
      case 'warn':
        chord([55, 54, 55, 54], 0.135, 'sawtooth');
        break;
      case 'flank':
        note(660, 880, 0.14, 0.115, 'square');
        note(880, 1175, 0.18, 0.115, 'square', 0.16);
        break;
      case 'shot':
        if (id < 2) {
          note(680, 122, 0.103, 0.079, 'square');
          note(1800, 460, 0.08, 0.085, 'noise');
        } else if (id >= 8) note(1400, 65, 0.28, 0.105, 'sawtooth');
        else {
          note(156, 37, 0.25, 0.26, 'triangle');
          note(2200, 115, 0.22, 0.19, 'noise');
        }
        break;
      case 'impact':
        note(930, 95, 0.11, 0.095, 'noise');
        break;
      case 'react':
        note(120, 35, 0.24, 0.22, 'sine');
        note(3400, 100, 0.2, 0.085, 'noise');
        chord(
          (motifs[id] || motifs['01']).map((n) => n + [0, 2, -3, -5, 0, 3][zone]),
          0.041,
          'triangle'
        );
        break;
      case 'shatter':
        note(5100, 380, 0.18, 0.12, 'noise');
        chord([84, 91], 0.042, 'triangle');
        break;
      case 'chain':
        chord([76, 81, 88], 0.046, 'triangle');
        break;
      case 'pop':
        note(330 + Math.random() * 110, 1020, 0.15, 0.13, 'sine');
        break;
      case 'hurt':
        note(190, 38, 0.28, 0.19, 'sawtooth');
        note(900, 70, 0.34, 0.22, 'noise');
        break;
      case 'star':
        note(1570, 280, 0.36, 0.125, 'sine');
        break;
      case 'meteor':
        note(145, 25, 0.52, 0.42, 'sine');
        note(4200, 80, 0.44, 0.3, 'noise');
        chord([79, 83, 86], 0.04, 'triangle');
        break;
      case 'burst':
      case 'break':
        chord([64, 67, 71, 76, 79, 83, 88], 0.038);
        break;
      case 'loss':
        chord([64, 63, 59, 55, 52, 48], 0.21, 'triangle');
        break;
      case 'win':
        chord([60, 64, 67, 72, 76, 79, 84, 83, 79, 81, 83, 84], 0.13);
        [48, 55, 53, 55, 60].forEach((n, i) => note(hz(n), hz(n), 0.6, 0.22, 'triangle', i * 0.34));
        break;
      case 'clear':
        chord([67, 72, 76, 79, 84, 79, 84], 0.1);
        break;
    }
  }
  document.addEventListener('visibilitychange', () => {
    active = !document.hidden;
    mix(settings);
  });
  function setMode(m, wave = 1, burst = false) {
    const nextZone = Math.floor((wave - 1) / 4) % 6,
      showdown = m === 'battle' && wave % 4 === 0;
    if (nextZone !== zone || (boss !== showdown && m !== 'pause')) tick = 0;
    mode = m;
    zone = nextZone;
    if (m !== 'pause') boss = showdown;
    surge = burst;
  }
  return { init, play, mix, setMode };
})();
