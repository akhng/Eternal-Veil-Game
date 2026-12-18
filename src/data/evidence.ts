import { PACKS } from './packs';
// Echo Archive evidence registry. Every clue that can be learned lives here.
// Evidence is never lost once recorded, and every clue below has at least one
// repeatable source so it can never become permanently missable.
export interface EvidenceDef {
  id: string;
  title: string;
  text: string;
  category: 'observation' | 'conversation' | 'behaviour' | 'environment' | 'history' | 'mochi';
  world: 'kasumi' | 'veil';
  relatesTo?: string[];   // enemy ids
  sources: string[];      // where it can be found (for the Archive "unresolved" hints)
}

export const EVIDENCE: Record<string, EvidenceDef> = {
  echo_signal: {
    id: 'echo_signal', title: 'A Signal With Your Name',
    text: 'Your neural jack pinged at 03:12 with an ECHO handshake signed by Aether Dynamics — using your late parent\'s research key.',
    category: 'observation', world: 'kasumi', sources: ['Your apartment terminal (story)'],
  },
  kr7_firmware: {
    id: 'kr7_firmware', title: 'Burnt Firmware Smell',
    text: 'KR-7 enforcers run a rushed Aether Dynamics firmware build. Their neural bus is unshielded — a Volt surge in Kasumi-9 reality will hit the core directly.',
    category: 'environment', world: 'kasumi', relatesTo: ['kr7_warden'],
    sources: ['Neural Breach before fighting KR-7', 'Discarded maintenance tablet on Lantern Row', 'Mochi\'s Lucky Sniff during the KR-7 fight'],
  },
  kr7_binding: {
    id: 'kr7_binding', title: 'ECHO Binding Schematic',
    text: 'The schematic shows a "containment lattice" at KR-7\'s core. Something living is held inside — something that flickers when seen from the Veil. Cold, not force, loosens a binding.',
    category: 'history', world: 'kasumi', relatesTo: ['kr7_warden'],
    sources: ['Discarded maintenance tablet on Lantern Row'],
  },
  kr7_flicker: {
    id: 'kr7_flicker', title: 'The Drone Has a Shadow',
    text: 'When the battlefield shifted into the Veil, KR-7\'s chassis vanished — leaving a small, frightened ash-wisp in chains of light.',
    category: 'behaviour', world: 'veil', relatesTo: ['kr7_warden'],
    sources: ['Observe KR-7 while in Veil reality (KR-7 units keep patrolling Lantern Row until freed)'],
  },
  memorial_wall: {
    id: 'memorial_wall', title: 'Your Parent\'s Note',
    text: 'Scratched under your parent\'s name on the memorial wall: "HOLLOW CROWN — ECHO subject 7. He is not cruel. He is forgetting. He burns each memory to stay real. If anyone speaks his name, he may stop."',
    category: 'history', world: 'kasumi', relatesTo: ['hollow_king'],
    sources: ['Memorial Wall on Lantern Row'],
  },
  ash_inscription: {
    id: 'ash_inscription', title: 'The Statue That Was Kept Warm',
    text: '"Here stood the King who warmed his people. When the First Light failed, he began to burn what he remembered." Frost has never settled on the statue — as if the king fears stillness.',
    category: 'environment', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Ash Statue in the Kingdom of Ash'],
  },
  king_true_name: {
    id: 'king_true_name', title: 'A Name Under the Ash',
    text: 'Mochi dug up a scorched signet ring. Engraved inside: AUREN, WARDEN OF HEARTHS. A name the Hollow King no longer remembers.',
    category: 'mochi', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Mochi\'s Discovery in the Ashen Courtyard', 'Mochi\'s Lucky Sniff during the Hollow King fight'],
  },
  king_hesitates: {
    id: 'king_hesitates', title: 'The King Hesitated',
    text: 'When Frost touched him in the Veil, the Hollow King stopped mid-motion and whispered "...I knew this cold once."',
    category: 'behaviour', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Chill the Hollow King while in Veil reality'],
  },
  wisp_guidance: {
    id: 'wisp_guidance', title: 'The Freed Wisp Remembers',
    text: 'The ash-wisp you freed from KR-7 circles the throne. "The King burns his memories to keep warm. Keep them still — keep them cold — and he cannot heal."',
    category: 'conversation', world: 'veil', relatesTo: ['hollow_king'],
    sources: ['Free the wisp inside KR-7, then find it in the Kingdom of Ash'],
  },
};

for (const p of PACKS) Object.assign(EVIDENCE, p.evidence ?? {});
