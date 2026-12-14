const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../src/engine.js');
const advance = (g, t) => {
  for (let i = 0; i < Math.round(t * 60); i++) F.step(g, 1 / 60);
};
test('6x3 deck, adjacent bonuses, swaps, incompatible zones', () => {
  const g = F.start(),
    u = F.slot(g, 3, 1),
    v = F.slot(g, 4, 1);
  assert.equal(F.bonus(g, u), 0.15);
  assert.ok(!F.move(g, u, 0, 2));
  assert.ok(!F.build(g, 4, 0, 'well'));
  assert.ok(!F.build(g, 0, 0, 'rail'));
  assert.ok(!F.build(g, 4, 1, 'cannon'));
  assert.ok(F.move(g, u, 4, 1));
  assert.equal(F.slot(g, 3, 1), v);
  assert.equal(F.bonus(g, u), 0);
  assert.ok(F.build(g, 4, 2, 'rail'));
  assert.ok(!F.build(g, 3, 2, 'rail'));
});
test('rear shop previews always include both well channels and never spend parts', () => {
  for (const kit of [0, 1, 2]) {
    const g = F.start(3, kit);
    const before = structuredClone(g);
    const preview = F.prepareUnit(g, 0, 0, 'well');
    assert.deepEqual(g, before);
    assert.deepEqual(preview.pair, F.kits[kit].slice(1, 3));
    assert.ok(F.build(g, 0, 0, 'well'));
    assert.deepEqual(F.slot(g, 0, 0).pair, preview.pair);
    assert.notEqual(F.slot(g, 0, 0).pair, preview.pair);
  }
  const g = F.start(4);
  g.units = [];
  g.cash = 0;
  assert.deepEqual(F.prepareUnit(g, 0, 0, 'well').pair, [0, 1]);
});
test('both expansion routes preserve units, cap at 72 and exclude capped cards', () => {
  const g = F.start(1);
  g.cash = 1600;
  assert.ok(F.extend(g, 'wide'));
  const n = g.cash;
  g.phase = 'reward';
  g.choices = ['wide'];
  F.reward(g, 'wide');
  assert.equal(g.cash, n);
  for (const k of ['deep', 'wide', 'deep', 'deep']) assert.ok(F.extend(g, k));
  assert.equal(g.rows * g.cols, 72);
  for (const k of ['wide', 'deep']) assert.ok(!F.extend(g, k));
  for (const u of g.units) assert.ok(F.valid(g, u.c, u.r, u.kind));
  F.offer(g);
  assert.ok(!g.choices.some((k) => ['wide', 'deep'].includes(k)));
  assert.equal(new Set(g.choices).size, 3);
});
test('factory automatically fills shortest reserve and switches on loadout change', () => {
  const g = F.start();
  g.ammo.fill(0);
  const fast = F.slot(g, 3, 1);
  fast.ammo = 1;
  assert.equal(F.demand(g)[0].i, 1);
  advance(g, 2);
  assert.ok(g.ammo[1] > g.ammo[2] && g.ammo[2] > 0);
  assert.equal(g.ammo[0], 0);
  fast.ammo = 0;
  const old = g.ammo[1];
  advance(g, 2);
  assert.equal(g.ammo[1], old);
  assert.ok(g.ammo[0] > 0);
});
test('all 10 reactions are reachable and supply charge', () => {
  for (const [key, [name]] of Object.entries(F.mixtures)) {
    const g = F.start();
    g.wave = 8;
    F.fight(g);
    g.queue = [{ at: 0, kind: 'queen', row: 1 }];
    advance(g, 0.05);
    const f = g.foes[0];
    f.x = 420;
    f.el = +key[0];
    f.linger = 2;
    g.shots.push({ a: 0, el: +key[1], t: 0, duration: 0.01, id: f.id, d: 9 });
    g.clock = 1;
    advance(g, 0.04);
    assert.ok(
      g.events.some((e) => e.type === 'react' && e.name === name),
      key
    );
    assert.ok(g.charge > 0);
  }
});
test('star interrupts boss cast, no cost during overdrive, idle run ends', () => {
  const g = F.start();
  g.wave = 4;
  F.fight(g);
  g.queue = [{ at: 0, kind: 'crown', row: 1 }];
  advance(g, 0.1);
  const f = g.foes[0];
  f.x = 455;
  f.cast = 1;
  g.charge = 100;
  assert.ok(F.burst(g));
  g.units = g.units.filter(F.isGun);
  const stock = g.ammo.slice();
  F.star(g, f.x, f.y);
  advance(g, 0.5);
  assert.deepEqual(g.ammo, stock);
  assert.ok(g.events.some((e) => e.type === 'break'));
  g.units = [];
  advance(g, 90);
  assert.equal(g.phase, 'loss');
  assert.equal(g.hp, 0);
});
test('movement stops, reaction starter clears, next wave resumes and cards reroll', () => {
  const g = F.start(8);
  advance(g, 8);
  const x = g.travel;
  assert.equal(g.phase, 'battle');
  advance(g, 40);
  assert.equal(g.travel, x);
  assert.equal(g.phase, 'reward');
  assert.ok(g.react);
  const before = g.choices;
  F.offer(g, true);
  assert.ok(before.every((k) => !g.choices.includes(k)));
  F.reward(g, g.choices[0]);
  advance(g, 0.5);
  assert.ok(g.travel > x);
  assert.equal(g.wave, 2);
});
test('all stages and endless mode, elite sizing and bounded difficulty', () => {
  const g = F.start(0);
  for (let w = 1; w <= F.finalWave + 2; w++) {
    F.fight(g);
    assert.ok(g.queue.every((q) => F.enemies[q.kind]));
    assert.equal(g.queue.filter((q) => F.enemies[q.kind][5] === 2).length, w % 4 === 0 ? 1 : 0);
    if (w >= 3) {
      const elite = g.queue.find((q) => q.elite);
      elite.at = 0;
      g.queue = [elite];
      advance(g, 0.05);
      assert.equal(g.foes[0].size, 1);
    }
    g.foes = [];
    g.queue = [];
    advance(g, 0.05);
    if (w === 24) {
      assert.equal(g.phase, 'win');
      g.phase = 'reward';
    }
    assert.equal(g.phase, 'reward');
    assert.ok(Math.abs(g.pressure) <= 18);
    F.reward(g, g.choices[0]);
  }
});
test('flanks start on wave six after two easy clears and back off after damage', () => {
  const g = F.start(19);
  const clear = (damage = 0) => {
    F.fight(g);
    g.queue = [];
    g.damageTaken = damage;
    F.step(g, 1 / 60);
    assert.equal(g.phase, 'reward');
    F.reward(g, g.choices[0]);
    return g.flank;
  };
  for (let wave = 1; wave < 5; wave++) assert.equal(clear(), false);
  assert.equal(clear(), true);
  assert.equal(g.wave, 6);
  assert.equal(clear(g.max * 0.12), false);
  assert.equal(clear(), false);
  assert.equal(clear(), true);
  g.hp = g.max * 0.6;
  assert.equal(clear(), false);
  g.hp = g.max;
  g.pressure = 0;
  assert.equal(clear(), false);
});

