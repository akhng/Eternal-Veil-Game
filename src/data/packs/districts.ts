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
      name: 'Market Square', subtitle: 'Kasumi · Stalls, a Pawnshop and a Big Clock',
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
      name: 'Downtown', subtitle: 'Kasumi · Office Towers and the ECHO Building',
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
      minigame: { type: 'socialGambit', reward: { evidence: 'broker_ledger', combatBuff: 'broker_rattled' }, pitch: 'The Pawnbroker looks nervous. Talk your way into seeing its ledger? (~20 seconds, optional)' },
      introScene: 'broker_intro', victoryScene: 'broker_down', resolvedScene: 'broker_freed',
      victoryFlags: ['broker_defeated'], resolvedFlags: ['broker_defeated', 'broker_freed'], repeatable: true,
    },
  },
  buffs: {
    broker_rattled: { name: 'Rattled', text: 'You know its secret: it starts Off guard 2.', enemyStatus: { status: 'exposed', stacks: 2 } },
  },
  enemies: {
    memory_broker: {
      id: 'memory_broker', name: 'The Pawnbroker', title: 'Buyer of Old Memories', realm: 'Kasumi — Market Square', tier: 'standard', maxHp: 64,
      model: 'creature:memory_broker', affinities: ['volt', 'blood'],
      realities: {
        kasumi: { tags: ['cybernetic', 'tech', 'merchant'], resist: { volt: 0.75 }, description: 'A pushy dealer in a heavy coat stuffed with old photos and keepsakes. Spark bothers it less (x0.75).' },
        veil: { tags: ['spirit', 'hungry'], resist: {}, damageDealtMult: 0.8, description: 'In the Dream, the coat is gone: a hungry shade wearing a hundred stolen memories.' },
      },
      phases: [{ id: 'trade', name: 'Open Market', hpBelow: 1, pattern: ['hard_sell', 'hedge', 'margin_call', 'hard_sell'] }],
      intents: {
        hard_sell: { id: 'hard_sell', name: 'Hard Sell', tags: ['attack', 'tech'], damage: 8, telegraph: 'A pushy shove: 8 damage. (Tech)' },
        hedge: { id: 'hedge', name: 'Play It Safe', tags: ['defend'], block: 10, heal: 4, telegraph: 'Hugs a stolen memory: 10 Block, heals 4.' },
        margin_call: { id: 'margin_call', name: 'Last Offer', tags: ['charging', 'greed'], telegraph: 'It grabs for its keepsakes. Next turn: Sold! (16). (Greedy)', followUp: 'foreclosure' },
        foreclosure: { id: 'foreclosure', name: 'Sold!', tags: ['attack'], damage: 16, telegraph: 'Sold! 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'frost', mult: 1.3, visualClue: 'Its keepsakes sit in a cold box. Water drips from every corner.', description: 'Kept cold: Calm does x1.3.' },
        { layer: 'behaviour', element: 'void', mult: 1, reactsToTags: ['greed'], description: 'Quiet while it grabs for its keepsakes: no Sold!, and it gets Dizzy.' },
        { layer: 'primary', element: 'radiance', reality: 'veil', mult: 1.6, requiresEvidence: ['broker_ledger'], anomalyText: 'The light makes the stolen memories shy away from it...', description: 'None of its memories are its own. In the Dream, Joy shows the truth: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'radiance', reality: 'veil', requiresEvidence: ['broker_ledger', 'ticker_crash'],
        actionName: 'Give the Memories Back', actionCost: 1, hpBelow: 0.8,
        description: 'Years ago, it sold its own memories to pay a debt. Now it wears everyone else\'s, because it can\'t remember being anyone.',
        resultText: 'The light finds one memory that\'s really its own: a small kitchen, a birthday candle. It stops grabbing.',
        enemyDamageMult: 0.4,
        enablesResolution: { actionName: 'Let It Remember', hpBelow: 0.6, text: 'The stolen memories float up like lanterns, back to their owners. What\'s left is a tired person who wants to go home.' },
      },
      visualClues: ['A cold box of keepsakes, dripping wet', 'It grabs for its keepsakes before its biggest attack'],
      narrativeClues: ['Pawnshop prices crashed the day ECHO came out', 'Its ledger lists only things it bought, never a memory of its own'],
      discoveryConditions: ['Obvious: hit it with Calm', 'Timing: Quiet when it grabs for its keepsakes', 'Secret: its ledger (Talk It Out, the pawnshop, or Mochi)', 'Real Problem: the ledger + the price crash'],
      combatObservations: [],
      mochiClue: { evidence: 'broker_ledger', text: 'Mochi snatches a ledger page from its coat. "It\'s a list of other people\'s birthdays. None are its own."' },
      lootTable: 'memory_broker',
      adaptive: { threshold: 4, mult: 0.75, text: 'It plays safe against your favourite move.' },
    },
  },
  evidence: {
    broker_ledger: {
      id: 'broker_ledger', title: 'The Pawnbroker\'s Ledger', category: 'conversation', world: 'kasumi', relatesTo: ['memory_broker'],
      text: 'Thousands of bought memories: birthdays, first kisses, a grandma\'s soup. Only the very first line is its own: "Everything. Debt paid."',
      sources: ['Talk It Out before fighting the Pawnbroker', 'Ask at the pawnshop', 'Mochi\'s Lucky Sniff during a Pawnbroker fight'],
    },
    ticker_crash: {
      id: 'ticker_crash', title: 'The Day Prices Crashed', category: 'history', world: 'kasumi', relatesTo: ['memory_broker'],
      text: 'The day ECHO came out, pawnshop prices for keepsakes fell to zero. Sellers who had sold their own pasts were left with nothing.',
      sources: ['The price board in Market Square'],
    },
    echo_purpose: {
      id: 'echo_purpose', title: 'ECHO\'s Big Promise', category: 'history', world: 'kasumi',
      text: 'The ECHO company\'s lobby screen: "ECHO keeps every memory forever, so no one loses anything again." Your parent\'s name is listed: "Last Memory Project. Access removed."',
      sources: ['The lobby screen in the ECHO building, Downtown'],
    },
  },
  scenes: {
    maglev_first: {
      id: 'maglev_first', title: 'The Bus Ride',
      lines: [
        { speaker: 'narrator', text: 'The bus rattles along the seafront in the rain. Kasumi\'s lights blink on, one by one.' },
        { speaker: 'mochi', text: 'I\'m not scared of buses. I\'m scared of how much I want to lick the window.', mood: 'smug' },
      ],
    },
    ticker_board: {
      id: 'ticker_board', title: 'The Price Board',
      lines: [
        { speaker: 'narrator', text: 'Under the big clock, the pawnshop\'s board: SUMMER PHOTOS ▲ · OLD LETTERS ▲ · SAD MEMORIES ▼. An old note says the day ECHO came out, every price hit zero.' },
        { speaker: 'mochi', text: 'Sad memories are cheap. That\'s the worst sign I\'ve ever read.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'ticker_crash' }],
    },
    pawn_booth: {
      id: 'pawn_booth', title: 'The Pawnshop',
      lines: [
        { speaker: 'narrator', text: 'An old clerk flips through a ledger. "That pawnbroker? Sold its own memories first, kid. Every last one."' },
        { speaker: 'narrator', text: 'The clerk slides you a copy of a page. Every line is something it bought. The first line reads: "Everything. Debt paid."' },
      ],
      effects: [{ type: 'evidence', id: 'broker_ledger' }],
    },
    broker_intro: {
      id: 'broker_intro',
      lines: [
        { speaker: 'broker', text: 'Lovely memories. A parent at ECHO? Premium. I\'ll take them all. No? Then I\'ll take them anyway.' },
        { speaker: 'mochi', text: 'Hands off. Half those memories are about me. Those are priceless.', mood: 'alert' },
      ],
    },
    broker_down: { id: 'broker_down', lines: [{ speaker: 'narrator', text: 'The Pawnbroker slumps behind its counter. By tomorrow it will be buying again.' }] },
    broker_freed: {
      id: 'broker_freed',
      lines: [
        { speaker: 'broker', text: 'There was a kitchen. A candle. I think... it was my birthday. Why did I sell that?' },
        { speaker: 'mochi', text: 'You can make new ones. That\'s the secret nobody tells you. You can always make new ones.', mood: 'wise' },
      ],
    },
    spire_ride: {
      id: 'spire_ride', cinematic: true, title: 'Downtown',
      lines: [
        { speaker: 'narrator', text: 'The tram climbs the hill. The ECHO building rises ahead, all white glass. Its windows reflect nothing.' },
        { speaker: 'mochi', text: 'Your parent worked here. I can smell their coffee. Two years old. It never left.', mood: 'sad' },
      ],
    },
    lobby_terminal: {
      id: 'lobby_terminal', title: 'Lobby Screen',
      lines: [
        { speaker: 'narrator', text: '"ECHO keeps every memory forever, so no one loses anything again." Below it, a staff list. Your parent: LAST MEMORY PROJECT. ACCESS REMOVED.' },
        { speaker: 'mochi', text: '"So no one loses anything." ...Then why does everyone here look like they\'ve lost everything?', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'echo_purpose' }],
    },
  },
  speakers: {
    broker: { name: 'The Pawnbroker', color: '#ffe14a', portrait: '💱' },
  },
  items: {
    trader_visor: { id: 'trader_visor', name: 'Price-Tag Glasses', slot: 'neuralCore', category: 'equipment', baseRarity: 'uncommon', base: { power: { volt: 1, radiance: 1 } }, description: 'Shows the price of everything. You switched that off.' },
    vial_bandolier: { id: 'vial_bandolier', name: 'Empty Keepsake Belt', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 10, startBlock: 2 }, description: 'Every keepsake went back to its owner. The belt remembers carrying them.' },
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
      npc: 'broker', goal: 'Get the Pawnbroker to show you its ledger.', patience: 1,
      success: 'The Pawnbroker pauses, then turns the ledger to you. "Look. Look how much I own."', failure: 'The Pawnbroker snaps the ledger shut. "We\'re done talking."',
      rounds: [
        { line: '"Selling or buying? I don\'t do browsing."', tell: 'Its fingers keep touching the ledger, checking it\'s still there.', options: [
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
