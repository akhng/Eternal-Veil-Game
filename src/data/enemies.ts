import type { EnemyDef } from '../core/types';
import { PACKS } from './packs';

// Enemy profiles: fully data-driven. The combat engine and the four-layer weakness system
// read these structures; no enemy has bespoke code.
export const ENEMIES: Record<string, EnemyDef> = {
  kr7_warden: {
    id: 'kr7_warden', name: 'The Iron Warden', title: 'Gatekeeper of the Old Park',
    realm: 'Kasumi · Lantern Street', tier: 'standard', maxHp: 60, model: 'drone',
    affinities: ['volt', 'ember'],
    realities: {
      kasumi: { tags: ['cybernetic', 'tech'], resist: {}, description: 'A rusted park-gate statue that walks at night. Heat bleeds from the seams of its chest.' },
      veil: { tags: ['spirit', 'bound'], resist: { volt: 0.5 }, damageDealtMult: 0.75, description: 'In the Dream the iron is a cage: an ash-sprite is chained inside. It hits 25% softer, and Storm deals only half damage.' },
    },
    phases: [
      { id: 'patrol', name: 'Night Watch', hpBelow: 1, pattern: ['scan_lock', 'pulse_charge', 'firewall', 'scan_lock'] },
    ],
    intents: {
      scan_lock: { id: 'scan_lock', name: 'Halberd Strike', tags: ['attack', 'tech'], damage: 7, telegraph: 'Swings its rusted halberd for 7 damage. Awake, it can be interrupted.' },
      pulse_charge: { id: 'pulse_charge', name: 'Stoke the Furnace', tags: ['charging', 'overheat'], telegraph: 'Stokes the fire in its chest: next turn, Furnace Blast deals 15 damage.', followUp: 'pulse_cannon' },
      pulse_cannon: { id: 'pulse_cannon', name: 'Furnace Blast', tags: ['attack'], damage: 15, telegraph: 'Vents its furnace at you for 15 damage.' },
      firewall: { id: 'firewall', name: 'Iron Gate', tags: ['defend', 'tech'], block: 10, telegraph: 'Locks its gate-bars shut: gains 10 Block. Awake, it can be interrupted.' },
    },
    weaknesses: [
      { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Its iron glows dull red at the seams. It already runs too hot.', description: 'Weakness: Flame deals x1.3 damage, Awake or in the Dream.' },
      { layer: 'behaviour', element: 'frost', mult: 1.0, reactsToTags: ['charging'], description: 'Opening: play a Frost card while it stokes its furnace. The blast is cancelled and it is Stunned (it loses its move and takes 25% more damage this turn).' },
      { layer: 'primary', element: 'volt', reality: 'kasumi', mult: 1.6, requiresEvidence: ['kr7_firmware'], anomalyText: 'The Storm makes it seize harder than it should. Something in it fears thunder.', description: 'Hidden Weakness: Storm while Awake deals x1.6 damage and makes it Exposed (the next hit that lands deals 25% more damage).' },
    ],
    origin: {
      element: 'frost', reality: 'veil', requiresEvidence: ['kr7_binding', 'kr7_flicker'],
      actionName: 'Loosen the Chains', actionCost: 1, hpBelow: 1,
      description: 'Root: the statue is a cage. ECHO chained an ash-sprite inside it. In the Dream, Frost loosens the chains.',
      resultText: 'Frost creeps along the chains and they slacken. The sprite inside stops thrashing and looks at you.',
      removesResist: ['volt'], enemyDamageMult: 0.3,
      enablesResolution: { actionName: 'Free the Sprite', hpBelow: 1, text: 'You pry the gate-bars apart. The sprite drifts free, circles Mochi twice, and is gone into the Dream.' },
    },
    visualClues: ['Its iron glows red at the seams', 'An ECHO seal welded to its chest'],
    narrativeClues: ['It seizes at every sudden bang', 'Something inside it flickers when seen from the Dream'],
    discoveryConditions: ['Weakness: plain to see; hit it with Flame to confirm', 'Opening: Frost while it stokes its furnace', 'Hidden Weakness: learn what it fears (Unlock, the sodden ledger, or Mochi)', 'Root: the ledger\'s second note, plus seeing it from the Dream'],
    combatObservations: [
      { id: 'kr7_flicker_obs', when: { type: 'inReality', reality: 'veil' }, evidence: 'kr7_flicker', text: 'In the Dream the iron turns to bars. An ash-sprite is chained inside.' },
    ],
    mochiClue: { evidence: 'kr7_firmware', text: 'Mochi sniffs the statue and sneezes. "Smells like nerves. One loud bang and it seizes. Also bread."' },
    lootTable: 'kr7',
  },

  hollow_king: {
    id: 'hollow_king', name: 'The Hollow King', title: 'Lord of the Kingdom of Ash',
    realm: 'The Dream · The Kingdom of Ash', tier: 'boss', maxHp: 125, model: 'king',
    affinities: ['ember'],
    realities: {
      veil: { tags: ['arcane', 'ash', 'royal'], resist: { ember: -0.5 }, description: 'Robes of ash around an empty crown. Fire feeds him: Flame heals him here instead of hurting him.' },
      kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, he is only a shadow in a broken crown: he takes 70% damage, and deals 70%.' },
    },
    phases: [
      { id: 'court', name: 'Court of Cinders', hpBelow: 1, pattern: ['ash_sweep', 'cinder_ward', 'crown_kindling'] },
      { id: 'burning', name: 'Burning Memories', hpBelow: 0.55, pattern: ['ember_rain', 'crown_kindling', 'ash_sweep', 'cinder_ward'], regenPerTurn: 7, enterText: 'The King feeds a memory to the fire. He regains 7 HP each turn, and is a little less himself.' },
    ],
    intents: {
      ash_sweep: { id: 'ash_sweep', name: 'Ash Sweep', tags: ['attack'], damage: 13, telegraph: 'Sweeps his sceptre of ash for 13 damage.' },
      cinder_ward: { id: 'cinder_ward', name: 'Cinder Ward', tags: ['defend', 'arcane'], block: 14, telegraph: 'Wraps himself in cinders: gains 14 Block.' },
      crown_kindling: { id: 'crown_kindling', name: 'Crown Kindling', tags: ['charging', 'arcane'], telegraph: 'His crown catches fire: next turn, Song of Cinders deals 26 damage.', followUp: 'requiem' },
      requiem: { id: 'requiem', name: 'Song of Cinders', tags: ['attack', 'ultimate'], damage: 26, telegraph: 'A dirge of fire: 26 damage.' },
      ember_rain: { id: 'ember_rain', name: 'Ember Rain', tags: ['attack', 'arcane'], damage: 10, telegraph: 'Burning memories fall on you for 10 damage.' },
    },
    weaknesses: [
      { layer: 'surface', element: 'frost', mult: 1.3, visualClue: 'Frost never settles on him. He keeps clear of the icy pillars.', description: 'Weakness: Frost deals x1.3 damage, Awake or in the Dream.' },
      { layer: 'behaviour', element: 'volt', reality: 'veil', mult: 1.0, reactsToTags: ['charging'], description: 'Opening: play a Storm card in the Dream while his crown kindles. Song of Cinders is cancelled and he is Stunned (he loses his move and takes 25% more damage this turn).' },
      { layer: 'primary', element: 'frost', reality: 'veil', mult: 1.6, requiresEvidence: ['ash_inscription', 'wisp_guidance'], anomalyText: 'The cold sinks in strangely deep. He shudders, as if something were being kept safe.', description: 'Hidden Weakness: Frost in the Dream deals x1.6 damage and makes him Exposed (the next hit that lands deals 25% more damage). Seal him to stop his healing.' },
    ],
    origin: {
      element: 'frost', reality: 'veil', requiresEvidence: ['memorial_wall', 'king_true_name', 'king_hesitates'],
      actionName: 'Speak His Name', actionCost: 2, hpBelow: 0.7,
      description: 'Root: he is Auren, Keeper of the Fire. He burns his memories to endure, and each one costs him part of himself.',
      resultText: '"Auren." The crown gutters out. Ash falls from his face like snow. "...That was my name."',
      removesResist: ['ember'], stopsRegen: true, enemyDamageMult: 0.5,
      enablesResolution: { actionName: 'Lay the Crown to Rest', hpBelow: 0.35, text: 'You lift the crown from his head. He lets you. "Someone will need a fire that warms without burning." He dissolves into light.' },
    },
    visualClues: ['Frost never settles on him', 'His hollow crown catches fire before his greatest attack', 'Fire seems to feed him, not wound him'],
    narrativeClues: ['Your parent\'s note on the Memory Wall', 'The words on the Ash Statue', 'A ring buried in the ash'],
    discoveryConditions: ['Weakness: plain to see; hit him with Frost to confirm', 'Opening: Storm in the Dream while his crown kindles', 'Hidden Weakness: the statue\'s words and the freed sprite\'s counsel', 'Root: your parent\'s note, his true name, and seeing him falter'],
    combatObservations: [
      { id: 'king_hesitates_obs', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'king_hesitates', text: 'The Hollow King falters: "...I knew this cold once."' },
    ],
    mochiClue: { evidence: 'king_true_name', text: 'Mochi digs by the throne and trots back with a burnt ring. "Shiny. Not food. But important."' },
    lootTable: 'hollow_king',
    reawakening: { characterId: 'gentleman', humanIdentity: 'The Gentleman' },
  },
};

for (const p of PACKS) Object.assign(ENEMIES, p.enemies ?? {});
