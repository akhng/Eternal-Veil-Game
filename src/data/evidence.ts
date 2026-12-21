import { PACKS } from './packs';
// Journal clue registry. Every clue that can be learned lives here.
// Evidence is never lost once recorded, and every clue below has at least one
// repeatable source so it can never become permanently missable.
export interface EvidenceDef {
  id: string;
  title: string;
  text: string;
  category: 'observation' | 'conversation' | 'behaviour' | 'environment' | 'history' | 'mochi';
  world: 'kasumi' | 'veil';
  relatesTo?: string[];   // enemy ids
  sources: string[];      // where it can be found (for the Journal "unresolved" hints)
}

export const EVIDENCE: Record<string, EvidenceDef> = {
  echo_signal: {
    id: 'echo_signal', title: 'A Message From the Gone',
    text: 'At 3:12 a.m., an ECHO message from your parent\'s account. They vanished two years ago.',
    category: 'observation', world: 'kasumi', sources: ['Your phone, at home (story)'],
  },
  kr7_firmware: {
    id: 'kr7_firmware', title: 'It Fears Thunder',
    text: 'The Iron Warden seizes at sudden shocks. Storm while Awake deals x1.6 damage and makes it Exposed.',
    category: 'environment', world: 'kasumi', relatesTo: ['kr7_warden'],
    sources: ['Unlock before fighting the Iron Warden', 'Sodden ledger on Lantern Street', 'Mochi\'s Lucky Sniff during the Iron Warden fight'],
  },
  kr7_binding: {
    id: 'kr7_binding', title: 'Chained Within',
    text: 'A ledger note: something alive is chained inside the statue. Cold, not force, loosens the chains.',
    category: 'history', world: 'kasumi', relatesTo: ['kr7_warden'],
    sources: ['Sodden ledger on Lantern Street'],
  },
  kr7_flicker: {
    id: 'kr7_flicker', title: 'A Cage of Iron',
    text: 'Seen from the Dream, the Warden is a cage. An ash-sprite is chained inside.',
    category: 'behaviour', world: 'veil', relatesTo: ['kr7_warden'],
    sources: ['Dreamwalk while fighting the Iron Warden (it guards Lantern Street until freed)'],
  },
  memorial_wall: {
    id: 'memorial_wall', title: 'Your Parent\'s Note',
    text: 'Under your parent\'s name: "The Hollow King burns his memories to endure. Speak his name and he may stop."',
    category: 'history', world: 'kasumi', relatesTo: ['hollow_king'],
    sources: ['Memory Wall on Lantern Street'],
  },
  ash_inscription: {
    id: 'ash_inscription', title: 'The Statue That Stays Warm',
    text: '"When the fire died, he burned his memories." Frost never settles on the statue: he fears stillness.',
    category: 'environment', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Ash Statue in the Kingdom of Ash'],
  },
  king_true_name: {
    id: 'king_true_name', title: 'A Name Under the Ash',
    text: 'A burnt ring Mochi dug up, engraved AUREN, KEEPER OF THE FIRE. The name the King forgot.',
    category: 'mochi', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Mochi\'s Hunt in the Ash Courtyard', 'Mochi\'s Lucky Sniff during the Hollow King fight'],
  },
  king_hesitates: {
    id: 'king_hesitates', title: 'The King Falters',
    text: 'Chilled in the Dream, the Hollow King froze and whispered: "...I knew this cold once."',
    category: 'behaviour', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Chill the Hollow King while in the Dream'],
  },
  wisp_guidance: {
    id: 'wisp_guidance', title: 'The Ash-Sprite Remembers',
    text: 'The freed sprite\'s counsel: "The King burns memories for warmth. Keep him cold, and he cannot heal."',
    category: 'conversation', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Free the sprite inside the Iron Warden, then find it in the Kingdom of Ash'],
  },
};

for (const p of PACKS) Object.assign(EVIDENCE, p.evidence ?? {});
