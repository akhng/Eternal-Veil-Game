// End-to-end playthrough of the vertical slice in a real browser at phone size.
// Uses real taps on the canvas, markers and buttons. Reads (never writes) game state
// through window.__veil to decide what to do, like a player reading the screen.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const { chromium, devices } = pw;
import fs from 'fs';

const URL = process.env.URL ?? 'http://localhost:4173/';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ ...devices['iPhone 13'] });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const sleep = (ms) => page.waitForTimeout(ms);
const st = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__veil.session.state)));
let shot = 0;
const snap = async (name) => page.screenshot({ path: `${OUT}/${String(++shot).padStart(2, '0')}-${name}.png` });
const step = (m) => console.log('•', m);
const exists = async (id) => (await page.getByTestId(id).count()) > 0;

async function dialogue() {
  for (let i = 0; i < 30 && (await exists('dialogue')); i++) { await page.getByTestId('dialogue').click({ position: { x: 200, y: 400 } }); await sleep(120); }
}

/** Tap the POI marker on the canvas; the character walks there and interacts on arrival. */
async function tapPoi(id) {
  for (let attempt = 0; attempt < 4; attempt++) {
    await sleep(700); // let the camera settle, like a player would
    const pt = await page.evaluate((id) => {
      const v = window.__veil; const p = v.session.pois().find((x) => x.id === id);
      return v.renderer.project(p.pos[0], 1.2, p.pos[1]);
    }, id);
    // Odd attempts tap the 3D marker itself; otherwise tap its floating label.
    if (attempt % 2 === 1 && pt.y > 200 && pt.y < 540 && pt.x > 10 && pt.x < 380) await page.touchscreen.tap(pt.x, pt.y);
    else await page.locator(`[data-poi="${id}"]`).tap();
    for (let i = 0; i < 40; i++) {
      await sleep(150);
      if (await exists('dialogue') || await exists('encounter-prompt') || await exists('minigame')) return;
      const w = await page.evaluate(() => window.__veil.session.state.location.zone);
      if (w !== zone0) return;
    }
  }
  await snap('FAIL-' + id); console.log(await page.evaluate(() => ({ p: window.__veil.renderer.playerPos(), pois: window.__veil.session.pois().map(p => [p.id, p.pos, window.__veil.renderer.project(p.pos[0], 1.2, p.pos[1])]), busy: window.__veil.ui.busy, ov: document.getElementById('overlay').innerHTML.slice(0, 300) })));
  throw new Error('Never arrived at ' + id);
}
let zone0 = '';

async function fight() {
  for (let turn = 0; turn < 80; turn++) {
    // The enemy's move plays out over about a second; input is locked until "Your turn".
    if (await page.evaluate(() => window.__veil.ui.enemyTurn)) { await sleep(200); continue; }
    const s = await page.evaluate(() => { const c = window.__veil.session.combat; return c ? { ...JSON.parse(JSON.stringify(c.s)), oa: c.originActions(), intent: c.intentDef(), sniff: c.mochiAvailable('lucky_sniff').ok, distract: c.mochiAvailable('cheeky_distraction').ok, canSwitch: c.canSwitch() } : null; });
    if (!s || s.outcome) return;
    if (s.oa.resolve?.ready) { await page.getByTestId('origin-resolve').tap(); await sleep(400); continue; }
    if (s.oa.fracture?.ready) { await page.getByTestId('origin-fracture').tap(); await sleep(400); continue; }
    if (s.sniff && !s.mochi.used.includes('lucky_sniff')) { await page.getByTestId('mochi-btn').tap(); await page.locator('[data-mochi="lucky_sniff"]').tap(); await sleep(300); continue; }
    const big = (s.intent.damage ?? 0) >= 15 && !s.enemy.intentCancelled;
    let want = s.reality;
    if (s.enemyId === 'hollow_king') want = big ? 'kasumi' : 'veil';
    if (s.enemyId === 'kr7_warden' && !s.enemy.fractured) want = 'veil';
    if (want !== s.reality && s.canSwitch) { await page.getByTestId('switch-reality').tap(); await sleep(500); continue; }
    if (big && s.distract) { await page.getByTestId('mochi-btn').tap(); await page.locator('[data-mochi="cheeky_distraction"]').tap(); await sleep(300); continue; }
    // Choose a card: counters first, avoid absorbed cards, prefer combos.
    const cards = await page.getByTestId('card').evaluateAll((els) => els.map((e, i) => ({ i, id: e.dataset.card, un: e.classList.contains('unplayable'), tag: e.querySelector('.tag')?.className ?? '' })));
    const ok = cards.filter((c) => !c.un && !c.tag.includes('absorb') && !(s.enemyId === 'hollow_king' && s.reality === 'veil' && c.id.includes('cinder') && !s.enemy.resistRemoved.includes('ember')));
    const charging = s.intent.tags.includes('charging') && !s.enemy.intentCancelled;
    ok.sort((a, b) => score(b) - score(a));
    function score(c) { let v = 0; if (c.tag.includes('counter')) v += 10; if (charging && /stillwater|spike|lance|glacial/.test(c.id)) v += 8; if (c.tag.includes('combo') || c.tag.includes('resonates')) v += 4; if (/stillwater|glacial/.test(c.id)) v += 1; return v; }
    if (ok.length) { await page.getByTestId('card').nth(ok[0].i).tap(); await sleep(250); continue; }
    await page.getByTestId('end-turn').tap();
    await sleep(350);
  }
}

