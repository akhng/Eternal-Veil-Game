import type { ZoneDef, EncounterDef, SceneDef, Condition, StatusId } from '../core/types';
import { PACKS } from './packs';
import { BOSS_DEFEATS } from './packs/districts';
import { STORY_QUESTS } from './story';
import type { QuestDef, LanternBanter } from './packs/types';

// ------------------------------------------------------------------ Zones
export const ZONES: Record<string, ZoneDef> = {
  lantern_row: {
    id: 'lantern_row', world: 'kasumi', theme: 'lantern_row', mirror: 'ash', name: 'Lantern Row', subtitle: 'Kasumi-9 · Undercity Market District',
    spawn: [-11, 1], bounds: [-13, 13, -5, 5],
    pois: [
      { id: 'noodle_stand', label: 'Old Hama\'s Noodles', kind: 'npc', pos: [-7, -3], scene: 'noodles', sceneAfter: { when: { all: [{ recruited: 'elara' }, { notFlag: 'elara_dumpling' }] }, scene: 'elara_dumpling' }, repeatable: true },
      { id: 'memorial_wall', label: 'Memorial Wall', kind: 'evidence', pos: [-3, 3.2], scene: 'memorial' },
      { id: 'maintenance_tablet', label: 'Discarded Tablet', kind: 'evidence', pos: [2, -3.2], scene: 'tablet' },
      { id: 'kr7', label: 'KR-7 Warden', kind: 'encounter', pos: [6, 0.5], encounter: 'kr7_patrol', hiddenWhen: { flag: 'wisp_freed' }, repeatable: true },
      { id: 'veil_tear', label: 'Tear in the Veil', kind: 'portal', pos: [11, 0], requires: { flag: 'kr7_defeated' }, scene: 'tear_open', travel: { world: 'veil', zone: 'kingdom_of_ash' }, repeatable: true },
      { id: 'cafe', label: 'Café Ember & Thread', kind: 'npc', pos: [-1, 3.2], requires: { flag: 'hollow_king_remembered' }, scene: 'gentleman_meeting', sceneAfter: [
        { when: { flag: 'met_gentleman' }, scene: 'gentleman_coffee' },
        { when: { all: [{ flag: 'has_cooled_ember' }, { notFlag: 'gentleman_joined' }] }, scene: 'gentleman_joins' },
      ], repeatable: true },
    ],
  },
  kingdom_of_ash: {
    id: 'kingdom_of_ash', world: 'veil', theme: 'ash', mirror: 'lantern_row', name: 'Kingdom of Ash', subtitle: 'The Veil · First of the Seven Realms',
    spawn: [-10, 0], bounds: [-13, 13, -5, 5],
    pois: [
      { id: 'return_tear', label: 'Way Home', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'lantern_row' }, repeatable: true },
      { id: 'ash_statue', label: 'Ash Statue', kind: 'evidence', pos: [-5, 3], scene: 'statue' },
      { id: 'ash_courtyard', label: 'Ashen Courtyard', kind: 'discovery', pos: [0, -3], minigame: 'mochiDiscovery', minigameReward: { evidence: 'king_true_name', flag: 'buff_mochi_ring', scene: 'courtyard_found', repeatScene: 'courtyard_empty' }, repeatable: true },
      { id: 'wisp', label: 'Freed Wisp', kind: 'npc', pos: [3, 3], requires: { flag: 'wisp_freed' }, scene: 'wisp', repeatable: true },
      { id: 'throne', label: 'Throne of Cinders', kind: 'boss', pos: [9, 0], encounter: 'hollow_king', hiddenWhen: { flag: 'hollow_king_remembered' } },
      { id: 'kings_rest', label: 'An Empty Throne', kind: 'evidence', pos: [9, 0], requires: { flag: 'hollow_king_remembered' }, scene: 'empty_throne', sceneAfter: { when: { all: [{ flag: 'met_gentleman' }, { notFlag: 'has_cooled_ember' }] }, scene: 'cooled_ember' }, repeatable: true },
    ],
  },
};

