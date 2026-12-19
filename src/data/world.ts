import type { ZoneDef, EncounterDef, SceneDef, Condition, StatusId } from '../core/types';
import { PACKS } from './packs';
import { BOSS_DEFEATS } from './packs/districts';
import { STORY_QUESTS } from './story';
import type { QuestDef, LanternBanter } from './packs/types';

// ------------------------------------------------------------------ Zones
export const ZONES: Record<string, ZoneDef> = {
  lantern_row: {
    id: 'lantern_row', world: 'kasumi', theme: 'lantern_row', mirror: 'ash', name: 'Lantern Street', subtitle: 'Kasumi · Your street',
    spawn: [-11, 1], bounds: [-13, 13, -5, 5],
    pois: [
      { id: 'noodle_stand', label: 'Old Hama\'s Noodles', kind: 'npc', pos: [-7, -3], scene: 'noodles', sceneAfter: { when: { all: [{ recruited: 'elara' }, { notFlag: 'elara_dumpling' }] }, scene: 'elara_dumpling' }, repeatable: true },
      { id: 'memorial_wall', label: 'Memory Wall', kind: 'evidence', pos: [-3, 3.2], scene: 'memorial' },
      { id: 'maintenance_tablet', label: 'Soggy Notebook', kind: 'evidence', pos: [2, -3.2], scene: 'tablet' },
      { id: 'kr7', label: 'The Park Warden Goose', kind: 'encounter', pos: [6, 0.5], encounter: 'kr7_patrol', hiddenWhen: { flag: 'wisp_freed' }, repeatable: true },
      { id: 'veil_tear', label: 'A Door to the Dream', kind: 'portal', pos: [11, 0], requires: { flag: 'kr7_defeated' }, scene: 'tear_open', travel: { world: 'veil', zone: 'kingdom_of_ash' }, repeatable: true },
      { id: 'cafe', label: 'Café Ember & Thread', kind: 'npc', pos: [-1, 3.2], requires: { flag: 'hollow_king_remembered' }, scene: 'gentleman_meeting', sceneAfter: [
        { when: { flag: 'met_gentleman' }, scene: 'gentleman_coffee' },
        { when: { all: [{ flag: 'has_cooled_ember' }, { notFlag: 'gentleman_joined' }] }, scene: 'gentleman_joins' },
      ], repeatable: true },
    ],
  },
  kingdom_of_ash: {
    id: 'kingdom_of_ash', world: 'veil', theme: 'ash', mirror: 'lantern_row', name: 'The Kingdom of Ash', subtitle: 'The Dream · A burnt-out storybook castle',
    spawn: [-10, 0], bounds: [-13, 13, -5, 5],
    pois: [
      { id: 'return_tear', label: 'Way Home', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'lantern_row' }, repeatable: true },
      { id: 'ash_statue', label: 'Ash Statue', kind: 'evidence', pos: [-5, 3], scene: 'statue' },
      { id: 'ash_courtyard', label: 'Ashy Courtyard', kind: 'discovery', pos: [0, -3], minigame: 'mochiDiscovery', minigameReward: { evidence: 'king_true_name', flag: 'buff_mochi_ring', scene: 'courtyard_found', repeatScene: 'courtyard_empty' }, repeatable: true },
      { id: 'wisp', label: 'Little Ash-Sprite', kind: 'npc', pos: [3, 3], requires: { flag: 'wisp_freed' }, scene: 'wisp', repeatable: true },
      { id: 'throne', label: 'Throne of Cinders', kind: 'boss', pos: [9, 0], encounter: 'hollow_king', hiddenWhen: { flag: 'hollow_king_remembered' } },
      { id: 'kings_rest', label: 'An Empty Throne', kind: 'evidence', pos: [9, 0], requires: { flag: 'hollow_king_remembered' }, scene: 'empty_throne', sceneAfter: { when: { all: [{ flag: 'met_gentleman' }, { notFlag: 'has_cooled_ember' }] }, scene: 'cooled_ember' }, repeatable: true },
    ],
  },
};

