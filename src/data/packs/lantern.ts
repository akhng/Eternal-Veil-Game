import type { ContentPack, LanternBanter } from './types';
import type { Condition, RelStage } from '../../core/types';

// =====================================================================================
// THE LANTERN — the companion sanctuary. An abandoned entertainment complex under Lantern
// Row, converted into a secret hideout. It fills up as people join you, and they talk to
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
      { speaker: 'narrator', text: 'Old arcade cabinets, a dead karaoke stage, a sofa shaped like a cloud. The neon sign over the door still says THE LANTERN, minus the first T.' },
      { speaker: 'mochi', text: 'HE LANTERN. That\'s us. We\'re He Lantern now.', mood: 'happy' },
      { speaker: 'mochi', text: 'I\'m taking the cloud sofa. That\'s not a discussion. That\'s a fact about the sofa.', mood: 'smug' },
    ],
    effects: [{ type: 'mochiTreat', amount: 1 }],
  },
  {
    id: 'lt_coffee_theft', room: 'lounge', requires: rec('gentleman'),
    lines: [
      { speaker: 'narrator', text: 'Mochi has a tiny paper cup of decaf (mostly milk) on the arm of the cloud sofa. The Gentleman, reading, reaches out without looking — and drinks it.' },
      { speaker: 'mochi', text: '...', mood: 'alert' },
      { speaker: 'mochi', text: 'THAT. WAS. MINE.', mood: 'alert' },
      { speaker: 'gentleman', text: 'Was it? It was very small. I assumed it was a sample. An offering, even.' },
      { speaker: 'narrator', text: 'Ten minutes later a new cup appears. The foam has been drawn into a small, perfect, extremely smug dog.' },
      { speaker: 'mochi', text: 'I forgive you. I\'m not going to drink it. I\'m going to LOOK at it.', mood: 'happy' },
    ],
    effects: [{ type: 'relationship', character: 'gentleman', deltas: { understanding: 1, compatibility: 1 }, memory: 'He drank Mochi\'s coffee, then made amends in foam.' }],
  },
  {
    id: 'lt_while_away', room: 'lounge', requires: all(rec('gentleman'), { any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] }),
    lines: [
      { speaker: 'gentleman', text: 'While you were in the forest, Mochi and I had a disagreement about time.' },
      { speaker: 'mochi', text: 'He says it\'s "half past nine". I say it\'s "second coffee". We were both right. His way is just longer.', mood: 'smug' },
      { speaker: 'gentleman', text: 'I have since learned that "third coffee" is a time of day and "fourth coffee" is a warning. The dog has a calendar more precise than ECHO\'s.' },
    ],
    effects: [{ type: 'relationship', character: 'gentleman', deltas: { attachment: 1 }, memory: 'He looked after Mochi while you were gone.' }],
  },
  {
    id: 'lt_two_coffees', room: 'lounge', requires: all(rec('gentleman'), stage('gentleman', 'trust')),
    lines: [
      { speaker: 'gentleman', text: 'Ah. You\'re back. I ordered two of these by mistake.' },
      { speaker: 'narrator', text: 'The coffee is made exactly the way you take it. You have never told him how you take it.' },
      { speaker: 'mochi', text: 'He didn\'t order anything. There\'s nowhere to order. He MADE them. He made them while watching the door.', mood: 'smug' },
      { speaker: 'gentleman', text: 'The dog is a terrible witness and I will not be taking questions.' },
    ],
    effects: [{ type: 'relationship', character: 'gentleman', deltas: { attachment: 2, trust: 1 }, memory: 'Two coffees, "by mistake".' }],
  },
  {
    id: 'lt_saved_seat', room: 'lounge', requires: all(rec('gentleman'), stage('gentleman', 'unspoken')),
    lines: [
      { speaker: 'narrator', text: 'The lounge is full tonight. Every seat is taken except one, beside the Gentleman, with his coat folded over it.' },
      { speaker: 'gentleman', text: 'It was cold. The coat was keeping it warm. For no one in particular.' },
      { speaker: 'gentleman', text: 'I was a king once, and I forgot everyone. I find I would very much like to keep remembering you.' },
    ],
    choices: [
      { label: 'Sit beside him and stay until the city lights go out.', effects: [{ type: 'romance', character: 'gentleman' }, { type: 'relationship', character: 'gentleman', deltas: { attachment: 2 }, memory: 'You sat in the seat he saved, and stayed.' }] },
      { label: 'Sit, and tell him he will never be forgotten here. Not by any of you.', effects: [{ type: 'relationship', character: 'gentleman', deltas: { trust: 2, understanding: 1 }, memory: 'You promised he would always be remembered at the Lantern.' }] },
    ],
  },
  {
    id: 'lt_elara_noodles_after', room: 'lounge', requires: { flag: 'elara_dumpling' },
    lines: [
      { speaker: 'narrator', text: 'Elara has planted a single dumpling in a flowerpot and is watering it with great seriousness.' },
      { speaker: 'elara', text: 'Everything in my forest grows if you sing to it long enough. I have sung to it for three days.' },
      { speaker: 'mochi', text: 'I\'ve been guarding it. Nobody has eaten it. Least of all me. Probably.', mood: 'hungry' },
    ],
    effects: [{ type: 'relationship', character: 'elara', deltas: { attachment: 1, compatibility: 1 }, memory: 'She tried to grow a dumpling tree.' }],
  },
  // ------------------------------------------------------------------ workshop
  {
    id: 'lt_cyber_plants', room: 'workshop', requires: rec('elara'),
    lines: [
      { speaker: 'narrator', text: 'Elara has grafted moss onto a broken neon sign. The moss is glowing pink.' },
      { speaker: 'elara', text: 'It drinks the light! Your city is full of light nobody drinks. It is the saddest thing I have ever seen.' },
      { speaker: 'elara', text: 'I am going to teach every plant here to eat billboards.' },
      { speaker: 'mochi', text: 'Start with the one that says "ECHO REMEMBERS SO YOU DON\'T HAVE TO". I hate that one.', mood: 'alert' },
    ],
    effects: [{ type: 'relationship', character: 'elara', deltas: { understanding: 1, compatibility: 1 }, memory: 'She taught moss to drink neon.' }],
  },
  {
    id: 'lt_botanist_repair', room: 'workshop', requires: all(rec('botanist'), stage('botanist', 'unspoken')),
    lines: [
      { speaker: 'narrator', text: 'Your gear is on the workbench, cleaned. A cracked strap has been re-stitched with thread the colour of new leaves.' },
      { speaker: 'botanist', text: 'Oh — that. It was fraying. I couldn\'t sleep. I fix things when I can\'t sleep.' },
      { speaker: 'botanist', text: 'For a long time I was something that only knew how to hold on. It is nice to mend something and then just... hand it back.' },
    ],
    choices: [
      { label: 'Take her hand instead of the gear.', effects: [{ type: 'romance', character: 'botanist' }, { type: 'relationship', character: 'botanist', deltas: { attachment: 2 }, memory: 'You took her hand instead of the gear.' }] },
      { label: 'Ask her to teach you how she does the stitch.', effects: [{ type: 'relationship', character: 'botanist', deltas: { understanding: 2, trust: 1 }, memory: 'She taught you her mending stitch.' }] },
    ],
  },
  // ------------------------------------------------------------------ archive
  {
    id: 'lt_two_forests', room: 'archive', requires: all(rec('elara'), rec('botanist')),
    lines: [
      { speaker: 'botanist', text: 'In Kasumi-9, the Living Forest is a server farm. Memory as growth: every new memory is a new ring in the lattice.' },
      { speaker: 'elara', text: 'In the Veil, the server farm is a forest. Every tree is someone\'s childhood. You cut them down to make room.' },
      { speaker: 'botanist', text: '...Yes. We did. I am so sorry.' },
      { speaker: 'elara', text: 'You let one grow back. That is how my people said sorry, too.' },
      { speaker: 'mochi', text: 'Two of them. Same forest. Different words. I knew it. I can smell both.', mood: 'wise' },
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
      { speaker: 'narrator', text: 'In the old projection booth, your Resonance Cards hang in the air, slowly turning, each one humming its own note.' },
      { speaker: 'botanist', text: 'This is a fragment of ECHO\'s own lattice — your cards are stored in it the way memories are stored in a tree. That is why they change in the Veil.' },
      { speaker: 'botanist', text: 'Two worlds read one memory differently. Your deck is a translation.' },
    ],
    effects: [{ type: 'relationship', character: 'botanist', deltas: { understanding: 1 }, memory: 'She explained what your cards are made of.' }],
  },
  // ------------------------------------------------------------------ observatory
  {
    id: 'lt_elara_stars', room: 'observatory', requires: all(rec('elara'), stage('elara', 'unspoken')),
    lines: [
      { speaker: 'narrator', text: 'The observatory dome is cracked. Through it, the smog has thinned enough for exactly four stars.' },
      { speaker: 'elara', text: 'In my forest there were ten thousand. Here there are four, and you have names for none of them.' },
      { speaker: 'elara', text: 'So I named them. That one is Mochi. That one is noodles. That one is the Lantern. And that one...' },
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
      { speaker: 'narrator', text: 'Mochi is alone on the training mat, staring at a practice dummy with tremendous intensity.' },
      { speaker: 'mochi', text: 'I\'m practising my ultimate. It\'s called Ultimate Cuteness. It\'s not ready. It\'s too powerful. I could hurt someone.', mood: 'alert' },
      { speaker: 'mochi', text: '...The dummy looked away. That\'s a start.', mood: 'smug' },
    ],
  },
  // ------------------------------------------------------------------ private rooms
  {
    id: 'lt_gentleman_room', room: 'rooms', requires: rec('gentleman'),
    lines: [
      { speaker: 'narrator', text: 'The Gentleman\'s room is spotless: one bed made with military corners, one bookshelf, one fire in a tin. And one small dog bed, by the fire.' },
      { speaker: 'gentleman', text: 'That is not for the dog.' },
      { speaker: 'mochi', text: '(already asleep in it)', mood: 'happy' },
    ],
    effects: [{ type: 'relationship', character: 'gentleman', deltas: { attachment: 1 } }],
  },
  {
    id: 'lt_elara_room', room: 'rooms', requires: rec('elara'),
    lines: [
      { speaker: 'narrator', text: 'Elara\'s room has no furniture at all, only a floor of moss and a window she has taken out of its frame "so the wind can visit".' },
      { speaker: 'elara', text: 'A bed is a box for sleeping. I do not sleep in boxes. Your people are very strange about boxes.' },
    ],
  },
];