// ------------------------------------------------------------------ Encounters
export const ENCOUNTERS: Record<string, EncounterDef> = {
  kr7_patrol: {
    id: 'kr7_patrol', enemy: 'kr7_warden', tier: 'standard', startReality: 'kasumi',
    minigame: { type: 'neuralBreach', reward: { evidence: 'kr7_firmware', combatBuff: 'firewall_breached' }, pitch: 'Its maintenance port is open. Breach the firmware before it notices you? (~15 seconds, optional)' },
    introScene: 'kr7_intro', victoryScene: 'kr7_down', resolvedScene: 'kr7_freed',
    victoryFlags: ['kr7_defeated'], resolvedFlags: ['kr7_defeated', 'wisp_freed'],
    repeatable: true, // another KR-7 unit keeps patrolling until the wisp inside is freed: clues stay reachable
  },
  hollow_king: {
    id: 'hollow_king', enemy: 'hollow_king', tier: 'boss', startReality: 'veil',
    introScene: 'king_intro', victoryScene: 'king_fallen', resolvedScene: 'king_remembered',
    flagBuffs: [{ flag: 'buff_mochi_ring', buff: 'mochi_found_ring' }],
    victoryFlags: ['hollow_king_defeated'], resolvedFlags: ['hollow_king_defeated', 'hollow_king_remembered', 'reawakening_gentleman'],
    repeatable: true,
  },
};

/** Optional combat buffs earned outside combat (mini-games, story). */
export const COMBAT_BUFFS: Record<string, { name: string; text: string; enemyStatus?: { status: StatusId; stacks: number }; playerBlock?: number }> = {
  firewall_breached: { name: 'Firewall Breached', text: 'KR-7 starts Exposed (2): it takes +25% damage for 2 hits.', enemyStatus: { status: 'exposed', stacks: 2 } },
  mochi_found_ring: { name: 'Scent of a Name', text: 'Mochi knows where the King is weakest: start with 6 Block.', playerBlock: 6 },
};

