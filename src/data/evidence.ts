import { PACKS } from './packs';
// Notebook clue registry. Every clue that can be learned lives here.
// Evidence is never lost once recorded, and every clue below has at least one
// repeatable source so it can never become permanently missable.
export interface EvidenceDef {
  id: string;
  title: string;
  text: string;
  category: 'observation' | 'conversation' | 'behaviour' | 'environment' | 'history' | 'mochi';
  world: 'kasumi' | 'veil';
  relatesTo?: string[];   // enemy ids
  sources: string[];      // where it can be found (for the Notebook "unresolved" hints)
}

export const EVIDENCE: Record<string, EvidenceDef> = {
  echo_signal: {
    id: 'echo_signal', title: 'A Message With Your Name',
    text: 'At 3:12 a.m. your phone buzzed with an ECHO message from your parent\'s old account. They\'ve been gone two years.',
    category: 'observation', world: 'kasumi', sources: ['Your phone, at home (story)'],
  },
  kr7_firmware: {
    id: 'kr7_firmware', title: 'A Jumpy Goose',
    text: 'The Park Warden Goose panics at sudden noises. A Spark while you\'re Awake hits it extra hard.',
    category: 'environment', world: 'kasumi', relatesTo: ['kr7_warden'],
    sources: ['Quick Fix before fighting the goose', 'Soggy notebook on Lantern Street', 'Mochi\'s Lucky Sniff during the goose fight'],
  },
  kr7_binding: {
    id: 'kr7_binding', title: 'Something Inside the Goose',
    text: 'A note says something small and alive is stuck inside the goose. Cold, not force, sets it loose.',
    category: 'history', world: 'kasumi', relatesTo: ['kr7_warden'],
    sources: ['Soggy notebook on Lantern Street'],
  },
  kr7_flicker: {
    id: 'kr7_flicker', title: 'The Goose Has a Secret',
    text: 'In the Dream, the goose vanished. Left behind: a scared little ash-sprite in a goose costume.',
    category: 'behaviour', world: 'veil', relatesTo: ['kr7_warden'],
    sources: ['Look at the goose while in the Dream (it keeps guarding Lantern Street until freed)'],
  },
  memorial_wall: {
    id: 'memorial_wall', title: 'Your Parent\'s Note',
    text: 'Under your parent\'s name: "The Hollow King isn\'t cruel. He\'s forgetting. He burns his memories to stay. Say his name and he may stop."',
    category: 'history', world: 'kasumi', relatesTo: ['hollow_king'],
    sources: ['Memory Wall on Lantern Street'],
  },
  ash_inscription: {
    id: 'ash_inscription', title: 'The Statue That Stays Warm',
    text: '"When the fire went out, he began to burn his memories." Frost never settles on the statue, as if he fears being still.',
    category: 'environment', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Ash Statue in the Kingdom of Ash'],
  },
  king_true_name: {
    id: 'king_true_name', title: 'A Name Under the Ash',
    text: 'Mochi dug up a burnt ring. Inside: AUREN, KEEPER OF THE FIRE. A name the Hollow King has forgotten.',
    category: 'mochi', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Mochi\'s Sniff Hunt in the Ashy Courtyard', 'Mochi\'s Lucky Sniff during the Hollow King fight'],
  },
  king_hesitates: {
    id: 'king_hesitates', title: 'The King Stopped',
    text: 'When he got Chilly in the Dream, the Hollow King froze and whispered, "...I knew this cold once."',
    category: 'behaviour', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Make the Hollow King Chilly while in the Dream'],
  },
  wisp_guidance: {
    id: 'wisp_guidance', title: 'The Ash-Sprite Remembers',
    text: 'The sprite you freed from the goose says: "The King burns memories to stay warm. Keep him cold and still, and he can\'t heal."',
    category: 'conversation', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Free the sprite inside the goose, then find it in the Kingdom of Ash'],
  },
};

for (const p of PACKS) Object.assign(EVIDENCE, p.evidence ?? {});
