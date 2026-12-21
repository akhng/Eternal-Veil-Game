// Mochi's abilities. Mochi has no HP, is never a valid enemy target and cannot be
// removed from the party: these are engine invariants tested in tests/mochi.test.ts.
export type MochiAbilityId =
  | 'lucky_sniff' | 'puppy_eyes' | 'cheeky_distraction' | 'magical_bark'
  | 'loyal_guardian' | 'reality_paws' | 'ultimate_cuteness';

export interface MochiAbilityDef {
  id: MochiAbilityId;
  name: string;
  cost: number;              // Mochi gauge cost (gauge fills as you play cards)
  oncePerBattle: boolean;
  passive?: boolean;
  unlockLevel: number;
  text: string;
  line: string;              // what Mochi says
}

export const MOCHI_ABILITIES: Record<MochiAbilityId, MochiAbilityDef> = {
  lucky_sniff: { id: 'lucky_sniff', name: 'Lucky Sniff', cost: 1, oncePerBattle: false, unlockLevel: 1, text: 'Reveal the enemy\'s next 2 moves. If this enemy hides a clue, Mochi finds it. Improves this battle\'s spoils.', line: '*sniff sniff* Oh. OH. That is NOT what it wants you to think.' },
  puppy_eyes: { id: 'puppy_eyes', name: 'Puppy Eyes', cost: 2, oncePerBattle: false, unlockLevel: 1, text: 'Heal 8 HP.', line: 'Look at me. Look. You are FINE. Now feel fine.' },
  cheeky_distraction: { id: 'cheeky_distraction', name: 'Cheeky Distraction', cost: 2, oncePerBattle: false, unlockLevel: 1, text: 'The enemy\'s next attack deals 50% damage. If it is charging a big move, that move is cancelled instead.', line: 'Hey! HEY! Over here! I stole your... something!' },
  magical_bark: { id: 'magical_bark', name: 'Magical Bark', cost: 3, oncePerBattle: false, unlockLevel: 2, text: 'Deal 9 damage that ignores Block, and Stun the enemy (it loses its move and takes 25% more damage this turn).', line: 'BORK. (That\'s old Dream-speak for "back off".)' },
  reality_paws: { id: 'reality_paws', name: 'Reality Paws', cost: 1, oncePerBattle: true, unlockLevel: 1, text: 'Once per battle: Dreamwalk or Return for free, then draw 1 card.', line: 'Follow the paws! Left paw, right paw, other world!' },
  loyal_guardian: { id: 'loyal_guardian', name: 'Loyal Guardian', cost: 0, oncePerBattle: true, passive: true, unlockLevel: 1, text: 'Passive, once per battle: the first time you would drop to 0 HP, you stay at 1 HP and gain 12 Block.', line: 'NOPE. Not today. Not ever. Get up, I\'ve got you.' },
  ultimate_cuteness: { id: 'ultimate_cuteness', name: 'Ultimate Cuteness', cost: 3, oncePerBattle: true, unlockLevel: 6, text: 'Once per battle: cancel the enemy\'s move and Stun it, heal 10 HP and gain 1 Energy. Unlocked later in the story.', line: '' },
};

export const MOCHI_GAUGE_MAX = 3;

/** Ambient lines Mochi says while exploring, keyed by world. */
export const MOCHI_IDLE: Record<'kasumi' | 'veil', string[]> = {
  kasumi: [
    'That noodle stand smells like destiny. Or pork. Probably pork.',
    'The seagulls keep looking at me. I look back harder.',
    'If this goes badly, I want it noted I never got that dumpling.',
    'Your parent used to walk this street. I can still smell their coffee.',
  ],
  veil: [
    'Everything here smells like a memory someone dropped.',
    'The ash is warm. Like a bed. A very sad bed.',
    'My collar is humming. It does that here. Don\'t make it weird.',
    'I don\'t like this place. But I like that you\'re in it.',
  ],
};
