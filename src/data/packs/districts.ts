import type { ContentPack } from './types';

// =====================================================================================
// KASUMI DISTRICTS — Market Square (id synapse_exchange: market, pawnshop, big clock) and
// Downtown (id aether_spire: the ECHO company's glass building). The bus and tram link them to
// Lantern Street. Dream realms open from them.
// =====================================================================================

/** Bosses whose defeat (not resolution) opens the way forward: progress never requires
 *  understanding every enemy. */
export const BOSS_DEFEATS = [
  { flag: 'hollow_king_defeated' }, { flag: 'mother_of_roots_defeated' }, { flag: 'architect_defeated' },
  { flag: 'drowned_empress_defeated' }, { flag: 'starborn_defeated' }, { flag: 'eternal_witness_defeated' },
];

export const DISTRICTS_PACK: ContentPack = {
  id: 'districts',
  zones: {
    synapse_exchange: {
      id: 'synapse_exchange', world: 'kasumi', theme: 'synapse_exchange', mirror: 'shattered_city',
      name: 'Market Square', subtitle: 'Kasumi · Stalls, a Pawnshop and the Great Clock',
      spawn: [-11, 1], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'maglev_exchange', label: 'Bus to Lantern Street', kind: 'portal', pos: [-12.5, -3], travel: { world: 'kasumi', zone: 'lantern_row' }, repeatable: true },
        { id: 'ticker_board', label: 'The Price Board', kind: 'evidence', pos: [-6, -3.2], scene: 'ticker_board', repeatable: true },
        { id: 'pawn_booth', label: 'The Pawnshop', kind: 'npc', pos: [-2, 3.2], npc: 'npc:broker', scene: 'pawn_booth', repeatable: true },
        { id: 'broker', label: 'The Pawnbroker', kind: 'encounter', pos: [3.5, 0.5], encounter: 'broker_deal', repeatable: true },
        { id: 'maglev_spire', label: 'Tram to Downtown', kind: 'portal', pos: [12.5, -3], requires: { count: { of: BOSS_DEFEATS, atLeast: 3 } }, scene: 'spire_ride', travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
      ],
    },
    aether_spire: {
      id: 'aether_spire', world: 'kasumi', theme: 'aether_spire', mirror: 'astral_dominion',
      name: 'Downtown', subtitle: 'Kasumi · Glass Towers and the ECHO Building',
      spawn: [-11, 1], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'maglev_back', label: 'Tram to Market Square', kind: 'portal', pos: [-12.5, -3], travel: { world: 'kasumi', zone: 'synapse_exchange' }, repeatable: true },
        { id: 'lobby_terminal', label: 'Lobby Screen', kind: 'evidence', pos: [-6, 3.2], scene: 'lobby_terminal', repeatable: true },
      ],
    },
  },
  poiAdds: {
    lantern_row: [
      { id: 'maglev_row', label: 'Bus to Market Square', kind: 'portal', pos: [-12.5, -3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'maglev_first', travel: { world: 'kasumi', zone: 'synapse_exchange' }, repeatable: true },
    ],
  },
  encounters: {
    broker_deal: {
      id: 'broker_deal', enemy: 'memory_broker', tier: 'standard', startReality: 'kasumi',
      minigame: { type: 'socialGambit', reward: { evidence: 'broker_ledger', combatBuff: 'broker_rattled' }, pitch: 'Persuade: the Pawnbroker is uneasy. Talk your way into its ledger. (~20 s, optional)' },
      introScene: 'broker_intro', victoryScene: 'broker_down', resolvedScene: 'broker_freed',
      victoryFlags: ['broker_defeated'], resolvedFlags: ['broker_defeated', 'broker_freed'], repeatable: true,
    },
  },
  buffs: {
    broker_rattled: { name: 'Rattled', text: 'It starts with 2 Exposed (your next 2 hits on it deal 25% more damage).', enemyStatus: { status: 'exposed', stacks: 2 } },
  },
  enemies: {
    memory_broker: {
      id: 'memory_broker', name: 'The Pawnbroker', title: 'Buyer of Keepsakes', realm: 'Kasumi — Market Square', tier: 'standard', maxHp: 64,
      model: 'creature:memory_broker', affinities: ['volt', 'blood'],
      realities: {
        kasumi: { tags: ['cybernetic', 'tech', 'merchant'], resist: { volt: 0.75 }, description: 'A dealer in a heavy coat lined with other people\'s keepsakes. Takes x0.75 Storm damage.' },
        veil: { tags: ['spirit', 'hungry'], resist: {}, damageDealtMult: 0.8, description: 'In the Dream, a hungry shade wearing a hundred stolen memories. Deals x0.8 damage.' },
      },
      phases: [{ id: 'trade', name: 'Open Market', hpBelow: 1, pattern: ['hard_sell', 'hedge', 'margin_call', 'hard_sell'] }],
      intents: {
        hard_sell: { id: 'hard_sell', name: 'Hard Sell', tags: ['attack', 'tech'], damage: 8, telegraph: 'A hard shove: 8 damage. (Awake move)' },
        hedge: { id: 'hedge', name: 'Hedge', tags: ['defend'], block: 10, heal: 4, telegraph: 'It clutches a stolen memory: 10 Block and heals 4.' },
        margin_call: { id: 'margin_call', name: 'Final Offer', tags: ['charging', 'greed'], telegraph: 'It grasps at its keepsakes; next turn Foreclosure deals 16. (Greedy)', followUp: 'foreclosure' },
        foreclosure: { id: 'foreclosure', name: 'Foreclosure', tags: ['attack'], damage: 16, telegraph: 'Foreclosure: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'frost', mult: 1.3, visualClue: 'Its keepsakes sit in a cold, dripping strongbox.', description: 'Weakness: Frost deals x1.3 damage, Awake or in the Dream.' },
        { layer: 'behaviour', element: 'void', mult: 1, reactsToTags: ['greed'], description: 'Opening: Shadow while it is Greedy (either side) cancels Foreclosure and Stuns it (it loses its move).' },
        { layer: 'primary', element: 'radiance', reality: 'veil', mult: 1.6, requiresEvidence: ['broker_ledger'], anomalyText: 'In the light, the stolen memories shrink from it.', description: 'Hidden Weakness: none of its memories are its own. In the Dream, Light deals x1.6 and makes it Exposed.' },
      ],
      origin: {
        element: 'radiance', reality: 'veil', requiresEvidence: ['broker_ledger', 'ticker_crash'],
        actionName: 'Return the Memories', actionCost: 1, hpBelow: 0.8,
        description: 'Root: it sold its own memories to pay a debt. Now it wears others\', unable to recall being anyone.',
        resultText: 'The light finds one memory truly its own: a small kitchen, a birthday candle. It lets go.',
        enemyDamageMult: 0.4,
        enablesResolution: { actionName: 'Let It Remember', hpBelow: 0.6, text: 'The stolen memories rise like lanterns, home to their owners. Left behind: a tired person who wants to go home.' },
      },
      visualClues: ['A cold, dripping strongbox of keepsakes', 'It grasps at its keepsakes before its heaviest blow'],
      narrativeClues: ['Keepsake prices collapsed the day ECHO launched', 'Its ledger lists only what it bought, never a memory of its own'],
      discoveryConditions: ['Weakness: strike with Frost', 'Opening: Shadow while it is Greedy', 'Hidden Weakness: its ledger (Persuade, the pawnshop, or Mochi)', 'Root: the ledger + the price collapse'],
      combatObservations: [],
      mochiClue: { evidence: 'broker_ledger', text: 'Mochi steals a ledger page. "Other people\'s birthdays. None of them are its own."' },
      lootTable: 'memory_broker',
      adaptive: { threshold: 4, mult: 0.75, text: 'It hedges against your favourite move.' },
    },
  },
  evidence: {
    broker_ledger: {
      id: 'broker_ledger', title: 'The Pawnbroker\'s Ledger', category: 'conversation', world: 'kasumi', relatesTo: ['memory_broker'],
      text: 'Thousands of bought memories: birthdays, first kisses, a grandmother\'s soup. Only the first line is its own: "Everything. Debt paid."',
      sources: ['Persuade before fighting the Pawnbroker', 'Ask at the pawnshop', 'Mochi, during a fight with the Pawnbroker'],
    },
    ticker_crash: {
      id: 'ticker_crash', title: 'The Day Prices Fell', category: 'history', world: 'kasumi', relatesTo: ['memory_broker'],
      text: 'The day ECHO launched, keepsakes became worthless. Those who had sold their pasts were left with nothing.',
      sources: ['The price board, Market Square'],
    },
    echo_purpose: {
      id: 'echo_purpose', title: 'ECHO\'s Promise', category: 'history', world: 'kasumi',
      text: 'The lobby screen: "ECHO keeps every memory forever." Your parent is listed: "Last Memory Project. Access removed."',
      sources: ['The lobby screen, ECHO building, Downtown'],
    },
  },
  scenes: {
    maglev_first: {
      id: 'maglev_first', title: 'The Last Bus',
      lines: [
        { speaker: 'narrator', text: 'The bus rattles along the seafront in the rain. Kasumi\'s lights wake one by one.' },
        { speaker: 'mochi', text: 'I\'m not scared of buses. I\'m scared of how much I want to lick the window.', mood: 'smug' },
      ],
    },
    ticker_board: {
      id: 'ticker_board', title: 'The Price Board',
      lines: [
        { speaker: 'narrator', text: 'Under the great clock: SUMMERS ▲ · LETTERS ▲ · GRIEF ▼. The day ECHO launched, all hit zero.' },
        { speaker: 'mochi', text: 'Sad memories are cheap. Worst sign I\'ve ever read.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'ticker_crash' }],
    },
    pawn_booth: {
      id: 'pawn_booth', title: 'The Pawnshop',
      lines: [
        { speaker: 'narrator', text: 'An old clerk: "That pawnbroker? Sold its own memories first. Every last one."' },
        { speaker: 'narrator', text: 'A copied ledger page. Every line a purchase. The first reads: "Everything. Debt paid."' },
      ],
      effects: [{ type: 'evidence', id: 'broker_ledger' }],
    },
    broker_intro: {
      id: 'broker_intro',
      lines: [
        { speaker: 'broker', text: 'A parent at ECHO? Premium stock. I\'ll take them all. Willing or not.' },
        { speaker: 'mochi', text: 'Hands off. Half those memories are about me. Priceless.', mood: 'alert' },
      ],
    },
    broker_down: { id: 'broker_down', lines: [{ speaker: 'narrator', text: 'The Pawnbroker slumps behind its counter. By morning it will be buying again.' }] },
    broker_freed: {
      id: 'broker_freed',
      lines: [
        { speaker: 'broker', text: 'A kitchen. A candle. My birthday, I think. Why did I sell that?' },
        { speaker: 'mochi', text: 'You can make new ones. Nobody tells you that. You always can.', mood: 'wise' },
      ],
    },
    spire_ride: {
      id: 'spire_ride', cinematic: true, title: 'Downtown',
      lines: [
        { speaker: 'narrator', text: 'The tram climbs. The ECHO tower rises, white glass. Its windows reflect nothing.' },
        { speaker: 'mochi', text: 'Your parent worked here. I can smell their coffee. Two years old.', mood: 'sad' },
      ],
    },
    lobby_terminal: {
      id: 'lobby_terminal', title: 'Lobby Screen',
      lines: [
        { speaker: 'narrator', text: '"ECHO keeps every memory forever." A staff list beneath. Your parent: LAST MEMORY PROJECT. ACCESS REMOVED.' },
        { speaker: 'mochi', text: 'Nobody loses anything? Then why does everyone here look like they lost everything?', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'echo_purpose' }],
    },
  },
  speakers: {
    broker: { name: 'The Pawnbroker', color: '#ffe14a', portrait: '💱' },
  },
  items: {
    trader_visor: { id: 'trader_visor', name: 'Appraiser\'s Lens', slot: 'neuralCore', category: 'equipment', baseRarity: 'uncommon', base: { power: { volt: 1, radiance: 1 } }, description: '+1 Storm power and +1 Light power. It shows the price of everything; you stopped looking.' },
    vial_bandolier: { id: 'vial_bandolier', name: 'Empty Bandolier', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 10, startBlock: 2 }, description: '+10 max HP; start each battle with 2 Block. Its keepsakes went home; it remembers their weight.' },
  },
  lootTables: {
    memory_broker: {
      id: 'memory_broker', tier: 'standard', rolls: 2, rollChance: 0.65, guaranteedMeaningful: false,
      materials: [{ material: 'neon_scrap', min: 2, max: 4 }],
      pool: [{ kind: 'item', id: 'trader_visor', weight: 3 }, { kind: 'item', id: 'vial_bandolier', weight: 2 }, { kind: 'card', id: 'heartprice', weight: 1 }, { kind: 'card', id: 'truthlight', weight: 1 }],
      rarityWeights: [['common', 35], ['uncommon', 35], ['rare', 22], ['epic', 7], ['legendary', 1]],
      resolution: { materials: [{ material: 'memory_dust', amount: 1 }] },
    },
  },
  gambits: {
    broker_deal: {
      npc: 'broker', goal: 'Make the Pawnbroker show you its ledger.', patience: 1,
      success: 'The Pawnbroker pauses, then turns the ledger to you. "Look. Look how much I own."', failure: 'The Pawnbroker snaps the ledger shut. "We\'re done talking."',
      rounds: [
        { line: '"Selling or buying? I don\'t do browsing."', tell: 'Its fingers keep straying to the ledger.', options: [
          { text: '"Neither. I wanted to see how much you own."', approach: 'wit', good: true },
          { text: '"Hand over the ledger."', approach: 'pressure', good: false },
          { text: '"You look tired."', approach: 'empathy', good: false } ] },
        { line: '"Own? I own EVERYTHING. Birthdays. Weddings. Sunsets in Okinawa."', tell: 'It says "own" the way people say "lost".', options: [
          { text: '"Which one is yours?"', approach: 'empathy', good: true },
          { text: '"Prove it."', approach: 'pressure', good: false },
          { text: '"Must be nice."', approach: 'wit', good: false } ] },
        { line: '"...Mine? That is not how the market works."', tell: 'For the first time it looks at you instead of your price tag.', options: [
          { text: '"Show me the first page. I bet it\'s yours."', approach: 'wit', good: true },
          { text: '"Then you have nothing."', approach: 'pressure', good: false } ] },
      ],
    },
  },
};