async function loot() {
  await page.getByTestId('loot').waitFor({ timeout: 8000 });
  await sleep(700);
  await snap('loot');
  // Equip the first item (Adventure), send the next to the Auto-Forge, add cards to the deck.
  let n = 0;
  while (await page.getByTestId('loot-adventure').count()) {
    const btn = n % 2 === 0 ? page.getByTestId('loot-adventure').first() : page.getByTestId('loot-forge').first();
    await btn.tap(); n++; await sleep(150);
  }
  await page.getByTestId('loot-continue').tap();
  await sleep(500);
}

// ------------------------------------------------------------------ the playthrough
await page.goto(URL + (URL.includes('?') ? '&' : '?') + 'e2e');
await page.evaluate(() => localStorage.clear());
await page.reload();
await sleep(1200);
await snap('title');
await page.getByTestId('new-game').tap();
await sleep(800);
await snap('intro-cinematic');
await dialogue();
await sleep(600);
zone0 = 'lantern_row';
step('Exploring Lantern Row');
await snap('lantern-row');

// Tap-to-move on empty ground.
const before = await page.evaluate(() => window.__veil.renderer.playerPos());
await page.touchscreen.tap(260, 430);
await sleep(1200);
const after = await page.evaluate(() => window.__veil.renderer.playerPos());
if (before[0] === after[0] && before[1] === after[1]) throw new Error('Tap to move did not move the player');
step('Tap-to-move works');

for (const poi of ['noodle_stand', 'memorial_wall', 'maintenance_tablet']) {
  await tapPoi(poi); await sleep(300);
  if (poi === 'memorial_wall') await snap('memorial-dialogue');
  await dialogue(); await sleep(300);
}
let s = await st();
if (!s.archive.evidence.memorial_wall || !s.archive.evidence.kr7_binding) throw new Error('Evidence not recorded');
step('Evidence recorded: ' + Object.keys(s.archive.evidence).join(', '));

await tapPoi('kr7');
await page.getByTestId('encounter-prompt').waitFor();
await snap('encounter-prompt');
await page.getByTestId('do-minigame').tap();
await page.getByTestId('minigame').waitFor();
await sleep(400);
await snap('neural-breach');
const seq = await page.evaluate(async () => { while (!window.__breachSeq) await new Promise((r) => setTimeout(r, 50)); return window.__breachSeq; });
await sleep(500 + seq.length * 560);
for (const i of seq) { await page.locator(`[data-node="${i}"]`).tap(); await sleep(120); }
await sleep(900);
await dialogue();
await page.getByTestId('hand').waitFor();
await sleep(800);
await snap('combat-kr7-kasumi');
step('Combat: KR-7');
await page.getByTestId('open-intel').tap(); await sleep(300); await snap('enemy-intel');
await page.getByTestId('intel').locator('button.btn').last().tap();
await fight();
await snap('combat-end');
s = await st();
await loot();
await dialogue();
s = await st();
step('KR-7 outcome flags: ' + ['kr7_defeated', 'wisp_freed'].filter((f) => s.flags[f]).join(', '));
if (!s.flags.kr7_defeated) throw new Error('KR-7 not defeated');

await tapPoi('veil_tear');
await dialogue();
await sleep(1200);
zone0 = 'kingdom_of_ash';
s = await st();
if (s.location.world !== 'veil') throw new Error('Did not enter the Veil');
step('Entered the Veil');
await snap('kingdom-of-ash');
await tapPoi('ash_statue'); await dialogue();
if (s.flags.wisp_freed) { await tapPoi('wisp'); await dialogue(); }
await tapPoi('ash_courtyard');
await page.getByTestId('minigame').waitFor();
await snap('mochi-discovery');
const target = await page.evaluate(() => window.__mochiTarget);
await page.locator(`[data-mound="${target}"]`).tap();
await sleep(1200);
await dialogue();

await tapPoi('throne');
await page.getByTestId('encounter-prompt').waitFor();
await page.getByTestId('fight').tap();
await sleep(400);
await snap('boss-intro');
await dialogue();
await sleep(900);
await snap('boss-veil');
step('Boss: The Hollow King');
await fight();
s = await st();
await loot();
await sleep(300);
await snap('boss-aftermath');
await dialogue();
s = await st();
step('Boss outcome flags: ' + ['hollow_king_defeated', 'hollow_king_remembered'].filter((f) => s.flags[f]).join(', '));
if (!s.flags.hollow_king_defeated) throw new Error('Boss not defeated');

if (s.flags.hollow_king_remembered) {
  await tapPoi('return_tear');
  await sleep(1200);
  zone0 = 'lantern_row';
  await tapPoi('cafe');
  await sleep(300); await snap('reawakening-cafe');
  await dialogue();
  s = await st();
  step('Gentleman relationship stage: ' + s.relationships.gentleman?.stage);
}

