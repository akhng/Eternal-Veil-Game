import type { GameState } from '../core/state';
import type { DialogueLine } from '../core/types';
import { ENDINGS, EPILOGUES, type EndingDef } from '../data/story';
import { CHARACTERS } from '../data/characters';
import { check } from './conditions';
import { relationship, STAGES } from './relationships';

export interface EndingOption {
  id: string;
  title: string;
  choice: string;
  summary: string;
  available: boolean;
  /** A secret ending is listed only once it is available or nearly so; then it shows what is missing. */
  missing?: string[];
}

/** The endings on offer at the Last Memory Protocol. */
export function endingOptions(game: GameState): EndingOption[] {
  const out: EndingOption[] = [];
  for (const e of ENDINGS) {
    const available = check(game, e.requires);
    if (e.secret && !available) {
      const missing = (e.needs ?? []).filter((n) => !check(game, n.when)).map((n) => n.label);
      // Only hint at the secret once most of the way there (3 of 5 discoveries).
      if ((e.needs?.length ?? 0) - missing.length < 3) continue;
      out.push({ id: e.id, title: '???', choice: 'Something is almost within reach...', summary: 'Not yet. Something is still missing.', available: false, missing });
      continue;
    }
    out.push({ id: e.id, title: e.title, choice: e.choice, summary: e.summary, available });
  }
  return out;
}

/** Relationship-aware epilogue: every recruited companion gets a future; Mochi is always last, and always there. */
export function epilogueLines(game: GameState, ending: EndingDef): DialogueLine[] {
  const lines: DialogueLine[] = [{ speaker: 'narrator', text: ending.epilogueIntro }];
  for (const id of Object.keys(CHARACTERS)) {
    if (id === 'mochi' || !game.companions.recruited.includes(id)) continue;
    const ep = EPILOGUES[id];
    if (!ep) continue;
    const r = relationship(game, id);
    let text = ep.friend;
    if (ending.world === 'reborn') text = ep.reborn;
    else if (r.romance && ep.romance && CHARACTERS[id].romanceOpen) text = ep.romance;
    else if (STAGES.indexOf(r.stage) >= STAGES.indexOf('attachment')) text = ep.close;
    lines.push({ speaker: 'narrator', text });
  }
  lines.push({ speaker: 'mochi', text: MOCHI_LAST[ending.world], mood: 'happy' });
  return lines;
}

const MOCHI_LAST: Record<EndingDef['world'], string> = {
  kept: 'And me? I\'m right here. Where else would I be? (Treat, please.)',
  changed: 'And me? Right here. Same as always. The world changed. I didn\'t. (Treat, please.)',
  reborn: 'And me? I found you first. I always do. (Treat, please.)',
};
