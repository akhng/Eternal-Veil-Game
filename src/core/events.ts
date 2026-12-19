// Minimal typed event bus used to decouple systems (combat, UI, audio, renderer).
export type GameEvent =
  | { type: 'log'; text: string; tone?: 'info' | 'good' | 'bad' | 'mochi' | 'discovery' | 'combo' }
  | { type: 'cardPlayed'; cardId: string; element: string; reality: string }
  | { type: 'combo'; comboId: string; name: string; firstTime: boolean }
  | { type: 'realitySwitched'; reality: string }
  | { type: 'weakness'; enemyId: string; layer: string; firstTime: boolean }
  | { type: 'damage'; target: 'player' | 'enemy'; amount: number; element?: string; mult?: number }
  | { type: 'evidence'; id: string; title: string }
  | { type: 'phase'; enemyId: string; phase: string; text?: string }
  | { type: 'mochi'; ability: string; text: string }
  | { type: 'combatEnd'; outcome: 'victory' | 'defeat' | 'resolved' }
  | { type: 'evolution'; from: string; to: string }
  | { type: 'adapted'; enemyId: string; element: string }
  | { type: 'companion'; id: string; ability: string; combo: boolean }
  | { type: 'living'; itemUid: string; name: string; level: number; text?: string }
  | { type: 'aspect'; id: string }
  | { type: 'ending'; id: string }
  | { type: 'saved' }
  | { type: 'stateChanged' };

type Handler = (e: GameEvent) => void;

export class EventBus {
  private handlers = new Set<Handler>();
  on(h: Handler): () => void {
    this.handlers.add(h);
    return () => this.handlers.delete(h);
  }
  emit(e: GameEvent): void {
    for (const h of this.handlers) h(e);
  }
}

/** A bus that swallows events: used by pure-logic tests. */
export const nullBus = new EventBus();