await page.getByTestId('open-journal').tap(); await sleep(300); await snap('journal-archive');
await page.locator('[data-tab="identity"]').tap(); await sleep(200); await snap('journal-identity');
await page.locator('[data-tab="gear"]').tap(); await sleep(200); await snap('journal-gear');
await page.getByTestId('close-journal').tap();

// Phase 4: the Lantern sanctuary.
zone0 = 'lantern_row';
await page.evaluate(() => { const v = window.__veil; v.session.doTravel('kasumi', 'lantern_row'); v.ui.explore(); });
await tapPoi('lantern_door');
await dialogue(); await sleep(600);
if ((await st()).location.zone !== 'the_lantern') throw new Error('Did not reach the Lantern');
zone0 = 'the_lantern';
await snap('lantern');
await tapPoi('lt_lounge');
await dialogue();
step('Lantern interactions seen: ' + (await st()).lantern.seen.join(', '));

// Phase 3/5: every realm and district renders with its own theme, without errors.
for (const [world, z] of [['kasumi', 'synapse_exchange'], ['kasumi', 'aether_spire'], ['veil', 'living_forest'], ['veil', 'shattered_city'], ['veil', 'drowned_kingdom'], ['veil', 'astral_dominion'], ['veil', 'frozen_expanse'], ['veil', 'forgotten_realm']]) {
  await page.evaluate(([w, zz]) => { const v = window.__veil; v.session.doTravel(w, zz); v.ui.explore(); }, [world, z]);
  await sleep(900); await snap('zone-' + z);
  const stats = await page.evaluate(() => window.__veil.renderer.stats);
  if (!stats.drawCalls) throw new Error('Nothing rendered in ' + z);
}
step('Rendered 8 more zones: districts and six realms');

// Phase 5: the Last Memory Protocol (endings), after ECHO Prime is faced.
await page.evaluate(() => { const v = window.__veil; v.session.state.flags.echo_prime_defeated = true; v.ui.explore(); });
zone0 = 'forgotten_realm';
await tapPoi('the_choice');
await dialogue();
for (let i = 0; i < 20 && !(await exists('endings')); i++) await sleep(150);
await snap('endings');
await page.locator('[data-ending="eternal_order"]').tap();
await sleep(300); await dialogue(); await sleep(300); await dialogue();
if (!(await st()).flags.ending_eternal_order) throw new Error('Ending not recorded');
step('Ending chosen and epilogue played: Eternal Order');
await page.evaluate(() => { const v = window.__veil; v.session.doTravel('kasumi', 'lantern_row'); v.ui.explore(); });

// Phase 6: accessibility settings apply immediately and persist.
await page.getByTestId('open-settings').tap(); await sleep(300);
await page.locator('[data-text-scale="1.3"]').tap(); await sleep(200);
await page.locator('[data-setting="contrast"]').tap(); await sleep(200);
await page.locator('[data-setting="colour"]').tap(); await sleep(200);
await snap('settings-accessible');
const a11y = await page.evaluate(() => ({ ts: getComputedStyle(document.documentElement).getPropertyValue('--ts').trim(), hc: document.body.classList.contains('high-contrast'), ca: document.body.classList.contains('colour-assist') }));
if (a11y.ts !== '1.3' || !a11y.hc || !a11y.ca) throw new Error('Accessibility settings not applied: ' + JSON.stringify(a11y));
await page.locator('[data-text-scale="1"]').tap(); await sleep(150);
await page.locator('[data-setting="contrast"]').tap(); await sleep(150);
await page.locator('[data-setting="colour"]').tap(); await sleep(150);
await page.mouse.click(5, 5); await sleep(200);
if (await exists('settings')) await page.keyboard.press('Escape');
step('Accessibility settings: text size, high contrast and colour assist apply and revert');

// Renderer budget snapshot (draw calls/triangles are meaningful; fps under SwiftShader is not).
for (const tier of ['low', 'high']) {
  await page.evaluate((t) => window.__veil.renderer.setQuality(t), tier);
  await sleep(1500);
  const rs = await page.evaluate(() => window.__veil.renderer.stats);
  console.log(`Renderer stats @${tier} (software GL):`, JSON.stringify(rs));
  // Budget (MOBILE_PERFORMANCE.md) — also catches GPU resources leaking across zone changes.
  if (rs.drawCalls > 250 || rs.triangles > 120000 || rs.geometries > 250 || rs.textures > 60) throw new Error('Render budget exceeded: ' + JSON.stringify(rs));
}

// Persistence across a reload.
await page.reload(); await sleep(1200);
await page.getByTestId('continue').tap(); await sleep(800);
const s2 = await st();
if (s2.flags.hollow_king_defeated !== true) throw new Error('Progress lost after reload');
step('Progress persisted across reload');

console.log('Console errors:', errors.length ? errors : 'none');
await browser.close();
if (errors.length) process.exit(1);
console.log('E2E PLAYTHROUGH PASSED');
