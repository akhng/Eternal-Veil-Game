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
  lucky_sniff: { id: 'lucky_sniff', name: 'Lucky Sniff', cost: 1, oncePerBattle: false, unlockLevel: 1, text: 'Reveal the next 2 enemy intents and sniff out a hidden clue. Improves loot luck.', line: '*sniff sniff* Oh. OH. That is NOT what it wants you to think.' },
  puppy_eyes: { id: 'puppy_eyes', name: 'Puppy Eyes', cost: 2, oncePerBattle: false, unlockLevel: 1, text: 'Heal 8 HP. Nobody can stay hurt around those eyes.', line: 'Look at me. Look. You are FINE. Now feel fine.' },
  cheeky_distraction: { id: 'cheeky_distraction', name: 'Cheeky Distraction', cost: 2, oncePerBattle: false, unlockLevel: 1, text: 'Halve the enemy\'s current attack. A charging enemy loses its charge.', line: 'Hey! HEY! Over here! I stole your... something!' },
  magical_bark: { id: 'magical_bark', name: 'Magical Bark', cost: 3, oncePerBattle: false, unlockLevel: 2, text: 'Deal 9 damage that ignores Block, and Stagger the enemy.', line: 'BORK. (That was ancient Veil for "back off".)' },
  reality_paws: { id: 'reality_paws', name: 'Reality Paws', cost: 1, oncePerBattle: true, unlockLevel: 1, text: 'Once per battle: switch reality for free and draw 1 card.', line: 'Follow the paws! Left paw, right paw, other universe!' },
  loyal_guardian: { id: 'loyal_guardian', name: 'Loyal Guardian', cost: 0, oncePerBattle: true, passive: true, unlockLevel: 1, text: 'Passive, once per battle: when you would fall, Mochi leaps in — survive at 1 HP with 12 Block.', line: 'NOPE. Not today. Not ever. Get up — I\'ve got you.' },
  ultimate_cuteness: { id: 'ultimate_cuteness', name: 'Ultimate Cuteness', cost: 3, oncePerBattle: true, unlockLevel: 6, text: 'Unlocked later in the story.', line: '' },
};

export const MOCHI_GAUGE_MAX = 3;

/** Ambient lines Mochi says while exploring, keyed by world. */
export const MOCHI_IDLE: Record<'kasumi' | 'veil', string[]> = {
  kasumi: [
    'That noodle stand smells like destiny. Or pork. Probably pork.',
    'The billboards keep looking at me. I look back harder.',
    'If we die here, I want it noted I never got that dumpling.',
    'Your parent used to walk this street. I can still smell their coffee.',
  ],
  veil: [
    'Everything here smells like a memory someone dropped.',
    'The ash is warm. Like a bed. Like a very sad bed.',
    'My collar is humming. It does that here. Don\'t make it weird.',
    'I don\'t like this place. But I like that you\'re in it.',
  ],
};