test('flanks pair ordinary enemies on outer lanes without altering the wave roster or rewards', () => {
  for (const wave of [6, 8, 12, 13, 16, 23, 24, 28]) {
    for (const route of ['', 'swarm', 'prism']) {
      const a = F.start(89, 0, true);
      a.wave = wave;
      a.route = route;
      const b = structuredClone(a);
      b.flank = true;
      for (const g of [a, b]) {
        F.fight(g);
        F.offer(g);
      }
      assert.equal(a.flankAt, null);
      assert.deepEqual(a.choices, b.choices);
      assert.equal(a.total, b.total);
      const roster = (g) => g.queue.map((q) => q.kind).sort();
      const leaders = (g) => g.queue.filter((q) => q.elite || F.enemies[q.kind][5] === 2);
      assert.deepEqual(roster(a), roster(b));
      assert.deepEqual(leaders(a), leaders(b));
      assert.ok(b.queue.every((q, i, list) => i === 0 || q.at >= list[i - 1].at));
      const group = b.queue.filter((q) => q.flank);
      assert.equal(group.length, wave >= 13 ? 4 : 2);
      group.forEach((q, i) => {
        assert.ok(q.guarded);
        assert.equal(q.row, i % 2 ? b.rows - 1 : 0);
        assert.equal(q.at, b.flankAt + Math.floor(i / 2) * 1.25);
      });
    }
  }
});