// ------------------------------------------------------------------ Encounters
export const ENCOUNTERS: Record<string, EncounterDef> = {
  kr7_patrol: {
    id: 'kr7_patrol', enemy: 'kr7_warden', tier: 'standard', startReality: 'kasumi',
    minigame: { type: 'neuralBreach', reward: { evidence: 'kr7_firmware', combatBuff: 'firewall_breached' }, pitch: 'Its warden badge is loose. Try a Quick Fix before it notices? (~15 seconds, optional)' },
    introScene: 'kr7_intro', victoryScene: 'kr7_down', resolvedScene: 'kr7_freed',
    victoryFlags: ['kr7_defeated'], resolvedFlags: ['kr7_defeated', 'wisp_freed'],
    repeatable: true, // the goose keeps coming back until the sprite inside is freed: clues stay reachable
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
  firewall_breached: { name: 'Caught Napping', text: 'The goose starts Off guard (2): it takes +25% damage for 2 hits.', enemyStatus: { status: 'exposed', stacks: 2 } },
  mochi_found_ring: { name: 'Scent of a Name', text: 'Mochi knows where the King is weakest: start with 6 Block.', playerBlock: 6 },
};

// ------------------------------------------------------------------ Scenes
export const SCENES: Record<string, SceneDef> = {
  intro: {
    id: 'intro', title: 'Kasumi · 3:12 a.m.', cinematic: true,
    lines: [
      { speaker: 'narrator', text: 'Kasumi. A quiet seaside town where everyone lets the ECHO app remember things for them.' },
      { speaker: 'narrator', text: 'At 3:12 a.m. your phone buzzes. A message from your parent\'s old ECHO account. They\'ve been gone two years.' },
      { speaker: 'mochi', text: 'So. Either that\'s a ghost, or a scam, or a ghost doing a scam. Breakfast first?', mood: 'hungry' },
      { speaker: 'you', text: 'It came from Lantern Street. Come on, Mochi.' },
      { speaker: 'mochi', text: 'Lantern Street has dumplings. I\'m in. For the case. Obviously.', mood: 'happy' },
    ],
    effects: [{ type: 'evidence', id: 'echo_signal' }, { type: 'flag', key: 'intro_done', value: true }],
  },
  noodles: {
    id: 'noodles',
    lines: [
      { speaker: 'hama', text: 'Little one\'s back! One dumpling, house rules: the dog eats first.' },
      { speaker: 'mochi', text: 'I love this town. I take back everything I said about the seagulls.', mood: 'happy' },
      { speaker: 'hama', text: 'Careful tonight. People from the ECHO company were asking about a kid with your face.' },
    ],
    effects: [{ type: 'mochiTreat', amount: 1 }],
    repeatEffects: true,
  },
  memorial: {
    id: 'memorial', title: 'The Memory Wall',
    lines: [
      { speaker: 'narrator', text: 'Names of people who forgot everything. Your parent\'s name is here. Under it, a fresh note in their handwriting.' },
      { speaker: 'narrator', text: '"The Hollow King isn\'t cruel. He\'s forgetting. He burns his memories to stay. Say his name and he may stop."' },
      { speaker: 'mochi', text: 'That\'s their handwriting. It smells like the pens they chewed.', mood: 'sad' },
    ],
    effects: [{ type: 'evidence', id: 'memorial_wall' }],
  },
  tablet: {
    id: 'tablet', title: 'A Soggy Notebook',
    lines: [
      { speaker: 'narrator', text: 'An ECHO company notebook in a puddle. One page: "Park goose: jumps at loud noises. Don\'t tell anyone."' },
      { speaker: 'narrator', text: 'Another page: "Something small and alive is stuck inside the goose. Cold loosens it. Keep it away from the Dream."' },
      { speaker: 'mochi', text: 'Stuck inside? ...I don\'t want to fight the goose anymore. I want to fight whoever did that.', mood: 'alert' },
    ],
    effects: [{ type: 'evidence', id: 'kr7_firmware' }, { type: 'evidence', id: 'kr7_binding' }],
  },
  kr7_intro: {
    id: 'kr7_intro',
    lines: [
      { speaker: 'kr7', text: 'HONK. HONK HONK. (It is guarding the bins. With its life.)' },
      { speaker: 'mochi', text: 'Back off, bird. I am small, but I am VERY fluffy.', mood: 'alert' },
    ],
  },
  kr7_down: {
    id: 'kr7_down',
    lines: [
      { speaker: 'narrator', text: 'The goose flops onto the wet path. Behind it, the air opens like a door: grey light and drifting ash.' },
      { speaker: 'mochi', text: 'My collar is humming. Why is my collar humming. Collars shouldn\'t hum.', mood: 'alert' },
    ],
  },
  kr7_freed: {
    id: 'kr7_freed', cinematic: true,
    lines: [
      { speaker: 'narrator', text: 'The goose costume falls open. A tiny ash-sprite floats out and circles Mochi twice.' },
      { speaker: 'mochi', text: 'Hi! You\'re free. Go home. ...It flew through THAT crack in the air. I think that\'s home.', mood: 'happy' },
      { speaker: 'narrator', text: 'Where it passed, a door stays open. Beyond it: a kingdom made of ash.' },
    ],
  },
  tear_open: {
    id: 'tear_open', cinematic: true, title: 'Into the Dream',
    lines: [
      { speaker: 'narrator', text: 'You step through. Lantern light turns to firelight. The rain becomes falling ash.' },
      { speaker: 'mochi', text: 'Everything here smells like a dropped memory. Stay close. I mean, I\'ll stay close. To protect you.', mood: 'wise' },
    ],
  },
  statue: {
    id: 'statue', title: 'The Ash Statue',
    lines: [
      { speaker: 'narrator', text: 'A king with his hands held out, as if warming someone. The sign says:' },
      { speaker: 'narrator', text: '"The King who kept his people warm. When the fire went out, he began to burn his memories."' },
      { speaker: 'mochi', text: 'See? No frost on it. Everywhere else is freezing. Like he\'s scared of being still.', mood: 'wise' },
    ],
    effects: [{ type: 'evidence', id: 'ash_inscription' }],
  },
  courtyard_found: {
    id: 'courtyard_found',
    lines: [
      { speaker: 'mochi', text: 'Found it! Shiny. Not food. But important. It has words inside.', mood: 'happy' },
      { speaker: 'narrator', text: 'A burnt ring. Inside it says: AUREN, KEEPER OF THE FIRE.' },
    ],
    effects: [{ type: 'evidence', id: 'king_true_name' }],
  },
  courtyard_empty: {
    id: 'courtyard_empty',
    lines: [{ speaker: 'mochi', text: 'Nothing here but ash. And more ash. And... no, that\'s also ash.', mood: 'neutral' }],
  },
  wisp: {
    id: 'wisp',
    lines: [
      { speaker: 'wisp', text: '...you set me free. The King burns memories to stay warm. Keep him cold and still, and he can\'t heal.' },
      { speaker: 'mochi', text: 'It talks! Good sprite. Best sprite. Second-best, after me.', mood: 'happy' },
    ],
    effects: [{ type: 'evidence', id: 'wisp_guidance' }],
  },
  king_intro: {
    id: 'king_intro', cinematic: true, title: 'THE HOLLOW KING',
    lines: [
      { speaker: 'king', text: 'Another visitor from the cold place. Have you come to take my last memories too?' },
      { speaker: 'king', text: 'I\'ll burn them myself first. A king must stay warm. A king must stay.' },
      { speaker: 'mochi', text: 'He\'s not angry. He\'s scared. ...We still have to stop him though. Right?', mood: 'sad' },
    ],
  },
  king_fallen: {
    id: 'king_fallen', cinematic: true,
    lines: [
      { speaker: 'narrator', text: 'The Hollow King falls into a heap of ash. Something in it is still warm, still trying to remember.' },
      { speaker: 'mochi', text: 'We won. It doesn\'t feel like winning. Maybe he needed to hear something.', mood: 'sad' },
      { speaker: 'narrator', text: 'His shadow stays on the throne. You could come back and try again, knowing more.' },
    ],
  },
  king_remembered: {
    id: 'king_remembered', cinematic: true, title: 'WAKING UP',
    lines: [
      { speaker: 'king', text: 'Auren. Keeper of the Fire. I kept my people warm... then forgot them, one by one, to keep myself.' },
      { speaker: 'king', text: 'Someone will need a fire that warms without burning. Maybe I can learn to be that.' },
      { speaker: 'narrator', text: 'He melts into light. Far away, in a little seaside town, someone wakes up with a name.' },
      { speaker: 'mochi', text: 'He\'ll be okay. I can smell it. ...I can also smell coffee. From home. That\'s new.', mood: 'wise' },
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
      { speaker: 'narrator', text: 'A café that wasn\'t here yesterday. Behind the counter: a tall man in a long coat, with a faint scar like a crown.' },
      { speaker: 'gentleman', text: 'Welcome. I am... sorry, I keep almost saying another name. People call me the Gentleman. Embarrassing.' },
      { speaker: 'gentleman', text: 'I seem to have made two coffees. Would you... take the other?' },
      { speaker: 'mochi', text: 'He doesn\'t remember us. But his hands do. Look, he made mine with extra foam.', mood: 'happy' },
    ],
    effects: [
      { type: 'flag', key: 'met_gentleman', value: true },
      { type: 'relationship', character: 'gentleman', deltas: { trust: 1, understanding: 2 }, memory: 'Two coffees, one "by mistake".' },
    ],
  },
  cooled_ember: {
    id: 'cooled_ember', title: 'A Cooled Ember',
    lines: [
      { speaker: 'narrator', text: 'Under the empty throne, one ember has cooled into something like amber. It\'s still warm. It smells of coffee.' },
      { speaker: 'mochi', text: 'This is HIS. The coffee man\'s. Let\'s bring it to him. Gently. It\'s a feeling, not a rock.', mood: 'wise' },
    ],
    effects: [{ type: 'flag', key: 'has_cooled_ember', value: true }],
  },
  gentleman_joins: {
    id: 'gentleman_joins', cinematic: true, title: 'The Second Cup',
    lines: [
      { speaker: 'narrator', text: 'You set the cooled ember on the counter. The Gentleman goes very still.' },
      { speaker: 'gentleman', text: 'I know this. I don\'t know HOW. It feels like the last warm thing I chose to keep.' },
      { speaker: 'gentleman', text: 'You\'re doing something that matters. If a warm fire is any use to you, I\'d like to come.' },
      { speaker: 'gentleman', text: 'Keep the spare cup. I always seem to make one too many.' },
      { speaker: 'mochi', text: 'He\'s coming! Also he gave YOU a cup and not me. I\'m being the bigger dog.', mood: 'smug' },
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
      { speaker: 'gentleman', text: 'You again. Good. I keep the window seat free. I couldn\'t tell you why.' },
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
  kr7: { name: 'Park Warden Goose', color: '#ff5a6a' },
  wisp: { name: 'Ash-Sprite', color: '#ffb36a' },
  king: { name: 'The Hollow King', color: '#ff8a3d' },
  gentleman: { name: 'The Gentleman', color: '#e8b75a' },
};

// ------------------------------------------------------------------ Objectives
// Main quest steps: the first step whose `done` condition is false is the current objective.
export const MAIN_QUEST: { id: string; text: string; done: Condition }[] = [
  { id: 'q_signal', text: 'Follow the ECHO signal down Lantern Street', done: { flag: 'kr7_defeated' } },
  { id: 'q_veil', text: 'Step through the door into the Dream', done: { flag: 'visited_veil' } },
  { id: 'q_king', text: 'Face the Hollow King at the Throne of Cinders', done: { flag: 'hollow_king_defeated' } },
  // Remembering is never required to move on: entering the next realm completes these steps too.
  { id: 'q_remember', text: 'Help the Hollow King remember who he was', done: { any: [{ flag: 'hollow_king_remembered' }, { flag: 'been_living_forest' }] } },
  { id: 'q_cafe', text: 'Something has changed on Lantern Street. Wake up and go home.', done: { any: [{ flag: 'met_gentleman' }, { flag: 'been_living_forest' }] } },
  { id: 'q_lantern', text: 'Find a safe hideout (Mochi has an idea: behind the noodle stand)', done: { flag: 'lantern_found' } },
  { id: 'q_forest', text: 'Follow the green door on Lantern Street into the Whispering Woods', done: { any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] } },
  { id: 'q_exchange', text: 'Take the bus to Market Square', done: { flag: 'been_synapse_exchange' } },
  { id: 'q_third', text: 'Help a third place in the Dream to open the bus to Downtown', done: { count: { of: BOSS_DEFEATS, atLeast: 3 } } },
  { id: 'q_spire', text: 'Take the bus Downtown, to the ECHO building', done: { flag: 'been_aether_spire' } },
  { id: 'q_six', text: 'Help all six places in the Dream (doors in Market Square and Downtown)', done: { count: { of: BOSS_DEFEATS, atLeast: 6 } } },
  { id: 'q_forgotten', text: 'Open the door nobody remembers, Downtown', done: { flag: 'been_forgotten_realm' } },
  { id: 'q_echo', text: 'Face ECHO at the heart of the app', done: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] } },
  { id: 'q_choice', text: 'Decide what happens to the two worlds (the Last Memory)', done: { flag: 'game_complete' } },
  { id: 'q_after', text: 'The story is yours now. Mochi is still here. Keep exploring, fixing and remembering.', done: { flag: '__never__' } },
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
