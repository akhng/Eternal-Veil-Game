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
  { label: 'All Seven Gifts', when: { aspects: 7 } },
  { label: 'The world as it was before it split', when: { flag: 'original_reality_seen' } },
  { label: 'What ECHO has cost', when: { evidence: 'echo_consequences' } },
];

export const ENDINGS: EndingDef[] = [
  {
    id: 'eternal_order', title: 'Eternal Order', world: 'kept',
    choice: 'FIX ECHO — keep every memory safe, forever.',
    summary: 'ECHO is fixed and the Dream goes still. Nobody loses anything again, because nobody remembers too much.',
    requires: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] },
    lines: [
      { speaker: 'narrator', text: 'You press the button. ECHO pieces itself back together. The Dream goes quiet and very, very still.' },
      { speaker: 'narrator', text: 'In Kasumi, every phone says: ECHO REMEMBERS, SO YOU DON\'T HAVE TO. People smile, and forget, and never hurt.' },
      { speaker: 'mochi', text: 'It\'s peaceful. I don\'t like it. But I like you. I\'ll remember the noisy stuff for both of us.', mood: 'sad' },
    ],
    epilogueIntro: 'The world is safe, and quiet, and a little smaller. Your friends still remember, because you made sure of it.',
  },
  {
    id: 'age_of_ash', title: 'Age of Ash', world: 'changed',
    choice: 'BREAK ECHO — give every memory back at once.',
    summary: 'Every lost memory comes home in one night. The Dream burns down to embers. Everyone has to learn to remember again.',
    requires: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] },
    lines: [
      { speaker: 'narrator', text: 'You press the button. ECHO breaks. Every memory comes home in one night: every sad and happy thing, all at once.' },
      { speaker: 'narrator', text: 'Kasumi cries in the streets. The Dream burns to glowing ash. In the morning, slowly, people start again.' },
      { speaker: 'mochi', text: 'It\'s loud. And sad. And very alive. Hold onto me. I\'m not going anywhere. Especially not into the fire.', mood: 'wise' },
    ],
    epilogueIntro: 'It is a hard morning. But it belongs to everyone, and nobody faces it alone.',
  },
  {
    id: 'last_guardian', title: 'The Last Guardian', world: 'kept',
    choice: 'TAKE ECHO\'S PLACE — look after everyone\'s memories yourself.',
    summary: 'You become the bridge between the worlds, gently deciding what to keep and what to let go. Someone has to.',
    requires: { all: [{ any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, { aspects: 4 }] },
    lines: [
      { speaker: 'narrator', text: 'You type your own name. The Gifts you carry light up, one by one, and a door opens around you.' },
      { speaker: 'narrator', text: 'Now you live between Kasumi and the Dream, where memories are kept safe until it\'s time to let go.' },
      { speaker: 'mochi', text: 'A keeper needs a guard dog. That\'s the rule. I just made it. I\'ll take every shift.', mood: 'smug' },
    ],
    epilogueIntro: 'Your friends visit you between the worlds. More often than they admit.',
  },
  {
    id: 'unmaking', title: 'Unmaking', world: 'reborn',
    choice: 'START OVER — fold both worlds back into the first one.',
    summary: 'Kasumi and the Dream fold back into the world that came first. Everyone starts again, remembering nothing. Almost nothing.',
    requires: { all: [{ any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, { flag: 'original_reality_seen' }] },
    lines: [
      { speaker: 'narrator', text: 'You press the button. Both worlds take a deep breath and let it out. Town and dream fold into one morning.' },
      { speaker: 'narrator', text: 'You wake up in a town that is also a forest. You don\'t know your name yet. Something small and warm is on your feet.' },
      { speaker: 'mochi', text: 'Morning. You don\'t remember me. That\'s okay. I remember you. Let\'s start with the dumplings.', mood: 'happy' },
    ],
    epilogueIntro: 'Nobody remembers the old worlds. And yet, one by one, familiar strangers find their way to you.',
  },
  {
    id: 'imperfect_miracle', title: 'The Imperfect Miracle', world: 'changed', secret: true,
    choice: 'SEW THEM BACK TOGETHER — not perfect. Just whole.',
    summary: 'Seven Gifts, one dog, and everything you learned: the two worlds are sewn back together, gently and for good.',
    requires: { all: [{ any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, ...IMPERFECT_NEEDS.map((n) => n.when)] },
    needs: IMPERFECT_NEEDS,
    lines: [
      { speaker: 'narrator', text: 'No button this time. You lay down six Gifts: Warmth, Growth, Shelter, Tears, Honesty, Patience. Mochi puts a paw on the seventh.' },
      { speaker: 'mochi', text: 'Family. It holds the others together. I\'m not giving it away. Just sharing. Like a dumpling. Once.', mood: 'wise' },
      { speaker: 'narrator', text: 'The worlds grow back together like a healed bone: a bit crooked, a bit stronger. Memories come back one a day.' },
      { speaker: 'narrator', text: 'ECHO, small and no longer scared, becomes a librarian who lends memories instead of keeping them.' },
      { speaker: 'parent', text: 'Hi, kiddo. I don\'t remember everything. I remember you. And the dog. Mostly the dog, honestly.' },
      { speaker: 'mochi', text: 'Family. All of it. Both worlds. Everyone. Me most of all.', mood: 'happy' },
    ],
    epilogueIntro: 'It isn\'t perfect. It was never going to be. It is whole, and it is yours, and everyone you love is in it.',
  },
];

/** Futures per companion. `close` needs attachment or deeper; `romance` needs a romance the player chose. */
export const EPILOGUES: Record<string, { friend: string; close: string; romance?: string; reborn: string }> = {
  gentleman: {
    friend: 'The Gentleman keeps Café Ember & Thread open all night, for anyone who needs somewhere warm.',
    close: 'The Gentleman keeps the café open all night. There\'s always a second cup on the counter, "by mistake". It\'s always yours.',
    romance: 'The Gentleman keeps the café, and the seat beside him, and remembers you every single day, on purpose.',
    reborn: 'A tall stranger in a long coat opens a café on your street. He makes your coffee just right the first time.',
  },
  seraphine: {
    friend: 'Seraphine guards the Lantern\'s door. She doesn\'t kneel to anyone now. She never will again.',
    close: 'Seraphine teaches kids from both worlds to keep a promise. The best promises are to people, she says, looking at you.',
    romance: 'Seraphine made a new promise, quietly, at dawn, with only you and Mochi there. She has kept every word.',
    reborn: 'A stern woman with a broken sword stops you in the street. "Have we met?" She walks you home anyway.',
  },
  elara: {
    friend: 'Elara plants a garden on every roof in town. The billboards are mostly moss now.',
    close: 'Elara plants a garden on every roof in town, and names one tree after you, and won\'t say which.',
    romance: 'Elara tries to grow dumpling trees. None of them work. She keeps trying, with you, every spring.',
    reborn: 'A barefoot girl with seeds in her pockets offers you half a dumpling. "You looked like you needed it."',
  },
  botanist: {
    friend: 'Ivy\'s plant shop opens a free garden on the roof. Everything in it grows however it likes.',
    close: 'Ivy fixes things when she can\'t sleep. Your gear is always perfect. You never catch her doing it.',
    romance: 'Ivy\'s little sapling is a tree now. You planted it together, and let it grow however it likes.',
    reborn: 'A woman with mud on her apron asks if you know anything about plants. You find you know a lot.',
  },
  kael: {
    friend: 'Kael walks the edges of both worlds, mapping the gaps. He always comes home for dinner.',
    close: 'Kael finally explains the blindfold, at length, at dinner, to everyone. He calls you family and means it.',
    reborn: 'A wanderer with a blindfold sits beside you on a bench. "I don\'t need eyes to know a friend." He\'s right.',
  },
  engineer: {
    friend: 'Itsuki drives the train between parts of town that used to be strangers.',
    close: 'Itsuki gets a new stop built right by the Lantern. The first train carries only you, Mochi and lots of snacks.',
    romance: 'Itsuki names the newest train after you, and rides it with you on its first night.',
    reborn: 'A train driver fixes your broken bike without being asked. "Things should keep running," they say.',
  },
  heiress: {
    friend: 'Mirei spends the family fortune helping people get their memories back.',
    close: 'Mirei stops hiding her face. She laughs, loudly and often, usually at your jokes.',
    romance: 'Mirei lets you see her cry, once. Then she lets you see her happy, every day after.',
    reborn: 'A rich stranger pays for your noodles and won\'t explain. "I owed someone," she says.',
  },
  nerissa: {
    friend: 'Nerissa reads the tides of both worlds and kindly warns everyone about storms.',
    close: 'Nerissa tells your fortune every morning. It\'s always good. She admits she makes it up for you.',
    romance: 'Nerissa says she saw you in the tide before you ever met. She was right. She usually is.',
    reborn: 'A woman by the sea tells you you\'ll meet a small dog. You already have.',
  },
  influencer: {
    friend: 'Lumi streams the town slowly getting its memories back. Millions watch. For once, the comments are kind.',
    close: 'Lumi stops performing. Their channel is just the Lantern now: noodles, chatter and Mochi, unfiltered.',
    romance: 'Lumi finally turns the camera off, and just looks at you.',
    reborn: 'Someone with a ring light and a kind face asks if they can film your dog. Mochi says yes at once.',
  },
  orion: {
    friend: 'Orion relights the stars over the Starlit Stage, one by one, and names them after the forgotten.',
    close: 'Orion keeps one star dark. It\'s for the friend he\'ll never have to look for again, he says.',
    romance: 'Orion names a whole group of stars after you. It looks a bit like a dog. That wasn\'t his idea.',
    reborn: 'A young man stares at the sky beside you. "There used to be more of them," he says, and doesn\'t know why.',
  },
  timekeeper: {
    friend: 'Kenji fixes every stopped clock in Kasumi. He lets them all tick.',
    close: 'Kenji gives you a pocket watch that runs a little slow, "so you never have to hurry home".',
    romance: 'Kenji stops checking the time whenever you\'re with him. He says it\'s the best minute he knows.',
    reborn: 'An old watchmaker fixes your parent\'s watch for free. It starts at 3:12 and keeps going.',
  },
  isolde: {
    friend: 'Isolde lets the Frozen Clocktower thaw, slowly, one spring at a time.',
    close: 'Isolde brings you snow from the Clocktower every winter, so you remember what it\'s like to be kept safe.',
    romance: 'Isolde lets herself be warm. With you, it turns out, she always was.',
    reborn: 'A pale woman offers you her scarf in the first snow of the year. You both smile like you know why.',
  },
  vesper: {
    friend: 'Vesper writes the lost names into every book in town, so nobody is forgotten again.',
    close: 'Vesper writes a book about all of you. You\'re in every chapter. So is Mochi, by request.',
    romance: 'Vesper writes one line on your arm, in ink that finally stays. You never wash it off.',
    reborn: 'Someone with inky fingers asks how to spell your name. They write it down very carefully.',
  },
};

/** The truths of the story, as a guide in the journal (never naming the secret ending). */
export const STORY_QUESTS: QuestDef[] = [
  { id: 'q_truths', title: 'What Was Lost', kind: 'main', available: { flag: 'been_forgotten_realm' },
    steps: IMPERFECT_NEEDS.map((n, i) => ({ id: `truth_${i}`, text: n.label, done: n.when })) },
  { id: 'q_aspects', title: 'The Seven Gifts', kind: 'main', available: { aspects: 1 },
    steps: [
      { id: 'hearth', text: 'Warmth: help the Hollow King wake up (Kingdom of Ash)', done: { flag: 'hollow_king_remembered' } },
      { id: 'growth', text: 'Growth: help the Mother of Roots wake up (Whispering Woods)', done: { flag: 'mother_of_roots_remembered' } },
      { id: 'structure', text: 'Shelter: help the Architect wake up (Upside-Down City)', done: { flag: 'architect_remembered' } },
      { id: 'sorrow', text: 'Tears: help the Drowned Empress wake up (Drowned Palace)', done: { flag: 'drowned_empress_remembered' } },
      { id: 'truth', text: 'Honesty: help the Starborn wake up (Starlit Stage)', done: { flag: 'starborn_remembered' } },
      { id: 'time', text: 'Patience: help the Clock Watcher wake up (Frozen Clocktower)', done: { flag: 'eternal_witness_remembered' } },
      { id: 'kinship', text: 'The seventh: somewhere in the Land of Lost Things, closer than you think', done: { flag: 'mochi_origin_known' } },
    ] },
];