test('flank warning survives reload and expanded decks, sounds once and allows shield breaks', () => {
  const g = F.start(24);
  g.wave = 13;
  g.flank = true;
  g.units = [];
  F.fight(g);
  g.queue = g.queue.filter((q) => q.flank);
  advance(g, g.flankAt - 2.1);
  assert.ok(!F.flankWarning(g));
  advance(g, 0.2);
  assert.ok(F.flankWarning(g));
  assert.equal(g.events.filter((e) => e.type === 'flank').length, 1);
  g.events.length = 0;
  const h = F.restore(JSON.parse(JSON.stringify(g)));
  assert.ok(F.flankWarning(h));
  assert.ok(F.extend(h, 'deep'));
  advance(h, 2.1);
  assert.deepEqual(
    h.foes.map((f) => f.row),
    [0, 3]
  );
  assert.ok(h.foes.every((f) => f.shield && f.rush));
  const first = h.foes[0];
  assert.ok(F.star(h, first.x, first.y));
  advance(h, 0.5);
  assert.equal(first.shield, false);
  assert.ok(F.flankWarning(h));
  advance(h, 1.2);
  assert.ok(!F.flankWarning(h));
  assert.equal(h.foes.length, 4);
  assert.ok(!h.events.some((e) => e.type === 'flank'));
});

test('later bosses prepare sooner without shortening the interrupt window', () => {
  for (const wave of [4, 8, 12, 24]) {
    const g = F.start(0);
    g.wave = wave;
    g.units = [];
    F.fight(g);
    g.queue = [{ at: 0, kind: F.level(g)[2], row: 1 }];
    advance(g, wave === 4 ? 3.4 : 2.45);
    const boss = g.foes[0];
    assert.equal(boss.cast, 0);
    advance(g, 0.1);
    assert.equal(boss.windup, 2.4);
    assert.ok(F.quickStar(g));
    advance(g, 0.4);
    assert.equal(g.log.breaks, 1);
    boss.hp = boss.max * 0.49;
    advance(g, wave < 12 ? 2.1 : 1.4);
    assert.equal(boss.cast, 0);
    advance(g, 0.2);
    assert.equal(boss.windup, 2);
  }
});

test('save data roundtrips in flight with no circular references', () => {
  const g = F.start();
  F.fight(g);
  for (let i = 0; i < 400 && !g.shots.length; i++) advance(g, 1 / 60);
  assert.ok(g.shots.length);
  const restored = JSON.parse(JSON.stringify(g));
  advance(restored, 35);
  assert.equal(restored.phase, 'reward');
});

test('starter kits feed both guns and new gun matches a produced element', () => {
  for (let kit = 0; kit < F.kits.length; kit++) {
    const g = F.start(137, kit);
    const well = g.units.find((u) => u.kind === 'well');
    const pair = g.units
      .filter(F.isGun)
      .map((u) => u.el)
      .sort();
    assert.deepEqual(pair, well.pair.slice().sort());
    assert.equal(F.mixtures[pair.join('')][0], F.kits[kit][3]);
    assert.ok(F.build(g, 5, 2, 'rail'));
    assert.ok(well.pair.includes(F.slot(g, 5, 2).el));
    const s = F.supplyRates(g);
    assert.ok(s.use > s.made);
    assert.ok(Math.abs(s.use - F.demand(g).reduce((n, v) => n + v.rate, 0)) < 1e-8);
    assert.ok(Math.abs(s.rates.reduce((n, v) => n + v.use, 0) - s.use) < 1e-8);
  }
});

test('a continually empty high-rate ammo type cannot starve another', () => {
  const g = F.start(3);
  g.ammo.fill(0);
  const produced = [];
  for (let j = 0; j < 300; j++) {
    F.step(g, 1 / 60);
    const i = g.ammo.indexOf(1);
    if (i >= 0) {
      produced.push(i);
      g.ammo[i] = 0;
    }
  }
  assert.deepEqual(produced.slice(0, 6), [0, 2, 0, 2, 0, 2]);
});

test('adjacent seeds vary the first card, paid redraw is bounded, relics are unique', () => {
  const seen = new Set();
  for (let i = 0; i < 32; i++) {
    const g = F.start(i);
    F.offer(g);
    seen.add(g.choices[0]);
    g.phase = 'reward';
    g.wave = 4;
    F.offer(g);
    const first = g.choices.slice();
    assert.ok(F.relics.includes(first[0]));
    const cash = g.cash;
    assert.ok(F.reroll(g));
    assert.ok(g.choices.every((k) => !first.includes(k)));
    assert.equal(g.cash, cash);
    assert.ok(F.reroll(g));
    assert.equal(g.cash, cash - 65);
    assert.ok(!F.reroll(g));
    const chosen = g.choices[0];
    F.reward(g, chosen);
    assert.equal(g.buff[chosen], 1);
    g.wave = 8;
    F.offer(g);
    assert.ok(!g.choices.includes(chosen));
  }
  assert.ok(seen.size > 8);
});

