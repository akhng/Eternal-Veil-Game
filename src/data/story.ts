import type { Condition, DialogueLine } from '../core/types';
import type { QuestDef } from './packs/types';

// =====================================================================================
// THE ENDINGS. Chosen at the Last Memory, after ECHO has been faced
// (defeated or helped to let go). Mochi is alive and with you in every one of them.
// Relationships shape the epilogue (see EPILOGUES) without ever requiring romance.
// =====================================================================================

export interface EndingDef {
  id: string;
  title: string;
  choice: string;                 // what you type at the Last Memory
  summary: string;
  requires: Condition;
  secret?: boolean;               // hidden until its requirements are met
  /** For a secret ending: the discoveries it needs, shown as hints once you are close. */
  needs?: { label: string; when: Condition }[];
  lines: DialogueLine[];          // must include Mochi (tests enforce it)
  epilogueIntro: string;
  /** Kept-world endings show companions continuing; the Unmaking reunites them anew. */
  world: 'kept' | 'changed' | 'reborn';
}

const IMPERFECT_NEEDS: EndingDef['needs'] = [
  { label: 'The truth about your parent', when: { flag: 'parent_truth' } },
  { label: 'What Mochi really is', when: { flag: 'mochi_origin_known' } },
  { label: 'All Seven Virtues', when: { aspects: 7 } },
  { label: 'The world as it was before it split', when: { flag: 'original_reality_seen' } },
  { label: 'What ECHO has cost', when: { evidence: 'echo_consequences' } },
];

