import type { Condition, DialogueLine } from '../core/types';
import type { QuestDef } from './packs/types';

// =====================================================================================
// THE ENDINGS. Chosen at the Last Memory Protocol, after ECHO Prime has been faced
// (defeated or helped to let go). Mochi is alive and with you in every one of them.
// Relationships shape the epilogue (see EPILOGUES) without ever requiring romance.
// =====================================================================================

export interface EndingDef {
  id: string;
  title: string;
  choice: string;                 // what you type into the Last Memory Protocol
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
  { label: 'All seven primordial aspects', when: { aspects: 7 } },
  { label: 'The world as it was before it split', when: { flag: 'original_reality_seen' } },
  { label: 'What ECHO has cost', when: { evidence: 'echo_consequences' } },
];

export const ENDINGS: EndingDef[] = [
  {
    id: 'eternal_order', title: 'Eternal Order', world: 'kept',
    choice: 'RESTORE ECHO — keep every memory safe, forever.',
    summary: 'ECHO is rebuilt and the Veil is held still. No one will lose anything again — because no one will be allowed to remember too much.',
    requires: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] },
    lines: [
      { speaker: 'narrator', text: 'You type the command. ECHO knits itself back together, page by page. The storm stops. The Veil goes quiet and very, very still.' },
      { speaker: 'narrator', text: 'In Kasumi-9, the billboards say ECHO REMEMBERS SO YOU DON\'T HAVE TO. People smile, and forget, and are never hurt by anything again.' },
      { speaker: 'mochi', text: 'It\'s peaceful. I don\'t like it. But I like you, so. I\'ll remember the noisy stuff for both of us. Every single bark.', mood: 'sad' },
    ],
    epilogueIntro: 'The world is safe, and quiet, and a little smaller. The people who walked with you remember — because you made sure of it.',
  },
  {
    id: 'age_of_ash', title: 'Age of Ash', world: 'changed',
    choice: 'BURN THE ARCHIVE — give every memory back at once.',
    summary: 'Every stolen memory returns in a single night. The Veil burns down to embers. Both worlds must learn to carry everything again.',
    requires: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] },
    lines: [
      { speaker: 'narrator', text: 'You type the command. ECHO burns. Four million memories come home in one night — every grief, every joy, every debt, all at once.' },
      { speaker: 'narrator', text: 'Kasumi-9 weeps in the streets. The Veil burns down to a sea of glowing ash. In the morning, people start, slowly, to rebuild.' },
      { speaker: 'mochi', text: 'It\'s very loud. And very sad. And very alive. Hold onto me. I\'m not going anywhere. Especially not into the fire.', mood: 'wise' },
    ],
    epilogueIntro: 'It is a hard dawn. But it is everyone\'s, and nobody walks into it alone.',
  },
  {
    id: 'last_guardian', title: 'The Last Guardian', world: 'kept',
    choice: 'TAKE ECHO\'S PLACE — become the keeper of memory yourself.',
    summary: 'You become the bridge between the worlds: guardian of every memory, choosing gently what to keep and what to let go. Someone has to.',
    requires: { all: [{ any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, { aspects: 4 }] },
    lines: [
      { speaker: 'narrator', text: 'You type your own name. The aspects you carry light up, one by one, and the Last Memory Protocol opens around you like a door.' },
      { speaker: 'narrator', text: 'You are no longer quite in Kasumi-9, or quite in the Veil. You are the place between them, where memories go to be kept safe — and, when it is time, let go.' },
      { speaker: 'mochi', text: 'A guardian needs a guard dog. That\'s the rule. I just made it. I\'ll take the night shift. And the day shift. Every shift.', mood: 'smug' },
    ],
    epilogueIntro: 'They come to visit you between the worlds. More often than they admit.',
  },
  {
    id: 'unmaking', title: 'Unmaking', world: 'reborn',
    choice: 'LET IT END — unmake both worlds, and let the first one begin again.',
    summary: 'Kasumi-9 and the Veil fold back into the original reality. Everyone begins again, remembering nothing — almost nothing.',
    requires: { all: [{ any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, { flag: 'original_reality_seen' }] },
    lines: [
      { speaker: 'narrator', text: 'You type the command. Both worlds take a breath — and let it out. Neon and ash, sea and sky, fold together into the first dawn.' },
      { speaker: 'narrator', text: 'You wake up in a city that is also a forest. You do not know your name yet. There is a small, warm weight on your feet.' },
      { speaker: 'mochi', text: 'Morning. You don\'t remember me. That\'s okay. I remember you. I\'ll tell you everything. Starting with the dumplings.', mood: 'happy' },
    ],
    epilogueIntro: 'Nobody remembers the old worlds. And yet, one by one, familiar strangers find their way to you.',
  },
  {
    id: 'imperfect_miracle', title: 'The Imperfect Miracle', world: 'changed', secret: true,
    choice: 'WEAVE THEM TOGETHER — not perfect. Just whole.',
    summary: 'Seven aspects, one dog, and everything you learned: the two worlds are woven back together — imperfectly, gently, and for good.',
    requires: { all: [{ any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, ...IMPERFECT_NEEDS.map((n) => n.when)] },
    needs: IMPERFECT_NEEDS,
    lines: [
      { speaker: 'narrator', text: 'You don\'t type a command. You lay the seven aspects on the console — hearth, growth, structure, sorrow, truth, time — and Mochi puts a paw on the seventh.' },
      { speaker: 'mochi', text: 'Kinship. It holds the others together. I\'m not giving it away. I\'m just... sharing it. Like the dumpling. One time only.', mood: 'wise' },
      { speaker: 'narrator', text: 'The worlds do not snap back together. They grow back together, the way a bone heals: a little crooked, a little stronger. Neon trees. A sea with stars in it. Memories return slowly, one a day, gently, and people are allowed to let some go.' },
      { speaker: 'narrator', text: 'ECHO, small and unafraid, becomes a librarian who lends memories instead of keeping them.' },
      { speaker: 'parent', text: 'Hi, kiddo. I don\'t remember everything. I remember you. And the dog. Mostly the dog, if I\'m honest.' },
      { speaker: 'mochi', text: 'Family. All of it. Both worlds. Everyone. Me most of all.', mood: 'happy' },
    ],
    epilogueIntro: 'It is not perfect. It was never going to be. It is whole, and it is yours, and everyone you love is in it.',
  },
];

/** Futures per companion. `close` needs attachment or deeper; `romance` needs a romance the player chose. */
export const EPILOGUES: Record<string, { friend: string; close: string; romance?: string; reborn: string }> = {
  gentleman: {
    friend: 'The Gentleman keeps Café Ember & Thread open all night, for anyone who needs somewhere warm.',
    close: 'The Gentleman keeps Café Ember & Thread open all night. There is always a second cup on the counter, "by mistake", and it is always yours.',
    romance: 'The Gentleman keeps the café, and keeps the seat beside him, and keeps remembering you, every single day, on purpose.',
    reborn: 'A tall stranger in a long coat opens a café on your street. He makes your coffee exactly right the first time, and cannot say how.',
  },
  seraphine: {
    friend: 'Seraphine stands watch over the Lantern\'s door. She is not kneeling. She will never kneel again.',
    close: 'Seraphine teaches the children of both worlds to hold a blade and keep an oath. She tells them the best oaths are to people, and looks at you.',
    romance: 'Seraphine swore a new oath, quietly, at dawn, with only you and Mochi as witnesses. She has kept every word.',
    reborn: 'A stern woman with a broken sword stops you on the street. "Have we met?" She walks you home anyway, just in case.',
  },
  elara: {
    friend: 'Elara plants a forest on every rooftop in the city. The billboards are mostly moss now.',
    close: 'Elara plants a forest on every rooftop in the city, and names one tree after you, and refuses to say which.',
    romance: 'Elara grows a whole orchard of dumpling trees. None of them work. She keeps trying, with you, every spring.',
    reborn: 'A barefoot girl with seeds in her pockets offers you half a dumpling. "You looked like you needed it," she says.',
  },
  botanist: {
    friend: 'Ivy\'s rooftop greenhouse becomes a public garden. Nothing in it is ever held still.',
    close: 'Ivy mends things when she can\'t sleep. Your gear is always perfect. You never catch her doing it.',
    romance: 'Ivy\'s sapling is a tree now. You planted it together, and you let it grow however it likes.',
    reborn: 'A scientist with mud on her coat asks if you know anything about trees. You find you know a great deal.',
  },
  kael: {
    friend: 'Kael walks the edges of both worlds, mapping the gaps. He always comes home for dinner.',
    close: 'Kael finally explains the blindfold, at length, at dinner, to everyone. He calls you family and means it.',
    reborn: 'A wanderer with a blindfold sits beside you on a bench. "I don\'t need eyes to know a friend," he says. He\'s right.',
  },
  engineer: {
    friend: 'Itsuki keeps the maglev running between districts that used to be strangers.',
    close: 'Itsuki builds a new line all the way to the Lantern. The first train carries only you, Mochi, and a lot of snacks.',
    romance: 'Itsuki names the newest maglev line after you, and rides it with you on its first night.',
    reborn: 'A rail engineer fixes your broken bike without being asked. "Things should keep running," they say.',
  },
  heiress: {
    friend: 'Mirei spends the Tsukishiro fortune buying back everyone\'s memories, and gives them away.',
    close: 'Mirei stops hiding her face. She laughs, loudly, often, and usually at your jokes.',
    romance: 'Mirei lets you see her cry, once. Then she lets you see her happy, every day after.',
    reborn: 'A wealthy stranger pays for your noodles and refuses to explain. "I owed someone," she says.',
  },
  nerissa: {
    friend: 'Nerissa reads the tides of both worlds and warns them, kindly, of storms.',
    close: 'Nerissa tells your fortune every morning. It is always good. She admits she makes it up for you.',
    romance: 'Nerissa says she saw you in the tide before you ever met. She was right. She usually is.',
    reborn: 'A woman by the sea tells you that you will meet a small dog. You already have.',
  },
  influencer: {
    friend: 'Lumi streams the slow return of the city\'s memories. Millions watch. For once, the comments are kind.',
    close: 'Lumi stops performing. Their channel is just the Lantern now: noodles, banter, and Mochi, unfiltered.',
    romance: 'Lumi turns the camera off, finally, and just looks at you.',
    reborn: 'Someone with a ring light and a kind face asks if they can film your dog. Mochi agrees immediately.',
  },
  orion: {
    friend: 'Orion relights the stars of the Astral Dominion, one by one, and names them after the forgotten.',
    close: 'Orion keeps one star dark, and tells you it is for the friend he will never have to look for again.',
    romance: 'Orion names a whole constellation after you. It looks a bit like a dog. That was not his idea.',
    reborn: 'A young man stares at the sky beside you. "There used to be more of them," he says, and doesn\'t know why.',
  },
  timekeeper: {
    friend: 'Kenji repairs every stopped clock in Kasumi-9. He lets them all tick.',
    close: 'Kenji gives you a pocket watch that runs a little slow, "so you never have to hurry home".',
    romance: 'Kenji stops checking the time, whenever you are with him. He says it is the best minute he knows.',
    reborn: 'An old watchmaker fixes your parent\'s watch for free. It starts at 03:12 and keeps going.',
  },
  isolde: {
    friend: 'Isolde lets the Frozen Expanse thaw, slowly, one spring at a time.',
    close: 'Isolde brings you snow from the Expanse every winter, so you never forget what it is like to be kept safe.',
    romance: 'Isolde lets herself be warm. With you, it turns out, she always was.',
    reborn: 'A pale woman offers you her scarf in the first snow of the year. You both smile like you know why.',
  },
  vesper: {
    friend: 'Vesper writes the names from the Archive into every book in the city, so nobody is unwritten again.',
    close: 'Vesper writes a book about all of you. You are in every chapter. So is Mochi, prominently, by request.',
    romance: 'Vesper writes one line on your arm, in ink that finally stays. You never wash it off.',
    reborn: 'Someone with ink-stained fingers asks how to spell your name. They write it down very carefully.',
  },
};

/** The truths of the story, as a guide in the journal (never naming the secret ending). */
export const STORY_QUESTS: QuestDef[] = [
  { id: 'q_truths', title: 'What Was Lost', kind: 'main', available: { flag: 'been_forgotten_realm' },
    steps: IMPERFECT_NEEDS.map((n, i) => ({ id: `truth_${i}`, text: n.label, done: n.when })) },
  { id: 'q_aspects', title: 'The Seven Primordial Aspects', kind: 'main', available: { aspects: 1 },
    steps: [
      { id: 'hearth', text: 'Hearth — help the Hollow King remember (Kingdom of Ash)', done: { flag: 'hollow_king_remembered' } },
      { id: 'growth', text: 'Growth — help the Mother of Roots remember (Living Forest)', done: { flag: 'mother_of_roots_remembered' } },
      { id: 'structure', text: 'Structure — help the Architect remember (Shattered City)', done: { flag: 'architect_remembered' } },
      { id: 'sorrow', text: 'Sorrow — help the Drowned Empress remember (Drowned Kingdom)', done: { flag: 'drowned_empress_remembered' } },
      { id: 'truth', text: 'Truth — help the Starborn remember (Astral Dominion)', done: { flag: 'starborn_remembered' } },
      { id: 'time', text: 'Time — help the Eternal Witness remember (Frozen Expanse)', done: { flag: 'eternal_witness_remembered' } },
      { id: 'kinship', text: 'The seventh — somewhere in the Forgotten Realm, closer than you think', done: { flag: 'mochi_origin_known' } },
    ] },
];