test('five detours rotate once, persist across saves and pay exactly four times', () => {
  const g = F.start(9);
  const ids = new Set();
  for (let i = 1; i <= 5; i++) {
    g.wave = i * 4;
    ids.add(F.routeOffer(g));
  }
  assert.equal(ids.size, 5);
  g.wave = 4;
  g.phase = 'reward';
  F.offer(g);
  const id = F.routeOffer(g);
  F.reward(g, g.choices[0], true);
  const h = F.restore(JSON.parse(JSON.stringify(g)));
  for (let wave = 5; wave <= 8; wave++) {
    assert.equal(h.route, id);
    F.fight(h);
    h.queue = [];
    const cash = h.cash;
    F.step(h, 1 / 60);
    assert.ok(h.cash - cash >= 45 + 3 * wave + 45);
    assert.equal(h.history[0].route, id);
    F.reward(h, h.choices[0]);
  }
  assert.equal(h.medals, 1);
  assert.equal(h.route, '');
  assert.equal(F.payout(h), 45 + 3 * 9);
});

function encounter(kinds, hard = false) {
  const g = F.start(5, 0, hard);
  g.units = [];
  g.wave = 12;
  F.fight(g);
  g.queue = kinds.map((kind) => ({ at: 0, kind, row: 1, elite: false }));
  g.total = kinds.length;
  F.step(g, 1 / 60);
  for (const f of g.foes) f.x = 440;
  return g;
}

test('shield ignores normal critical hits, charged effects shatter it once', () => {
  const g = encounter(['snail', 'cap']);
  g.buff.lucky = 4;
  g.rng = 0;
  const f = g.foes[0];
  g.shots.push({ a: 0, el: -1, t: 0, duration: 0.01, id: f.id, d: 100 });
  F.step(g, 1 / 60);
  assert.ok(g.events.some((e) => e.type === 'hit' && e.crit));
  assert.equal(f.shield, true);
  assert.equal(g.log.direct, 72);
  g.buff.conduit = 1;
  assert.ok(F.quickStar(g));
  advance(g, 0.4);
  assert.equal(f.shield, false);
  assert.equal(g.charge, 8);
  assert.equal(g.events.filter((e) => e.type === 'shatter').length, 1);
  assert.ok(g.log.stars > 0 && g.log.extra > 0);
});

test('second phase summons guards once in hard mode, quick star overrides focus and interrupts', () => {
  const g = encounter(['monarch', 'cap'], true);
  const boss = g.foes[0];
  boss.hp = boss.max * 0.48;
  boss.spell = 0.06;
  g.focus = g.foes[1].id;
  advance(g, 0.16);
  assert.equal(boss.windup, 2);
  assert.equal(g.total, 4);
  assert.deepEqual(
    g.foes.slice(2).map((f) => f.kind),
    ['lamb', 'mail']
  );
  g.buff.encore = 1;
  assert.ok(F.quickStar(g));
  assert.equal(g.focus, boss.id);
  assert.equal(g.shots.length, 2);
  advance(g, 1);
  assert.equal(g.total, 4);
  assert.equal(g.log.breaks, 1);
  assert.equal(boss.cast, 0);
  assert.equal(g.events.filter((e) => e.type === 'meteor').length, 2);
  assert.equal(g.events.filter((e) => e.type === 'rage').length, 1);
});

test('bubble sheep protects two allies, defeat of courier returns half a star', () => {
  const g = encounter(['lamb', 'cap', 'mail', 'blob']);
  g.foes[0].ability = 0;
  F.step(g, 1 / 60);
  assert.equal(g.foes.filter((f) => f.shield).length, 2);
  const mail = g.foes.find((f) => f.kind === 'mail');
  assert.ok(mail.dashed);
  g.stars = 0;
  mail.hp = 1;
  g.shots.push({ a: 0, el: 0, t: 0, duration: 0.01, id: mail.id, d: 100 });
  F.step(g, 1 / 60);
  assert.ok(g.stars >= 0.5 && g.stars < 0.51);
  assert.equal(g.log.direct, 1);
});

