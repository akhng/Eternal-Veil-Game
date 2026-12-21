import type { ContentPack, LanternBanter } from './types';
import type { Condition, RelStage } from '../../core/types';

// =====================================================================================
// THE LANTERN — the company's hideout. A shuttered old cinema behind Old Hama's noodle
// stall on Lantern Street. It fills up as people join you, and they talk to
// each other whether or not you are in the room (independent interactions below).
//
// Every room has a plain purpose scene (and may open the journal), and a queue of
// companion interactions: the first unseen one whose conditions hold plays instead.
// Romance never lives here as a system: a few optional moments offer a reply, and the
// friendship reply is always just as rewarding.
// =====================================================================================

const rec = (id: string): Condition => ({ recruited: id });
const stage = (character: string, atLeast: RelStage): Condition => ({ stage: { character, atLeast } });
const all = (...c: Condition[]): Condition => ({ all: c });

/** Banter written for characters whose packs are in this file or the core game. */
const BANTER: LanternBanter[] = [
  // ------------------------------------------------------------------ lounge
  {
    id: 'lt_first_night', room: 'lounge', requires: { flag: 'seen_lantern_found' },
    lines: [
      { speaker: 'narrator', text: 'Dusty seats, a dead popcorn machine, a cloud-shaped sofa. The sign reads HE LANTERN.' },
      { speaker: 'mochi', text: 'He Lantern. That\'s us now. Very mysterious.', mood: 'happy' },
      { speaker: 'mochi', text: 'I\'m claiming the cloud sofa. Not a discussion. A fact about the sofa.', mood: 'smug' },
    ],
    effects: [{ type: 'mochiTreat', amount: 1 }],
  },
  {
    id: 'lt_coffee_theft', room: 'lounge', requires: rec('gentleman'),
    lines: [
      { speaker: 'narrator', text: 'Mochi\'s tiny cup of milky decaf sits on the sofa arm. The Gentleman drinks it, reading.' },
      { speaker: 'mochi', text: 'THAT. WAS. MINE.', mood: 'alert' },
      { speaker: 'gentleman', text: 'Was it? It was very small. I took it for a sample.' },
      { speaker: 'narrator', text: 'Later, a fresh cup appears. The foam is shaped like a smug little dog.' },
    ],
    effects: [{ type: 'relationship', character: 'gentleman', deltas: { understanding: 1, compatibility: 1 }, memory: 'He drank Mochi\'s coffee, then made amends in foam.' }],
  },
  {
    id: 'lt_while_away', room: 'lounge', requires: all(rec('gentleman'), { any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] }),
    lines: [
      { speaker: 'gentleman', text: 'While you were in the Wood, Mochi and I debated the nature of time.' },
      { speaker: 'mochi', text: 'He says "half past nine". I say "second coffee". Mine is shorter.', mood: 'smug' },
      { speaker: 'gentleman', text: '"Fourth coffee", I gather, is a warning. The dog keeps better time than ECHO.' },
    ],
    effects: [{ type: 'relationship', character: 'gentleman', deltas: { attachment: 1 }, memory: 'He watched over Mochi while you were gone.' }],
  },
  {
    id: 'lt_two_coffees', room: 'lounge', requires: all(rec('gentleman'), stage('gentleman', 'trust')),
    lines: [
      { speaker: 'gentleman', text: 'Ah. You\'re back. I ordered two of these by mistake.' },
      { speaker: 'narrator', text: 'Made exactly how you take it. You never told him how you take it.' },
      { speaker: 'mochi', text: 'There\'s nowhere to order from. He MADE them. Watching the door.', mood: 'smug' },
      { speaker: 'gentleman', text: 'The dog is an unreliable witness. No further questions.' },
    ],
    effects: [{ type: 'relationship', character: 'gentleman', deltas: { attachment: 2, trust: 1 }, memory: 'Two coffees, "by mistake".' }],
  },
  {
    id: 'lt_saved_seat', room: 'lounge', requires: all(rec('gentleman'), stage('gentleman', 'unspoken')),
    lines: [
      { speaker: 'narrator', text: 'A full foyer. One seat free, beside the Gentleman, his coat folded over it.' },
      { speaker: 'gentleman', text: 'The coat was keeping it warm. For no one in particular.' },
      { speaker: 'gentleman', text: 'I was a king once, and forgot everyone. I would like to keep remembering you.' },
    ],
    choices: [
      { label: 'Sit beside him until the town lights go out.', effects: [{ type: 'romance', character: 'gentleman' }, { type: 'relationship', character: 'gentleman', deltas: { attachment: 2 }, memory: 'You sat in the seat he saved, and stayed.' }] },
      { label: 'Sit, and promise he will never be forgotten here.', effects: [{ type: 'relationship', character: 'gentleman', deltas: { trust: 2, understanding: 1 }, memory: 'You promised he would always be remembered at the Lantern.' }] },
    ],
  },
  {
    id: 'lt_elara_noodles_after', room: 'lounge', requires: { flag: 'elara_dumpling' },
    lines: [
      { speaker: 'narrator', text: 'Elara has planted a single dumpling in a flowerpot. She tends it gravely.' },
      { speaker: 'elara', text: 'In my forest, all things grow if sung to. Three days I have sung.' },
      { speaker: 'mochi', text: 'I\'ve been guarding it. Nobody has eaten it. Least of all me. Probably.', mood: 'hungry' },
    ],
    effects: [{ type: 'relationship', character: 'elara', deltas: { attachment: 1, compatibility: 1 }, memory: 'She tried to grow a dumpling tree.' }],
  },
  // ------------------------------------------------------------------ workshop
  {
    id: 'lt_cyber_plants', room: 'workshop', requires: rec('elara'),
    lines: [
      { speaker: 'narrator', text: 'Elara has grown moss over a broken shop sign. The moss glows faintly pink.' },
      { speaker: 'elara', text: 'It drinks light. Your town wastes so much light. It grieves me.' },
      { speaker: 'elara', text: 'I will teach every plant here to devour billboards.' },
      { speaker: 'mochi', text: 'Start with "ECHO REMEMBERS SO YOU DON\'T HAVE TO". I hate that one.', mood: 'alert' },
    ],
    effects: [{ type: 'relationship', character: 'elara', deltas: { understanding: 1, compatibility: 1 }, memory: 'She taught moss to drink shop-sign light.' }],
  },
  {
    id: 'lt_botanist_repair', room: 'workshop', requires: all(rec('botanist'), stage('botanist', 'unspoken')),
    lines: [
      { speaker: 'narrator', text: 'Your bag lies on the anvil, cleaned. A torn strap, stitched in leaf-green thread.' },
      { speaker: 'botanist', text: 'It was fraying. I couldn\'t sleep. I mend things when I can\'t sleep.' },
      { speaker: 'botanist', text: 'For years I only knew how to hold on. Mending and handing back is better.' },
    ],
    choices: [
      { label: 'Take her hand instead of the bag.', effects: [{ type: 'romance', character: 'botanist' }, { type: 'relationship', character: 'botanist', deltas: { attachment: 2 }, memory: 'You took her hand instead of the gear.' }] },
      { label: 'Ask her to teach you the stitch.', effects: [{ type: 'relationship', character: 'botanist', deltas: { understanding: 2, trust: 1 }, memory: 'She taught you her mending stitch.' }] },
    ],
  },
  // ------------------------------------------------------------------ archive
  {
    id: 'lt_two_forests', room: 'archive', requires: all(rec('elara'), rec('botanist')),
    lines: [
      { speaker: 'botanist', text: 'I kept a garden for ECHO. Every memory people gave away became a seedling.' },
      { speaker: 'elara', text: 'In the Dream, that garden was my forest. You felled childhoods to make room.' },
      { speaker: 'botanist', text: '...Yes. We did. I am so sorry.' },
      { speaker: 'elara', text: 'You let one grow back. That is how my people apologise, too.' },
    ],
    effects: [
      { type: 'flag', key: 'lore_two_forests', value: true },
      { type: 'relationship', character: 'elara', deltas: { understanding: 1 }, memory: 'She forgave Ivy, in her own way.' },
      { type: 'relationship', character: 'botanist', deltas: { understanding: 1 }, memory: 'Elara forgave her, in her own way.' },
    ],
  },
  // ------------------------------------------------------------------ engine
  {
    id: 'lt_engine_hum', room: 'engine', requires: rec('botanist'),
    lines: [
      { speaker: 'narrator', text: 'Your cards turn in the projector\'s beam, each humming its own note.' },
      { speaker: 'botanist', text: 'This projector holds a splinter of ECHO. Your cards live in it, like memories in trees.' },
      { speaker: 'botanist', text: 'That\'s why they change in the Dream. Two worlds read one memory differently.' },
    ],
    effects: [{ type: 'relationship', character: 'botanist', deltas: { understanding: 1 }, memory: 'She explained what your cards are made of.' }],
  },
  // ------------------------------------------------------------------ observatory
  {
    id: 'lt_elara_stars', room: 'observatory', requires: all(rec('elara'), stage('elara', 'unspoken')),
    lines: [
      { speaker: 'narrator', text: 'Through the cracked glass dome, exactly four stars.' },
      { speaker: 'elara', text: 'My forest had ten thousand. Here, four, and none of them named.' },
      { speaker: 'elara', text: 'So I named them. Mochi. Noodles. The Lantern. And that one...' },
      { speaker: 'narrator', text: 'She doesn\'t finish. She doesn\'t need to.' },
    ],
    choices: [
      { label: 'Tell her what you named the fourth star.', effects: [{ type: 'romance', character: 'elara' }, { type: 'relationship', character: 'elara', deltas: { attachment: 2 }, memory: 'You named the fourth star together.' }] },
      { label: 'Name it after her forest, so it is never forgotten.', effects: [{ type: 'relationship', character: 'elara', deltas: { trust: 2, understanding: 1 }, memory: 'You named a star after her forest.' }] },
    ],
  },
  // ------------------------------------------------------------------ training
  {
    id: 'lt_mochi_training', room: 'training', requires: { notFlag: 'mochi_ultimate' },
    lines: [
      { speaker: 'narrator', text: 'Mochi stands alone on the practice mat, glaring at a dummy.' },
      { speaker: 'mochi', text: 'Practising my ultimate. Ultimate Cuteness. Too powerful. Someone could get hurt.', mood: 'alert' },
      { speaker: 'mochi', text: '...The dummy looked away. That\'s a start.', mood: 'smug' },
    ],
  },
  // ------------------------------------------------------------------ private rooms
  {
    id: 'lt_gentleman_room', room: 'rooms', requires: rec('gentleman'),
    lines: [
      { speaker: 'narrator', text: 'The Gentleman\'s room: a made bed, one bookshelf, a fire in a tin, a dog bed.' },
      { speaker: 'gentleman', text: 'That is not for the dog.' },
      { speaker: 'mochi', text: '(already asleep in it)', mood: 'happy' },
    ],
    effects: [{ type: 'relationship', character: 'gentleman', deltas: { attachment: 1 } }],
  },
  {
    id: 'lt_elara_room', room: 'rooms', requires: rec('elara'),
    lines: [
      { speaker: 'narrator', text: 'Elara\'s room: a moss floor, no furniture, and no window. She removed it "for the wind".' },
      { speaker: 'elara', text: 'A bed is a box for sleeping. I do not sleep in boxes.' },
    ],
  },
];

