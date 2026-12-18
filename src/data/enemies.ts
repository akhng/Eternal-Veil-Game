import type { EnemyDef } from '../core/types';
import { PACKS } from './packs';

// Enemy profiles: fully data-driven. The combat engine and Fourfold Weakness Matrix
// read these structures; no enemy has bespoke code.
export const ENEMIES: Record<string, EnemyDef> = {
  kr7_warden: {
    id: 'kr7_warden', name: 'KR-7 Warden', title: 'Aether Dynamics Enforcement Drone',
    realm: 'Kasumi-9 — Lantern Row', tier: 'standard', maxHp: 60, model: 'drone',
    affinities: ['volt', 'ember'],
    realities: {
      kasumi: { tags: ['cybernetic', 'tech'], resist: {}, description: 'A riot-control drone in Aether Dynamics white, humming with cooling fans.' },
      veil: { tags: ['spirit', 'bound'], resist: { volt: 0.5 }, damageDealtMult: 0.75, description: 'In the Veil the chassis is gone: a small ash-wisp in chains of light, lashing out in fear.' },
    },
    phases: [
      { id: 'patrol', name: 'Patrol Protocol', hpBelow: 1, pattern: ['scan_lock', 'pulse_charge', 'firewall', 'scan_lock'] },
    ],
    intents: {
      scan_lock: { id: 'scan_lock', name: 'Scan-Lock Burst', tags: ['attack', 'tech'], damage: 7, telegraph: 'Targeting laser — 7 damage. (Tech: can be jammed)' },
      pulse_charge: { id: 'pulse_charge', name: 'Pulse Charge', tags: ['charging', 'overheat'], telegraph: 'Capacitors whining — next turn: Pulse Cannon (15).', followUp: 'pulse_cannon' },
      pulse_cannon: { id: 'pulse_cannon', name: 'Pulse Cannon', tags: ['attack'], damage: 15, telegraph: 'Pulse Cannon — 15 damage.' },
      firewall: { id: 'firewall', name: 'Firewall', tags: ['defend', 'tech'], block: 10, telegraph: 'Raising a firewall — gains 10 Block.' },
    },
    weaknesses: [
      { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Coolant vents glow orange; the heat-sinks are scorched. It is already running hot.', description: 'Overheating chassis: Ember deals x1.3.' },
      { layer: 'behaviour', element: 'frost', mult: 1.0, reactsToTags: ['charging'], description: 'Frost during a Pulse Charge flash-cools the capacitor: the attack fizzles and KR-7 is Staggered.' },
      { layer: 'primary', element: 'volt', reality: 'kasumi', mult: 1.6, requiresEvidence: ['kr7_firmware'], anomalyText: 'The Volt surge arcs deeper than it should... something in its firmware is unshielded.', description: 'Unshielded neural bus: Volt in Kasumi-9 reality deals x1.6 and Exposes the core.' },
    ],
    origin: {
      element: 'frost', reality: 'veil', requiresEvidence: ['kr7_binding', 'kr7_flicker'],
      actionName: 'Loosen the Binding', actionCost: 1, hpBelow: 1,
      description: 'KR-7 is not a machine. It is an ash-wisp from the Veil, imprisoned by ECHO. Cold loosens the binding.',
      resultText: 'The containment lattice frosts over and cracks. The wisp inside stops struggling and looks at you.',
      removesResist: ['volt'], enemyDamageMult: 0.3,
      enablesResolution: { actionName: 'Free the Wisp', hpBelow: 1, text: 'You open the lattice. The wisp drifts free, circles Mochi twice, and vanishes toward the Veil.' },
    },
    visualClues: ['Scorched heat-sinks and glowing coolant vents', 'An Aether Dynamics serial plate with a hand-written ECHO sticker'],
    narrativeClues: ['Its firmware was pushed in a hurry', 'Something inside it flickers when seen from the Veil'],
    discoveryConditions: ['Surface: visible on sight, confirmed by hitting with Ember', 'Behaviour: Frost while it charges', 'Primary: learn about its firmware (Neural Breach, the maintenance tablet, or Mochi)', 'Origin: the binding schematic + seeing it from the Veil'],
    combatObservations: [
      { id: 'kr7_flicker_obs', when: { type: 'inReality', reality: 'veil' }, evidence: 'kr7_flicker', text: 'The drone\'s chassis vanishes in the Veil — a chained ash-wisp remains.' },
    ],
    mochiClue: { evidence: 'kr7_firmware', text: 'Mochi sniffs the access port and sneezes. "Smells like burnt firmware. And fear. Mostly firmware."' },
    lootTable: 'kr7',
  },

  hollow_king: {
    id: 'hollow_king', name: 'The Hollow King', title: 'Sovereign of the Kingdom of Ash',
    realm: 'The Veil — Kingdom of Ash', tier: 'boss', maxHp: 125, model: 'king',
    affinities: ['ember'],
    realities: {
      veil: { tags: ['arcane', 'ash', 'royal'], resist: { ember: -0.5 }, description: 'Robes of living ash around an empty crown. Fire feeds him: Ember heals him here.' },
      kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'In Kasumi-9 he is a corrupted ECHO hologram: harder to hurt (x0.7), but his blows are weaker (x0.7).' },
    },
    phases: [
      { id: 'court', name: 'Court of Cinders', hpBelow: 1, pattern: ['ash_sweep', 'cinder_ward', 'crown_kindling'] },
      { id: 'burning', name: 'Burning Remembrance', hpBelow: 0.55, pattern: ['ember_rain', 'crown_kindling', 'ash_sweep', 'cinder_ward'], regenPerTurn: 7, enterText: 'The King tears a memory from himself and burns it. He grows stronger — and a little less himself.' },
    ],
    intents: {
      ash_sweep: { id: 'ash_sweep', name: 'Ash Sweep', tags: ['attack'], damage: 13, telegraph: 'A sweep of the ashen sceptre — 13 damage.' },
      cinder_ward: { id: 'cinder_ward', name: 'Cinder Ward', tags: ['defend', 'arcane'], block: 14, telegraph: 'Wraps himself in cinders — gains 14 Block. (Arcane)' },
      crown_kindling: { id: 'crown_kindling', name: 'Crown Kindling', tags: ['charging', 'arcane'], telegraph: 'The hollow crown ignites — next turn: Requiem of Cinders (26). (Arcane)', followUp: 'requiem' },
      requiem: { id: 'requiem', name: 'Requiem of Cinders', tags: ['attack', 'ultimate'], damage: 26, telegraph: 'Requiem of Cinders — 26 damage.' },
      ember_rain: { id: 'ember_rain', name: 'Ember Rain', tags: ['attack', 'arcane'], damage: 10, telegraph: 'Burning memories fall like rain — 10 damage. (Arcane)' },
    },
    weaknesses: [
      { layer: 'surface', element: 'frost', mult: 1.3, visualClue: 'Frost never settles on him. He keeps his distance from the cold-glass pillars.', description: 'He fears stillness: Frost deals x1.3.' },
      { layer: 'behaviour', element: 'volt', reality: 'veil', mult: 1.0, reactsToTags: ['charging'], description: 'A Volt disruption in the Veil while his crown kindles snuffs the Requiem and Staggers him.' },
      { layer: 'primary', element: 'frost', reality: 'veil', mult: 1.6, requiresEvidence: ['ash_inscription', 'wisp_guidance'], anomalyText: 'The cold sinks into him strangely deep. He shudders as if something were being kept.', description: 'He survives by burning memories: Frost in the Veil preserves them — x1.6 damage, and Preserve stops his regeneration.' },
    ],
    origin: {
      element: 'frost', reality: 'veil', requiresEvidence: ['memorial_wall', 'king_true_name', 'king_hesitates'],
      actionName: 'Speak His Name', actionCost: 2, hpBelow: 0.7,
      description: 'The Hollow King is Auren, Warden of Hearths. He burns his memories to keep existing — and each memory he burns makes him less the king he is trying to save.',
      resultText: '"Auren." The crown stops burning. Ash falls from his face like snow. "...That was mine. That was MY name."',
      removesResist: ['ember'], stopsRegen: true, enemyDamageMult: 0.5,
      enablesResolution: { actionName: 'Lay the Crown to Rest', hpBelow: 0.35, text: 'You lift the hollow crown from his head. He does not stop you. "Somewhere, someone will need a fire that does not consume," he says — and is gone, into light.' },
    },
    visualClues: ['Frost never settles on him', 'His crown is hollow — and kindles before his strongest attack', 'Fire seems to feed rather than hurt him'],
    narrativeClues: ['Your parent\'s note on the memorial wall', 'The statue inscription in the Ashen Courtyard', 'A signet ring buried in the ash'],
    discoveryConditions: ['Surface: visible on sight, confirmed by hitting with Frost', 'Behaviour: Volt in the Veil while the crown kindles', 'Primary: the statue inscription, or the freed wisp\'s advice', 'Origin: your parent\'s note + his true name + seeing him hesitate'],
    combatObservations: [
      { id: 'king_hesitates_obs', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'king_hesitates', text: 'The Hollow King freezes mid-motion: "...I knew this cold once."' },
    ],
    mochiClue: { evidence: 'king_true_name', text: 'Mochi digs furiously at the throne\'s base and trots back with a scorched ring. "Shiny. Not food. But important, I think."' },
    lootTable: 'hollow_king',
    reawakening: { characterId: 'gentleman', humanIdentity: 'The Gentleman' },
  },
};

for (const p of PACKS) Object.assign(ENEMIES, p.enemies ?? {});