export const ENDINGS: EndingDef[] = [
  {
    id: 'eternal_order', title: 'Eternal Order', world: 'kept',
    choice: 'MEND ECHO — keep every memory safe, forever.',
    summary: 'ECHO is mended and the Dream falls still. No one loses anything again, because no one remembers much.',
    requires: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] },
    lines: [
      { speaker: 'narrator', text: 'ECHO knits itself whole. The Dream falls silent and utterly still.' },
      { speaker: 'narrator', text: 'Every phone reads: ECHO REMEMBERS, SO YOU NEED NOT. Kasumi smiles, forgets, and never hurts.' },
      { speaker: 'mochi', text: 'It\'s peaceful. I hate it. I\'ll remember the noisy stuff for both of us.', mood: 'sad' },
    ],
    epilogueIntro: 'The world is safe, quiet, and a little smaller. Your companions still remember. You made sure of it.',
  },
  {
    id: 'age_of_ash', title: 'Age of Ash', world: 'changed',
    choice: 'BREAK ECHO — return every memory at once.',
    summary: 'Every lost memory comes home in one night. The Dream burns to embers, and the town must learn to remember again.',
    requires: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] },
    lines: [
      { speaker: 'narrator', text: 'ECHO shatters. Every memory comes home in a single night, joy and grief alike.' },
      { speaker: 'narrator', text: 'Kasumi weeps in the streets. The Dream burns to ash. By morning, people begin again.' },
      { speaker: 'mochi', text: 'Loud. Sad. Very alive. Hold on to me. I\'m not going anywhere. Especially not into fire.', mood: 'wise' },
    ],
    epilogueIntro: 'A hard morning. But it belongs to everyone, and no one faces it alone.',
  },
  {
    id: 'last_guardian', title: 'The Last Guardian', world: 'kept',
    choice: 'TAKE ECHO\'S PLACE — keep the town\'s memories yourself.',
    summary: 'You become the bridge between the worlds, deciding what is kept and what is let go. Someone has to.',
    requires: { all: [{ any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, { aspects: 4 }] },
    lines: [
      { speaker: 'narrator', text: 'You type your own name. The Virtues you carry kindle, one by one.' },
      { speaker: 'narrator', text: 'Now you dwell between Kasumi and the Dream, keeping memories until their time to go.' },
      { speaker: 'mochi', text: 'A keeper needs a guard dog. I just made that rule. Every shift is mine.', mood: 'smug' },
    ],
    epilogueIntro: 'Your companions visit you between the worlds. More often than they admit.',
  },
  {
    id: 'unmaking', title: 'Unmaking', world: 'reborn',
    choice: 'UNMAKE — fold both worlds back into the first.',
    summary: 'Kasumi and the Dream fold back into the world that came before. Everyone begins again, remembering nothing. Almost nothing.',
    requires: { all: [{ any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, { flag: 'original_reality_seen' }] },
    lines: [
      { speaker: 'narrator', text: 'Both worlds draw one long breath and fold into a single morning.' },
      { speaker: 'narrator', text: 'You wake, nameless, in a town that is also a forest. Something warm lies on your feet.' },
      { speaker: 'mochi', text: 'Morning. You don\'t remember me. That\'s fine. I remember you. Dumplings first.', mood: 'happy' },
    ],
    epilogueIntro: 'No one remembers the old worlds. Yet, one by one, familiar strangers find their way to you.',
  },
  {
    id: 'imperfect_miracle', title: 'The Imperfect Miracle', world: 'changed', secret: true,
    choice: 'MEND THE SEAM — not perfect. Whole.',
    summary: 'Seven Virtues, one dog, and everything you learned: the two worlds are mended, gently and for good.',
    requires: { all: [{ any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, ...IMPERFECT_NEEDS.map((n) => n.when)] },
    needs: IMPERFECT_NEEDS,
    lines: [
      { speaker: 'narrator', text: 'You lay down six Virtues: Warmth, Growth, Resolve, Grief, Truth, Patience. Mochi guards the seventh.' },
      { speaker: 'mochi', text: 'Kinship. It holds the rest together. I\'m sharing it, not giving it. Like a dumpling. Once.', mood: 'wise' },
      { speaker: 'narrator', text: 'The worlds knit like a healed bone: a little crooked, a little stronger.' },
      { speaker: 'narrator', text: 'ECHO, no longer afraid, becomes a librarian who lends memories instead of hoarding them.' },
      { speaker: 'parent', text: 'Hello, you. I don\'t remember everything. I remember you. And the dog. Mostly the dog.' },
      { speaker: 'mochi', text: 'Family. All of it. Both worlds. Me most of all.', mood: 'happy' },
    ],
    epilogueIntro: 'It is not perfect. It never would be. It is whole, it is yours, and everyone you love is in it.',
  },
];

/** Futures per companion. `close` needs attachment or deeper; `romance` needs a romance the player chose. */
export const EPILOGUES: Record<string, { friend: string; close: string; romance?: string; reborn: string }> = {
  gentleman: {
    friend: 'The Gentleman keeps Café Ember & Thread open all night, for anyone with nowhere warm to go.',
    close: 'The Gentleman keeps the café open all night. A second cup waits on the counter, "by mistake". Always yours.',
    romance: 'The Gentleman keeps the café, and the seat beside him, and remembers you every day, on purpose.',
    reborn: 'A tall stranger in a long coat opens a café on your street. Your coffee is right the first time.',
  },
  seraphine: {
    friend: 'Seraphine guards the Lantern\'s door. She kneels to no one now, and never will again.',
    close: 'Seraphine teaches the young of both worlds to keep an oath. The best are sworn to people, she says, looking at you.',
    romance: 'Seraphine swore a new oath at dawn, with only you and Mochi as witness. She has kept every word.',
    reborn: 'A stern woman with a broken sword stops you in the street. "Have we met?" She walks you home anyway.',
  },
  elara: {
    friend: 'Elara plants a garden on every roof in town. The billboards are mostly moss now.',
    close: 'Elara plants a garden on every roof, names one tree after you, and will not say which.',
    romance: 'Elara tries to grow a dumpling tree every spring. It never works. She keeps trying, with you.',
    reborn: 'A barefoot woman with seeds in her pockets offers you half a dumpling. "You looked like you needed it."',
  },
  botanist: {
    friend: 'Ivy opens a free garden on the plant shop\'s roof. Everything in it grows as it pleases.',
    close: 'Ivy mends things when she cannot sleep. Your gear is always perfect. You never catch her at it.',
    romance: 'Ivy\'s sapling is a tree now. You planted it together, and let it grow as it pleased.',
    reborn: 'A woman with soil on her apron asks if you know plants. You find you know a great deal.',
  },
  kael: {
    friend: 'Kael walks the edges of both worlds, mapping the gaps. He always comes home for dinner.',
    close: 'Kael finally explains the blindfold, at length, over dinner. He calls you family and means it.',
    reborn: 'A blindfolded wanderer sits beside you on a bench. "I don\'t need eyes to know a friend." He\'s right.',
  },
  engineer: {
    friend: 'Itsuki drives the train between parts of town that used to be strangers.',
    close: 'Itsuki has a stop built beside the Lantern. The first train carries only you, Mochi and the provisions.',
    romance: 'Itsuki names the newest train after you, and rides it with you on its first night.',
    reborn: 'A train driver repairs your bicycle unasked. "Things should keep running," they say.',
  },
  heiress: {
    friend: 'Mirei spends the family fortune helping people recover what they lost.',
    close: 'Mirei stops hiding her face. She laughs, loudly and often, mostly at your jokes.',
    romance: 'Mirei lets you see her weep, once. Then she lets you see her happy, every day after.',
    reborn: 'A wealthy stranger pays for your noodles and won\'t explain. "I owed someone," she says.',
  },
  nerissa: {
    friend: 'Nerissa reads the tides of both worlds and warns the town of every storm.',
    close: 'Nerissa reads your fortune each morning. It is always kind. She admits she invents it for you.',
    romance: 'Nerissa says she saw you in the tide before you ever met. She was right. She usually is.',
    reborn: 'A woman by the sea foretells you will meet a small dog. You already have.',
  },
  influencer: {
    friend: 'Lumi streams the town slowly remembering. Millions watch. For once, the comments are kind.',
    close: 'Lumi stops performing. Their channel is just the Lantern now: noodles, talk and Mochi, unfiltered.',
    romance: 'Lumi finally turns the camera off, and just looks at you.',
    reborn: 'Someone with a ring light and a kind face asks to film your dog. Mochi agrees at once.',
  },
  orion: {
    friend: 'Orion relights the stars over the Starlit Stage, one by one, naming each for someone forgotten.',
    close: 'Orion keeps one star dark, for the friend he will never have to search for again.',
    romance: 'Orion names a constellation after you. It looks rather like a dog. That was not his idea.',
    reborn: 'A young man studies the sky beside you. "There used to be more of them," he says, not knowing why.',
  },
  timekeeper: {
    friend: 'Kenji repairs every stopped clock in Kasumi, and lets them all tick.',
    close: 'Kenji gives you a pocket watch that runs slow, "so you never have to hurry home".',
    romance: 'Kenji stops checking the time whenever you are near. He says it is the best minute he knows.',
    reborn: 'An old watchmaker mends your parent\'s watch for nothing. It starts at 3:12 and keeps going.',
  },
  isolde: {
    friend: 'Isolde lets the Frozen Clocktower thaw, slowly, one spring at a time.',
    close: 'Isolde brings you snow from the Clocktower each winter, so you remember being kept safe.',
    romance: 'Isolde lets herself be warm. With you, it turns out, she always was.',
    reborn: 'A pale woman offers you her scarf in the first snow of the year. You both smile as if you know why.',
  },
  vesper: {
    friend: 'Vesper writes the lost names into every book in town, so no one is forgotten again.',
    close: 'Vesper writes a book about all of you. You are in every chapter. So is Mochi, by request.',
    romance: 'Vesper writes one line on your arm, in ink that finally stays. You never wash it off.',
    reborn: 'Someone with inky fingers asks how to spell your name, and writes it down very carefully.',
  },
};

/** The truths of the story, as a guide in the journal (never naming the secret ending). */
export const STORY_QUESTS: QuestDef[] = [
  { id: 'q_truths', title: 'What Was Lost', kind: 'main', available: { flag: 'been_forgotten_realm' },
    steps: IMPERFECT_NEEDS.map((n, i) => ({ id: `truth_${i}`, text: n.label, done: n.when })) },
  { id: 'q_aspects', title: 'The Seven Virtues', kind: 'main', available: { aspects: 1 },
    steps: [
      { id: 'hearth', text: 'Warmth: Release the Hollow King (Kingdom of Ash)', done: { flag: 'hollow_king_remembered' } },
      { id: 'growth', text: 'Growth: Release the Mother of Roots (Whispering Wood)', done: { flag: 'mother_of_roots_remembered' } },
      { id: 'structure', text: 'Resolve: Release the Architect (Folded City)', done: { flag: 'architect_remembered' } },
      { id: 'sorrow', text: 'Grief: Release the Drowned Empress (Drowned Palace)', done: { flag: 'drowned_empress_remembered' } },
      { id: 'truth', text: 'Truth: Release the Starborn (Starlit Stage)', done: { flag: 'starborn_remembered' } },
      { id: 'time', text: 'Patience: Release the Eternal Witness (Frozen Clocktower)', done: { flag: 'eternal_witness_remembered' } },
      { id: 'kinship', text: 'Kinship: somewhere in the Hollow of Lost Things, closer than you think', done: { flag: 'mochi_origin_known' } },
    ] },
];
