import type { EnemyDef } from '../core/types';
import { PACKS } from './packs';

// Enemy profiles: fully data-driven. The combat engine and the four-layer weakness system
// read these structures; no enemy has bespoke code.
export const ENEMIES: Record<string, EnemyDef> = {
  kr7_warden: {
    id: 'kr7_warden', name: 'The Park Warden Goose', title: 'Guardian of the Bins',
    realm: 'Kasumi · Lantern Street', tier: 'standard', maxHp: 60, model: 'drone',
    affinities: ['volt', 'ember'],
    realities: {
      kasumi: { tags: ['cybernetic', 'tech'], resist: {}, description: 'A huge, angry goose guarding the bins. It hisses like a kettle.' },
      veil: { tags: ['spirit', 'bound'], resist: { volt: 0.5 }, damageDealtMult: 0.75, description: 'In the Dream the goose is gone: a scared little ash-sprite stuck in a goose costume, flapping in fear.' },
    },
    phases: [
      { id: 'patrol', name: 'On Patrol', hpBelow: 1, pattern: ['scan_lock', 'pulse_charge', 'firewall', 'scan_lock'] },
    ],
    intents: {
      scan_lock: { id: 'scan_lock', name: 'Honk and Peck', tags: ['attack', 'tech'], damage: 7, telegraph: 'Neck out, beak first: 7 damage. (Awake trick: can be interrupted)' },
      pulse_charge: { id: 'pulse_charge', name: 'Big Breath In', tags: ['charging', 'overheat'], telegraph: 'Puffing up: next turn, Mega Honk (15).', followUp: 'pulse_cannon' },
      pulse_cannon: { id: 'pulse_cannon', name: 'Mega Honk', tags: ['attack'], damage: 15, telegraph: 'Mega Honk: 15 damage.' },
      firewall: { id: 'firewall', name: 'Wing Wall', tags: ['defend', 'tech'], block: 10, telegraph: 'Wings up: gains 10 Block. (Awake trick)' },
    },
    weaknesses: [
      { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Red-faced and panting, it is already far too hot and bothered.', description: 'Too hot already: Warmth deals x1.3.' },
      { layer: 'behaviour', element: 'frost', mult: 1.0, reactsToTags: ['charging'], description: 'Calm during its Big Breath In: the honk fizzles and the goose is Dizzy.' },
      { layer: 'primary', element: 'volt', reality: 'kasumi', mult: 1.6, requiresEvidence: ['kr7_firmware'], anomalyText: 'The Spark makes it jump higher than it should... this goose is very easily startled.', description: 'Easily startled: Spark while Awake deals x1.6 and leaves it Off guard.' },
    ],
    origin: {
      element: 'frost', reality: 'veil', requiresEvidence: ['kr7_binding', 'kr7_flicker'],
      actionName: 'Untie the Costume', actionCost: 1, hpBelow: 1,
      description: 'It is not really a goose. It is an ash-sprite from the Dream, trapped in a costume by ECHO. Calm loosens the knot.',
      resultText: 'The costume\'s knot frosts over and slips. The sprite inside stops struggling and looks at you.',
      removesResist: ['volt'], enemyDamageMult: 0.3,
      enablesResolution: { actionName: 'Free the Sprite', hpBelow: 1, text: 'You open the costume. The sprite floats free, circles Mochi twice, and flies off into the Dream.' },
    },
    visualClues: ['Red-faced and panting', 'A warden badge with a little ECHO sticker'],
    narrativeClues: ['It jumps at every loud noise', 'Something inside it flickers when seen from the Dream'],
    discoveryConditions: ['Obvious: you can see it; hit it with Warmth to be sure', 'Timing: Calm while it puffs up', 'Secret: learn how jumpy it is (Quick Fix, the soggy notebook, or Mochi)', 'The Real Problem: the notebook note + seeing it in the Dream'],
    combatObservations: [
      { id: 'kr7_flicker_obs', when: { type: 'inReality', reality: 'veil' }, evidence: 'kr7_flicker', text: 'In the Dream the goose vanishes. A scared ash-sprite in a costume is left.' },
    ],
    mochiClue: { evidence: 'kr7_firmware', text: 'Mochi sniffs the goose and sneezes. "Smells like nerves. One loud noise and it\'ll jump. Also bread."' },
    lootTable: 'kr7',
  },

  hollow_king: {
    id: 'hollow_king', name: 'The Hollow King', title: 'Ruler of the Kingdom of Ash',
    realm: 'The Dream · The Kingdom of Ash', tier: 'boss', maxHp: 125, model: 'king',
    affinities: ['ember'],
    realities: {
      veil: { tags: ['arcane', 'ash', 'royal'], resist: { ember: -0.5 }, description: 'Robes of ash around an empty crown. Fire feeds him: Warmth heals him here.' },
      kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, he is just a shadow in a cardboard crown: harder to hurt (x0.7), but he hits softer (x0.7).' },
    },
    phases: [
      { id: 'court', name: 'Court of Cinders', hpBelow: 1, pattern: ['ash_sweep', 'cinder_ward', 'crown_kindling'] },
      { id: 'burning', name: 'Burning Memories', hpBelow: 0.55, pattern: ['ember_rain', 'crown_kindling', 'ash_sweep', 'cinder_ward'], regenPerTurn: 7, enterText: 'The King burns one of his own memories. He gets stronger, and a little less himself.' },
    ],
    intents: {
      ash_sweep: { id: 'ash_sweep', name: 'Ash Sweep', tags: ['attack'], damage: 13, telegraph: 'A swing of his ashy sceptre: 13 damage.' },
      cinder_ward: { id: 'cinder_ward', name: 'Cinder Ward', tags: ['defend', 'arcane'], block: 14, telegraph: 'Wraps himself in cinders: gains 14 Block. (Dream trick)' },
      crown_kindling: { id: 'crown_kindling', name: 'Crown Kindling', tags: ['charging', 'arcane'], telegraph: 'His crown catches fire: next turn, Song of Cinders (26). (Dream trick)', followUp: 'requiem' },
      requiem: { id: 'requiem', name: 'Song of Cinders', tags: ['attack', 'ultimate'], damage: 26, telegraph: 'Song of Cinders: 26 damage.' },
      ember_rain: { id: 'ember_rain', name: 'Ember Rain', tags: ['attack', 'arcane'], damage: 10, telegraph: 'Burning memories fall like rain: 10 damage. (Dream trick)' },
    },
    weaknesses: [
      { layer: 'surface', element: 'frost', mult: 1.3, visualClue: 'Frost never settles on him. He keeps away from the icy pillars.', description: 'He fears being still: Calm deals x1.3.' },
      { layer: 'behaviour', element: 'volt', reality: 'veil', mult: 1.0, reactsToTags: ['charging'], description: 'A Spark in the Dream while his crown catches fire puts out the Song and makes him Dizzy.' },
      { layer: 'primary', element: 'frost', reality: 'veil', mult: 1.6, requiresEvidence: ['ash_inscription', 'wisp_guidance'], anomalyText: 'The cold sinks in strangely deep. He shivers, as if something is being kept safe.', description: 'He lives by burning memories: Calm in the Dream keeps them safe. x1.6 damage, and Pause stops his healing.' },
    ],
    origin: {
      element: 'frost', reality: 'veil', requiresEvidence: ['memorial_wall', 'king_true_name', 'king_hesitates'],
      actionName: 'Speak His Name', actionCost: 2, hpBelow: 0.7,
      description: 'The Hollow King is Auren, Keeper of the Fire. He burns his memories to stay, and each one he burns makes him less himself.',
      resultText: '"Auren." The crown stops burning. Ash falls from his face like snow. "...That was MY name."',
      removesResist: ['ember'], stopsRegen: true, enemyDamageMult: 0.5,
      enablesResolution: { actionName: 'Lay the Crown to Rest', hpBelow: 0.35, text: 'You lift the crown from his head. He lets you. "Someone will need a fire that warms without burning," he says, and melts into light.' },
    },
    visualClues: ['Frost never settles on him', 'His hollow crown catches fire before his biggest attack', 'Fire seems to feed him, not hurt him'],
    narrativeClues: ['Your parent\'s note on the Memory Wall', 'The words on the Ash Statue', 'A ring buried in the ash'],
    discoveryConditions: ['Obvious: you can see it; hit him with Calm to be sure', 'Timing: Spark in the Dream while his crown catches fire', 'Secret: the statue\'s words and the freed sprite\'s advice', 'The Real Problem: your parent\'s note + his real name + seeing him stop'],
    combatObservations: [
      { id: 'king_hesitates_obs', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'king_hesitates', text: 'The Hollow King freezes: "...I knew this cold once."' },
    ],
    mochiClue: { evidence: 'king_true_name', text: 'Mochi digs by the throne and trots back with a burnt ring. "Shiny. Not food. But important."' },
    lootTable: 'hollow_king',
    reawakening: { characterId: 'gentleman', humanIdentity: 'The Gentleman' },
  },
};

for (const p of PACKS) Object.assign(ENEMIES, p.enemies ?? {});