test('combat is identical across a save and independent of unrelated randomness', () => {
  const g = F.start(572);
  g.buff.twin = 2;
  g.buff.recycle = 1;
  g.buff.lucky = 2;
  F.fight(g);
  advance(g, 3.1);
  const h = F.restore(JSON.parse(JSON.stringify(g)));
  advance(g, 25);
  for (let i = 0; i < 100; i++) Math.random();
  advance(h, 25);
  assert.deepEqual(JSON.parse(JSON.stringify(g)), JSON.parse(JSON.stringify(h)));
  assert.equal(h.history.length, 1);
  assert.equal(h.history[0].shots, h.log.shots);
});

test('old saves gain missing state and keep previous inventory, positions and draft', () => {
  const g = F.start(77);
  g.phase = 'reward';
  F.offer(g);
  const cards = g.choices.slice(),
    ammo = g.ammo.slice();
  for (const k of [
    'history',
    'log',
    'rng',
    'kit',
    'medals',
    'served',
    'route',
    'extended',
    'paidRoll',
    'flank',
    'flankAt',
  ])
    delete g[k];
  for (const k of F.relics) delete g.buff[k];
  g.units[1].mode = 0;
  const h = F.restore(JSON.parse(JSON.stringify(g)));
  assert.deepEqual(cards, h.choices);
  assert.deepEqual(ammo, h.ammo);
  assert.equal(h.units[1].mode, undefined);
  assert.equal(h.buff.reserve, 0);
  assert.equal(h.flank, false);
  assert.equal(h.flankAt, null);
  F.reward(h, h.choices[0]);
  advance(h, 10);
  assert.ok(h.log && Number.isFinite(h.rng));
});
test('stock and frost relics reward preparation, fire ticks use actual health', () => {
  const sample = (stock, frost) => {
    const g = encounter(['cap']);
    g.buff.reserve = 1;
    g.buff.frost = frost;
    const f = g.foes[0];
    g.shots.push({ a: 0, el: 1, t: 0, duration: 0.01, id: f.id, d: 100, stocked: stock });
    F.step(g, 1 / 60);
    return g.log.direct;
  };
  assert.equal(sample(false, 0), 100);
  assert.equal(sample(true, 0), 130);
  assert.equal(sample(true, 1), 163);
  const g = encounter(['cap']);
  const f = g.foes[0];
  g.buff.flare = 1;
  f.fire = 1;
  advance(g, 0.1);
  assert.equal(g.log.extra, Math.round(4 + g.wave * 0.45 + f.max * 0.01));
});
test('overdrive extension has a two second cap per activation', () => {
  const g = encounter(Array(22).fill('blob'));
  g.charge = 100;
  g.buff.surge = 1;
  assert.ok(F.burst(g));
  g.shots.push({ a: 2, el: -1, t: 0, duration: 0.01, id: g.foes[0].id, d: 100000 });
  g.queue.push({ at: 5, row: 0, kind: 'cap' });
  F.step(g, 1 / 60);
  assert.equal(g.extended, 2);
  assert.ok(g.burst > 6.9 && g.burst < 7);
  assert.equal(g.kills, 22);
});
test('route effects change factories, groups and health without changing future draws', () => {
  const plan = (route) => {
    const g = F.start(3);
    g.wave = 9;
    g.route = route;
    F.fight(g);
    F.step(g, 1 / 60);
    F.offer(g);
    return g;
  };
  const a = plan(''),
    b = plan('storm'),
    c = plan('prism'),
    d = plan('swarm');
  assert.ok(Math.abs(F.supplyRates(b).made / F.supplyRates(a).made - 0.75) < 1e-8);
  assert.equal(c.foes[0].shield, true);
  assert.ok(d.total > a.total && d.queue.some((v) => v.kind === 'bee'));
  assert.ok(b.foes[0].hp > a.foes[0].hp);
  assert.deepEqual(d.choices, a.choices);
  assert.deepEqual(d.queue.filter((q) => q.at !== 0.14).slice(0, 3), a.queue.slice(0, 3));
});
test('tracking projectile reacquires after its original target is gone', () => {
  const g = encounter(['blob']);
  g.shots.push({ a: 6, id: -1, x: 300, y: 0, tx: 445, ty: g.foes[0].y - 10, t: 0, duration: 0.15, d: 60, el: -1 });
  advance(g, 0.05);
  assert.equal(g.shots[0].id, g.foes[0].id);
  advance(g, 0.15);
  assert.equal(g.log.direct, 60);
});