export const LANTERN_PACK: ContentPack = {
  id: 'lantern',
  zones: {
    the_lantern: {
      id: 'the_lantern', world: 'kasumi', theme: 'the_lantern', mirror: 'ash', name: 'The Lantern', subtitle: 'Kasumi-9 · A secret sanctuary under Lantern Row',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'lantern_exit', label: 'Back to Lantern Row', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'lantern_row' }, repeatable: true },
        { id: 'lt_lounge', label: 'Companion Lounge', kind: 'npc', pos: [-8, 3.2], lanternRoom: 'lounge', scene: 'lantern_lounge', repeatable: true },
        { id: 'lt_mochi', label: 'Mochi\'s Play Area', kind: 'npc', pos: [-8, -3.2], lanternRoom: 'mochi', scene: 'lantern_mochi', repeatable: true },
        { id: 'lt_workshop', label: 'Workshop', kind: 'npc', pos: [-3.5, 3.2], lanternRoom: 'workshop', scene: 'lantern_workshop', opens: 'gear', repeatable: true },
        { id: 'lt_archive', label: 'Memory Archive', kind: 'evidence', pos: [-3.5, -3.2], lanternRoom: 'archive', scene: 'lantern_archive', opens: 'evidence', repeatable: true },
        { id: 'lt_engine', label: 'Resonance Engine', kind: 'discovery', pos: [0.5, 0], lanternRoom: 'engine', scene: 'lantern_engine', opens: 'deck', repeatable: true },
        { id: 'lt_training', label: 'Training Area', kind: 'npc', pos: [4.5, 3.2], lanternRoom: 'training', scene: 'lantern_training', opens: 'enemies', repeatable: true },
        { id: 'lt_observatory', label: 'Observatory', kind: 'npc', pos: [4.5, -3.2], lanternRoom: 'observatory', scene: 'lantern_observatory', opens: 'quests', repeatable: true },
        { id: 'lt_rooms', label: 'Private Rooms', kind: 'npc', pos: [9, 3.2], lanternRoom: 'rooms', scene: 'lantern_rooms', opens: 'bonds', repeatable: true },
        { id: 'lt_rooftop', label: 'Rooftop', kind: 'npc', pos: [9, -3.2], lanternRoom: 'rooftop', scene: 'lantern_rooftop', repeatable: true },
        // Who is home: the Lantern fills up as people join you.
        { id: 'lt_gentleman', label: 'The Gentleman', kind: 'npc', pos: [-6, 0.9], npc: 'gentleman', requires: rec('gentleman'), scene: 'lt_gentleman_hello', sceneAfter: { when: stage('gentleman', 'attachment'), scene: 'lt_gentleman_close' }, repeatable: true },
        { id: 'lt_elara', label: 'Elara', kind: 'npc', pos: [-1.5, -1.2], npc: 'npc:elara', requires: rec('elara'), scene: 'lt_elara_hello', sceneAfter: { when: stage('elara', 'attachment'), scene: 'lt_elara_close' }, repeatable: true },
        { id: 'lt_botanist', label: 'Dr. Ivy Sato', kind: 'npc', pos: [2.5, 1.2], npc: 'npc:botanist', requires: rec('botanist'), scene: 'lt_botanist_hello', sceneAfter: { when: stage('botanist', 'attachment'), scene: 'lt_botanist_close' }, repeatable: true },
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
        { speaker: 'mochi', text: 'Psst. Down here. Behind the noodle stand\'s bins. I followed a rat. The rat had good instincts.', mood: 'alert' },
        { speaker: 'narrator', text: 'A shuttered stairwell, and under it, an entertainment complex nobody has remembered for twenty years: arcades, a cinema, a rooftop dome. ECHO has no record of it at all.' },
        { speaker: 'mochi', text: 'ECHO forgot it. So it\'s ours now. That\'s how it works. I made that rule just now.', mood: 'smug' },
        { speaker: 'you', text: 'A place that nobody remembers. For people the city keeps forgetting.' },
      ],
      effects: [{ type: 'flag', key: 'lantern_found', value: true }],
    },
    lantern_lounge: {
      id: 'lantern_lounge',
      lines: [{ speaker: 'narrator', text: 'The cloud sofa, the dead karaoke stage, the hum of an old fridge. It sounds more like home every time someone new moves in.' }],
    },
    lantern_mochi: {
      id: 'lantern_mochi', repeatEffects: true,
      lines: [
        { speaker: 'narrator', text: 'A ball pit from the old arcade, now Mochi\'s. There is a single stolen sock at the bottom of it, displayed like a crown jewel.' },
        { speaker: 'mochi', text: 'Welcome to my office. Treat please. It\'s the entry fee. I don\'t make the rules. (I make the rules.)', mood: 'happy' },
      ],
      effects: [{ type: 'mochiTreat', amount: 1 }],
    },
    lantern_workshop: {
      id: 'lantern_workshop',
      lines: [{ speaker: 'narrator', text: 'A workbench, a soldering iron, and the Forge\'s cold spark. Your gear is laid out here.' }],
    },
    lantern_archive: {
      id: 'lantern_archive',
      lines: [{ speaker: 'narrator', text: 'Old film reels, re-labelled in your handwriting. Every clue you have found is here, and nothing here is ever lost.' }],
    },
    lantern_engine: {
      id: 'lantern_engine',
      lines: [{ speaker: 'narrator', text: 'The Resonance Engine hums in the projection booth. Your cards turn slowly in its light.' }],
    },
    lantern_training: {
      id: 'lantern_training',
      lines: [{ speaker: 'narrator', text: 'Mats, a scorched practice dummy, and a wall of everything you know about the things you have fought.' }],
    },
    lantern_observatory: {
      id: 'lantern_observatory',
      lines: [{ speaker: 'narrator', text: 'Under the cracked dome, you lay out what is still to be done.' }],
    },
    lantern_rooms: {
      id: 'lantern_rooms',
      lines: [{ speaker: 'narrator', text: 'A corridor of old dressing rooms. One by one, the doors have names on them.' }],
    },
    lantern_rooftop: {
      id: 'lantern_rooftop',
      lines: [{ speaker: 'narrator', text: 'The rooftop: rain, neon, and an old oil drum someone has turned into a fire pit. It is the quietest place in Kasumi-9.' }],
    },
    // Companion presence: what they say depends on how close you are (relationship-based variation).
    lt_gentleman_hello: { id: 'lt_gentleman_hello', lines: [{ speaker: 'gentleman', text: 'Tea, coffee, or a fire? I can offer all three. The fire is free. The coffee is also free. I am bad at commerce.' }] },
    lt_gentleman_close: { id: 'lt_gentleman_close', lines: [{ speaker: 'gentleman', text: 'There you are. I had started to worry, and I am not a worrier. I was a king. Kings simply... await reports.' }] },
    lt_elara_hello: { id: 'lt_elara_hello', lines: [{ speaker: 'elara', text: 'Your city hums! Every wall hums. Do you hear it? No? Then I will listen for both of us.' }] },
    lt_elara_close: { id: 'lt_elara_close', lines: [{ speaker: 'elara', text: 'I saved you a seed. It is the best seed. Do not ask what it grows. It is a surprise for both of us.' }] },
    lt_botanist_hello: { id: 'lt_botanist_hello', lines: [{ speaker: 'botanist', text: 'Hm? Oh, sorry — I was talking to the sapling. It likes it here. So do I, I think.' }] },
    lt_botanist_close: { id: 'lt_botanist_close', lines: [{ speaker: 'botanist', text: 'I wrote down three things I remembered today. My mother\'s laugh. Rain on glass. You, walking into my greenhouse.' }] },
    elara_dumpling: {
      id: 'elara_dumpling', cinematic: true, title: 'One Dumpling',
      lines: [
        { speaker: 'hama', text: 'Who\'s this? Antlers? In MY stand? ...Sit down, sit down. First time\'s on the house.' },
        { speaker: 'narrator', text: 'Elara stares at the dumpling. She pokes it. She smells it. She eats it, very slowly, and then she is quiet for a long time.' },
        { speaker: 'elara', text: 'It is a whole field. Wheat and rain and a pig\'s good life and someone\'s grandmother\'s hands. All of it, folded into one bite.' },
        { speaker: 'elara', text: 'Your city forgets everything, and still it remembers how to do THIS.' },
        { speaker: 'mochi', text: 'I said I\'d share ONE dumpling. That was it. That was the one. I\'m so proud of me.', mood: 'happy' },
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
