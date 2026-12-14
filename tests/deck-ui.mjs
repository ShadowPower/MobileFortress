// Optional browser regression test. Run after packaging with agent-browser installed.
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const env = { ...process.env, AGENT_BROWSER_SESSION: 'fortress-deck-' + process.pid };
const browser = (...args) =>
  execFileSync('agent-browser', ['--allow-file-access', ...args], { env, encoding: 'utf8', timeout: 15000 }).trim();
const evaluate = (code) => JSON.parse(browser('eval', code));
const click = (action) => browser('click', '[data-act=' + action + ']');

try {
  for (const file of ['index.html', 'release/移动堡垒.html']) {
    browser('open', new URL('../' + file, import.meta.url).href);
    browser('set', 'viewport', file === 'index.html' ? '1366' : '390', file === 'index.html' ? '768' : '844');
    // Wait for the game's resize handler before projecting a deck cell into screen coordinates.
    browser(
      'wait',
      '--fn',
      'Math.abs(canvas.clientWidth-innerWidth)<3 && Math.abs(canvas.clientHeight-innerHeight)<3'
    );
    evaluate('kit=2; start(true, 42); true');

    // Click an empty rear cell on the actual canvas, including the screen projection.
    const [x, y] = evaluate(`(() => {
      const rect = canvas.getBoundingClientRect(), y = F.pos(g, 0, 0).y;
      const xs = [];
      for (let x = 0; x < canvas.width; x++) {
        const tile = Art.cellAt(g, Art.unproject(g, x), y);
        if (tile?.c === 0 && tile.r === 0) xs.push(x);
      }
      return [rect.left + xs[Math.floor(xs.length / 2)] * rect.width / canvas.width,
        rect.top + (Art.ground(canvas.height) + y) * rect.height / canvas.height].map(Math.round);
    })()`);
    browser('mouse', 'move', String(x), String(y));
    browser('mouse', 'down', 'left');
    browser('mouse', 'up', 'left');
    assert.deepEqual(evaluate('[modal, dialog.querySelectorAll(".install button").length]'), ['deck', 5]);
    const preview = evaluate('document.querySelector("[data-act=buy-well] img").src');
    browser('drag', '[data-act=buy-well]', '[data-act=tile-1-2]');
    assert.deepEqual(evaluate('F.slot(g,1,2).pair'), [3, 4]);
    assert.equal(evaluate('document.querySelector(".chosen img").src'), preview);
    click('el-0-2');
    click('el-1-1');
    click('sell');
    assert.equal(evaluate('!!document.querySelector("[data-act=buy-well]")'), true);
    click('undo');
    assert.deepEqual(evaluate('F.slot(g,1,2).pair'), [2, 1]);
    click('back');

    browser('press', 'b');
    click('tile-0-0');
    click('buy-press');
    assert.equal(evaluate('F.slot(g,0,0).kind'), 'press');
    click('back');
    const time = evaluate('g.clock');
    browser('wait', '150');
    assert.equal(evaluate('interactive() && !ui.inert && g.clock > ' + time), true);

    // Opening the deck during the advance warning must freeze the raid and preserve the cue.
    evaluate('g.wave=13; g.flank=true; F.fight(g); g.elapsed=g.flankAt-2.1; true');
    browser('wait', '--text', '双路突袭将至');
    browser('press', 'b');
    const paused = evaluate('g.elapsed');
    assert.deepEqual(evaluate('[modal,F.flankWarning(g)]'), ['deck', true]);
    click('back');
    browser('wait', '--fn', 'g.foes.some(f=>f.flank)');
    assert.equal(evaluate('interactive() && g.elapsed > ' + paused), true);
    assert.deepEqual(evaluate('g.foes.filter(f=>f.flank).slice(0,2).map(f=>f.row)'), [0, 2]);
    assert.deepEqual(JSON.parse(browser('errors', '--json')).data.errors, []);
    console.log('Passed', file);
  }
} finally {
  browser('close');
}