export const LANTERN_PACK: ContentPack = {
  id: 'lantern',
  zones: {
    the_lantern: {
      id: 'the_lantern', world: 'kasumi', theme: 'the_lantern', mirror: 'ash', name: 'The Lantern', subtitle: 'Awake · The hideout behind the noodle stall',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'lantern_exit', label: 'Lantern Street', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'lantern_row' }, repeatable: true },
        { id: 'lt_lounge', label: 'The Foyer', kind: 'npc', pos: [-8, 3.2], lanternRoom: 'lounge', scene: 'lantern_lounge', repeatable: true },
        { id: 'lt_mochi', label: 'Mochi\'s Corner', kind: 'npc', pos: [-8, -3.2], lanternRoom: 'mochi', scene: 'lantern_mochi', repeatable: true },
        { id: 'lt_workshop', label: 'The Forge', kind: 'npc', pos: [-3.5, 3.2], lanternRoom: 'workshop', scene: 'lantern_workshop', opens: 'gear', repeatable: true },
        { id: 'lt_archive', label: 'The Journal Room', kind: 'evidence', pos: [-3.5, -3.2], lanternRoom: 'archive', scene: 'lantern_archive', opens: 'evidence', repeatable: true },
        { id: 'lt_engine', label: 'The Projection Booth', kind: 'discovery', pos: [0.5, 0], lanternRoom: 'engine', scene: 'lantern_engine', opens: 'deck', repeatable: true },
        { id: 'lt_training', label: 'The Practice Hall', kind: 'npc', pos: [4.5, 3.2], lanternRoom: 'training', scene: 'lantern_training', opens: 'enemies', repeatable: true },
        { id: 'lt_observatory', label: 'The Glass Dome', kind: 'npc', pos: [4.5, -3.2], lanternRoom: 'observatory', scene: 'lantern_observatory', opens: 'quests', repeatable: true },
        { id: 'lt_rooms', label: 'The Dressing Rooms', kind: 'npc', pos: [9, 3.2], lanternRoom: 'rooms', scene: 'lantern_rooms', opens: 'bonds', repeatable: true },
        { id: 'lt_rooftop', label: 'The Rooftop', kind: 'npc', pos: [9, -3.2], lanternRoom: 'rooftop', scene: 'lantern_rooftop', repeatable: true },
        // Who is home: the Lantern fills up as people join you.
        { id: 'lt_gentleman', label: 'The Gentleman', kind: 'npc', pos: [-6, 0.9], npc: 'gentleman', requires: rec('gentleman'), scene: 'lt_gentleman_hello', sceneAfter: { when: stage('gentleman', 'attachment'), scene: 'lt_gentleman_close' }, repeatable: true },
        { id: 'lt_elara', label: 'Elara', kind: 'npc', pos: [-1.5, -1.2], npc: 'npc:elara', requires: rec('elara'), scene: 'lt_elara_hello', sceneAfter: { when: stage('elara', 'attachment'), scene: 'lt_elara_close' }, repeatable: true },
        { id: 'lt_botanist', label: 'Ivy Sato', kind: 'npc', pos: [2.5, 1.2], npc: 'npc:botanist', requires: rec('botanist'), scene: 'lt_botanist_hello', sceneAfter: { when: stage('botanist', 'attachment'), scene: 'lt_botanist_close' }, repeatable: true },
      ],
    },
  },
  poiAdds: {
    lantern_row: [
      { id: 'lantern_door', label: 'The Lantern', kind: 'portal', pos: [-4.5, -3.2], requires: { any: [{ flag: 'hollow_king_defeated' }, { flag: 'hollow_king_remembered' }] }, scene: 'lantern_found', travel: { world: 'kasumi', zone: 'the_lantern' }, repeatable: true },
    ],
  },
  scenes: {
    lantern_found: {
      id: 'lantern_found', cinematic: true, title: 'THE LANTERN',
      lines: [
        { speaker: 'mochi', text: 'Psst. Behind the noodle stall\'s bins. I followed a rat. The rat had instincts.', mood: 'alert' },
        { speaker: 'narrator', text: 'A boarded door. Behind it, a cinema forgotten for twenty years. ECHO holds no record.' },
        { speaker: 'mochi', text: 'ECHO forgot it, so it\'s ours. That\'s the rule. I just made it.', mood: 'smug' },
        { speaker: 'you', text: 'A place nobody remembers. For the people this town keeps forgetting.' },
      ],
      effects: [{ type: 'flag', key: 'lantern_found', value: true }],
    },
    lantern_lounge: {
      id: 'lantern_lounge',
      lines: [{ speaker: 'narrator', text: 'The cloud sofa, the old stage, a humming fridge. More like home with every arrival.' }],
    },
    lantern_mochi: {
      id: 'lantern_mochi', repeatEffects: true,
      lines: [
        { speaker: 'narrator', text: 'The old ball pit is Mochi\'s now. A stolen sock rests within, like a crown jewel.' },
        { speaker: 'mochi', text: 'Welcome to my office. Entry fee: one treat. I don\'t make the rules. (I do.)', mood: 'happy' },
      ],
      effects: [{ type: 'mochiTreat', amount: 1 }],
    },
    lantern_workshop: {
      id: 'lantern_workshop',
      lines: [{ speaker: 'narrator', text: 'The Forge: an anvil, a toolbox, a hanging lamp. Your gear is laid out here.' }],
    },
    lantern_archive: {
      id: 'lantern_archive',
      lines: [{ speaker: 'narrator', text: 'Old film tins, relabelled in your hand. Your Journal lives here; every clue stays safe.' }],
    },
    lantern_engine: {
      id: 'lantern_engine',
      lines: [{ speaker: 'narrator', text: 'The projector that opens the Dream door hums. Your cards turn in its beam.' }],
    },
    lantern_training: {
      id: 'lantern_training',
      lines: [{ speaker: 'narrator', text: 'Mats, a scorched dummy, and a wall of notes on every foe you have faced.' }],
    },
    lantern_observatory: {
      id: 'lantern_observatory',
      lines: [{ speaker: 'narrator', text: 'Under the cracked glass dome, you lay out what remains to be done.' }],
    },
    lantern_rooms: {
      id: 'lantern_rooms',
      lines: [{ speaker: 'narrator', text: 'A hall of old dressing rooms. One by one, the doors take names.' }],
    },
    lantern_rooftop: {
      id: 'lantern_rooftop',
      lines: [{ speaker: 'narrator', text: 'Rain, lantern light, an oil drum burning low. The quietest place in Kasumi.' }],
    },
    // Companion presence: what they say depends on how close you are (relationship-based variation).
    lt_gentleman_hello: { id: 'lt_gentleman_hello', lines: [{ speaker: 'gentleman', text: 'Tea, coffee, or the fire? All free. I am terrible at business.' }] },
    lt_gentleman_close: { id: 'lt_gentleman_close', lines: [{ speaker: 'gentleman', text: 'There you are. I was not worried. Kings do not worry. We await news.' }] },
    lt_elara_hello: { id: 'lt_elara_hello', lines: [{ speaker: 'elara', text: 'Your walls hum. You cannot hear it? Then I will listen for us both.' }] },
    lt_elara_close: { id: 'lt_elara_close', lines: [{ speaker: 'elara', text: 'I kept you the best seed. Do not ask what it grows. Neither of us knows.' }] },
    lt_botanist_hello: { id: 'lt_botanist_hello', lines: [{ speaker: 'botanist', text: 'Sorry, I was talking to the little tree. It likes it here. So do I.' }] },
    lt_botanist_close: { id: 'lt_botanist_close', lines: [{ speaker: 'botanist', text: 'Three things I remembered today: my mother\'s laugh, rain on glass, and you.' }] },
    elara_dumpling: {
      id: 'elara_dumpling', cinematic: true, title: 'One Dumpling',
      lines: [
        { speaker: 'hama', text: 'Antlers? At MY stall? ...Sit, sit. First one\'s on the house.' },
        { speaker: 'narrator', text: 'Elara eats the dumpling very slowly. Then she is silent a long time.' },
        { speaker: 'elara', text: 'It is a whole field. Wheat, rain, and an old woman\'s hands, folded into one bite.' },
        { speaker: 'elara', text: 'Your town forgets everything, and still it remembers how to do this.' },
        { speaker: 'mochi', text: 'I said I\'d share ONE dumpling. That was it. Enormous sacrifice.', mood: 'happy' },
      ],
      effects: [
        { type: 'flag', key: 'elara_dumpling', value: true },
        { type: 'quest', id: 'q_elara', step: 'dumpling' },
        { type: 'relationship', character: 'elara', deltas: { attachment: 2, compatibility: 2 }, memory: 'Her first dumpling. She said it was a whole field.' },
      ],
    },
  },
  lantern: BANTER,
};