// ------------------------------------------------------------------ Scenes
export const SCENES: Record<string, SceneDef> = {
  intro: {
    id: 'intro', title: 'Kasumi-9 · 03:12', cinematic: true,
    lines: [
      { speaker: 'narrator', text: 'Kasumi-9. The City That Never Remembers. Twelve million people sell their memories to pay the rent — and buy someone else\'s to feel something.' },
      { speaker: 'narrator', text: 'Your neural jack wakes you at 03:12 with a handshake from ECHO, Aether Dynamics\' memory network. It is signed with your parent\'s research key. Your parent has been dead for two years.' },
      { speaker: 'mochi', text: 'Okay. So. Either that\'s a ghost, or a scam, or a ghost doing a scam. Can we investigate AFTER breakfast?', mood: 'hungry' },
      { speaker: 'you', text: 'The signal is coming from Lantern Row. Come on, Mochi.' },
      { speaker: 'mochi', text: 'Lantern Row has dumplings. I\'m in. For the case. Obviously.', mood: 'happy' },
    ],
    effects: [{ type: 'evidence', id: 'echo_signal' }, { type: 'flag', key: 'intro_done', value: true }],
  },
  noodles: {
    id: 'noodles',
    lines: [
      { speaker: 'hama', text: 'Little one\'s back! One broth-soaked dumpling, house rules: the dog eats first.' },
      { speaker: 'mochi', text: 'I love this city. I take back everything I said about the billboards.', mood: 'happy' },
      { speaker: 'hama', text: 'Careful tonight. Aether Dynamics drones have been sweeping the Row since midnight. Looking for someone with your face, kid.' },
    ],
    effects: [{ type: 'mochiTreat', amount: 1 }],
    repeatEffects: true,
  },
  memorial: {
    id: 'memorial', title: 'The Memorial Wall',
    lines: [
      { speaker: 'narrator', text: 'Names of people whose memories were sold until nothing was left. Your parent\'s name is here — and beneath it, scratched recently, a note in their handwriting.' },
      { speaker: 'narrator', text: '"HOLLOW CROWN — ECHO subject 7. He is not cruel. He is forgetting. He burns each memory to stay real. If anyone speaks his name, he may stop."' },
      { speaker: 'mochi', text: 'That\'s their handwriting. I\'d know it anywhere. It smells like the pens they chewed.', mood: 'sad' },
    ],
    effects: [{ type: 'evidence', id: 'memorial_wall' }],
  },
  tablet: {
    id: 'tablet', title: 'Discarded Maintenance Tablet',
    lines: [
      { speaker: 'narrator', text: 'An Aether Dynamics tablet, dropped in a puddle. The screen still works: KR-7 FIRMWARE 0.9 — NEURAL BUS UNSHIELDED (ship it anyway — R&D).' },
      { speaker: 'narrator', text: 'A second file: an ECHO "containment lattice" schematic. Something living is caged inside each drone. A note: "Cold destabilises the binding. Do NOT field-test in Veil-adjacent zones."' },
      { speaker: 'mochi', text: 'Caged? Inside the robots? ...I don\'t want to fight a robot anymore. I want to fight whoever built it.', mood: 'alert' },
    ],
    effects: [{ type: 'evidence', id: 'kr7_firmware' }, { type: 'evidence', id: 'kr7_binding' }],
  },
  kr7_intro: {
    id: 'kr7_intro',
    lines: [
      { speaker: 'kr7', text: 'CITIZEN. YOUR NEURAL SIGNATURE MATCHES ECHO ANOMALY 7. REMAIN STILL FOR MEMORY EXTRACTION.' },
      { speaker: 'mochi', text: 'Memory extraction? Over my fluffy body. Which is, for the record, unkillable.', mood: 'alert' },
    ],
  },
  kr7_down: {
    id: 'kr7_down',
    lines: [
      { speaker: 'narrator', text: 'The drone crashes to the wet asphalt. Behind it, the air itself tears open — a seam of grey light and drifting ash.' },
      { speaker: 'mochi', text: 'My collar is humming. Why is my collar humming. Collars shouldn\'t hum.', mood: 'alert' },
    ],
  },
  kr7_freed: {
    id: 'kr7_freed', cinematic: true,
    lines: [
      { speaker: 'narrator', text: 'The lattice opens. A tiny ash-wisp — no bigger than Mochi\'s head — drifts out of the dead chassis. It circles Mochi twice.' },
      { speaker: 'mochi', text: 'Hi. Hi! You\'re free now. Go home. ...It went through THAT. Through the sky-crack. I think that\'s home.', mood: 'happy' },
      { speaker: 'narrator', text: 'Where the wisp passed, the air stays torn: a seam of grey light, and beyond it, a kingdom made of ash.' },
    ],
  },
  tear_open: {
    id: 'tear_open', cinematic: true, title: 'Crossing the Veil',
    lines: [
      { speaker: 'narrator', text: 'You step through. Neon bleeds into ember-light. The rain becomes falling ash.' },
      { speaker: 'mochi', text: 'Okay. Everything here smells like a memory someone dropped. Stay close. I mean — I\'ll stay close. To protect you.', mood: 'wise' },
    ],
  },
  statue: {
    id: 'statue', title: 'The Ash Statue',
    lines: [
      { speaker: 'narrator', text: 'A statue of a king holding out his hands, as if warming someone. The inscription reads:' },
      { speaker: 'narrator', text: '"Here stood the King who warmed his people. When the First Light failed, he began to burn what he remembered."' },
      { speaker: 'mochi', text: 'Notice how there\'s no frost on it? Everywhere else is freezing. It\'s like he\'s scared of being still.', mood: 'wise' },
    ],
    effects: [{ type: 'evidence', id: 'ash_inscription' }],
  },
  courtyard_found: {
    id: 'courtyard_found',
    lines: [
      { speaker: 'mochi', text: 'Found it! Shiny. Not food. But important, I think. It has words inside.', mood: 'happy' },
      { speaker: 'narrator', text: 'A scorched signet ring. Engraved inside: AUREN, WARDEN OF HEARTHS.' },
    ],
    effects: [{ type: 'evidence', id: 'king_true_name' }],
  },
  courtyard_empty: {
    id: 'courtyard_empty',
    lines: [{ speaker: 'mochi', text: 'Nothing else here but ash. And more ash. And — no, that\'s also ash.', mood: 'neutral' }],
  },
  wisp: {
    id: 'wisp',
    lines: [
      { speaker: 'wisp', text: '...you opened the cage. The King burns his memories to keep warm. Keep them still. Keep them cold. Then he cannot heal.' },
      { speaker: 'mochi', text: 'It talks! Good wisp. Best wisp. Second-best, after me.', mood: 'happy' },
    ],
    effects: [{ type: 'evidence', id: 'wisp_guidance' }],
  },
  king_intro: {
    id: 'king_intro', cinematic: true, title: 'THE HOLLOW KING',
    lines: [
      { speaker: 'king', text: 'Another visitor from the cold place. Have you come to take my last memories too?' },
      { speaker: 'king', text: 'No matter. I will burn them myself before I let them go. A king must stay warm. A king must stay.' },
      { speaker: 'mochi', text: 'He\'s not angry. He\'s scared. ...We still have to stop him though. Right?', mood: 'sad' },
    ],
  },
  king_fallen: {
    id: 'king_fallen', cinematic: true,
    lines: [
      { speaker: 'narrator', text: 'The Hollow King collapses into a drift of ash. Something in it is still warm — still trying to remember.' },
      { speaker: 'mochi', text: 'We won. It doesn\'t feel like winning. Maybe there was something he needed to hear.', mood: 'sad' },
      { speaker: 'narrator', text: 'His echo lingers on the throne. You could return and face it again — with more understanding.' },
    ],
  },
  king_remembered: {
    id: 'king_remembered', cinematic: true, title: 'REAWAKENING',
    lines: [
      { speaker: 'king', text: 'Auren. Warden of Hearths. I kept my people warm... and then I forgot them, one by one, to keep myself.' },
      { speaker: 'king', text: 'Somewhere, someone will need a fire that does not consume. Perhaps I can learn to be that.' },
      { speaker: 'narrator', text: 'He dissolves into light — not scattered, but carried. Far away, in a city that never remembers, someone wakes up with a name.' },
      { speaker: 'mochi', text: 'He\'ll be okay. I can smell it. ...I can also smell coffee. From the other world. That\'s new.', mood: 'wise' },
    ],
    effects: [{ type: 'aspect', id: 'aspect_hearth' }],
  },
  empty_throne: {
    id: 'empty_throne',
    lines: [{ speaker: 'narrator', text: 'The throne is empty. The ash around it has cooled into something like snow.' }],
  },
  gentleman_meeting: {
    id: 'gentleman_meeting', cinematic: true, title: 'Café Ember & Thread',
    lines: [
      { speaker: 'narrator', text: 'A café that was not here yesterday. Behind the counter, a tall man in a charcoal coat, an ember-gold cravat, and a faint scar across his brow like the line of a crown.' },
      { speaker: 'gentleman', text: 'Welcome. I am — forgive me. I keep almost saying a different name. Call me the proprietor. Most people call me the Gentleman, for reasons I find embarrassing.' },
      { speaker: 'gentleman', text: 'I seem to have made two coffees. I only ordered one from myself. Would you... take the other?' },
      { speaker: 'mochi', text: 'He doesn\'t remember us. But his hands do. Look — he made mine with extra foam.', mood: 'happy' },
    ],
    effects: [
      { type: 'flag', key: 'met_gentleman', value: true },
      { type: 'relationship', character: 'gentleman', deltas: { trust: 1, understanding: 2 }, memory: 'Two coffees, one "by mistake".' },
    ],
  },
  cooled_ember: {
    id: 'cooled_ember', title: 'A Cooled Ember',
    lines: [
      { speaker: 'narrator', text: 'In the ash beneath the empty throne, a single ember has cooled into something like amber. It is still faintly warm. It smells, impossibly, of coffee.' },
      { speaker: 'mochi', text: 'This is HIS. The coffee man. We should bring it to him. ...Gently. It\'s a feeling, not a rock.', mood: 'wise' },
    ],
    effects: [{ type: 'flag', key: 'has_cooled_ember', value: true }],
  },
  gentleman_joins: {
    id: 'gentleman_joins', cinematic: true, title: 'The Second Cup',
    lines: [
      { speaker: 'narrator', text: 'You set the cooled ember on the counter. The Gentleman goes very still.' },
      { speaker: 'gentleman', text: 'I know this. I don\'t know HOW I know this. It feels like... the last warm thing I chose to keep.' },
      { speaker: 'gentleman', text: 'You have been somewhere I cannot remember, doing something that matters. If a fire that does not consume is any use to you — I would like to come.' },
      { speaker: 'gentleman', text: 'Keep the spare cup. I seem to always make one too many.' },
      { speaker: 'mochi', text: 'He\'s coming! Also he gave you a cup and not me. I\'m choosing to be the bigger dog.', mood: 'smug' },
    ],
    effects: [
      { type: 'flag', key: 'gentleman_joined', value: true },
      { type: 'recruit', character: 'gentleman' },
      { type: 'item', templateId: 'hearth_cup' },
      { type: 'relationship', character: 'gentleman', deltas: { trust: 4, understanding: 3 }, memory: 'You brought him the last warm thing he chose to keep.' },
    ],
  },
  gentleman_coffee: {
    id: 'gentleman_coffee',
    lines: [
      { speaker: 'gentleman', text: 'You again. Good. I find I keep the seat by the window free. I couldn\'t tell you why.' },
      { speaker: 'mochi', text: 'He\'s stealing my coffee. He thinks I don\'t see. I see everything.', mood: 'smug' },
    ],
    effects: [{ type: 'relationship', character: 'gentleman', deltas: { trust: 1, attachment: 1 } }],
  },
};

export const SPEAKERS: Record<string, { name: string; color: string; portrait?: string }> = {
  narrator: { name: '', color: '#cfd6ff' },
  you: { name: 'You', color: '#7ff3ff' },
  mochi: { name: 'Mochi', color: '#ffcf8a' },
  hama: { name: 'Old Hama', color: '#ff9f7a' },
  kr7: { name: 'KR-7', color: '#ff5a6a' },
  wisp: { name: 'Ash-Wisp', color: '#ffb36a' },
  king: { name: 'The Hollow King', color: '#ff8a3d' },
  gentleman: { name: 'The Gentleman', color: '#e8b75a' },
};

// ------------------------------------------------------------------ Objectives
// Main quest steps: the first step whose `done` condition is false is the current objective.
export const MAIN_QUEST: { id: string; text: string; done: Condition }[] = [
  { id: 'q_signal', text: 'Follow the ECHO signal down Lantern Row', done: { flag: 'kr7_defeated' } },
  { id: 'q_veil', text: 'Step through the Tear in the Veil', done: { flag: 'visited_veil' } },
  { id: 'q_king', text: 'Confront the Hollow King at the Throne of Cinders', done: { flag: 'hollow_king_defeated' } },
  // Remembering is never required to move on: entering the next realm completes these steps too.
  { id: 'q_remember', text: 'Help the Hollow King remember who he was', done: { any: [{ flag: 'hollow_king_remembered' }, { flag: 'been_living_forest' }] } },
  { id: 'q_cafe', text: 'Something has changed on Lantern Row. Return to Kasumi-9.', done: { any: [{ flag: 'met_gentleman' }, { flag: 'been_living_forest' }] } },
  { id: 'q_lantern', text: 'Find somewhere safe to regroup (Mochi has an idea: behind the noodle stand)', done: { flag: 'lantern_found' } },
  { id: 'q_forest', text: 'Follow the green tear on Lantern Row into the Living Forest', done: { any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] } },
  { id: 'q_exchange', text: 'Take the maglev to the Synapse Exchange', done: { flag: 'been_synapse_exchange' } },
  { id: 'q_third', text: 'Free a third realm of the Veil to open the maglev to the Aether Spire', done: { count: { of: BOSS_DEFEATS, atLeast: 3 } } },
  { id: 'q_spire', text: 'Ride the maglev to the Aether Dynamics Spire', done: { flag: 'been_aether_spire' } },
  { id: 'q_six', text: 'Free all six realms of the Veil (tears in the Exchange and the Spire)', done: { count: { of: BOSS_DEFEATS, atLeast: 6 } } },
  { id: 'q_forgotten', text: 'Open the door nobody remembers, in the Aether Spire', done: { flag: 'been_forgotten_realm' } },
  { id: 'q_echo', text: 'Face ECHO Prime at the Heart of ECHO', done: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] } },
  { id: 'q_choice', text: 'Decide what happens to the two worlds (the Last Memory Protocol)', done: { flag: 'game_complete' } },
  { id: 'q_after', text: 'The story is yours now. Mochi is still here. Keep exploring, forging and remembering.', done: { flag: '__never__' } },
];

/** Main and personal quests contributed by content packs (see data/story.ts for the main arc). */
export const QUESTS: QuestDef[] = [...STORY_QUESTS];

/** Independent companion interactions in the Lantern, keyed by banter id (each is also a scene). */
export const LANTERN: LanternBanter[] = [];

for (const p of PACKS) {
  Object.assign(ZONES, p.zones ?? {});
  Object.assign(ENCOUNTERS, p.encounters ?? {});
  Object.assign(SCENES, p.scenes ?? {});
  Object.assign(SPEAKERS, p.speakers ?? {});
  Object.assign(COMBAT_BUFFS, p.buffs ?? {});
  QUESTS.push(...(p.quests ?? []));
  for (const b of p.lantern ?? []) {
    LANTERN.push(b);
    SCENES[b.id] = { id: b.id, lines: b.lines, effects: b.effects, choices: b.choices };
  }
}
for (const p of PACKS) for (const [zone, pois] of Object.entries(p.poiAdds ?? {})) ZONES[zone]?.pois.push(...pois);
