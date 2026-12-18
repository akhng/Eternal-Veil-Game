import type { ContentPack } from './types';

// =====================================================================================
// KASUMI-9 DISTRICTS — the Synapse Exchange (memory trading floor) and the Aether
// Dynamics Spire. The maglev links them to Lantern Row. Veil realms open from them.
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
      name: 'The Synapse Exchange', subtitle: 'Kasumi-9 · Memory Trading Floor',
      spawn: [-11, 1], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'maglev_exchange', label: 'Maglev: Lantern Row', kind: 'portal', pos: [-12.5, -3], travel: { world: 'kasumi', zone: 'lantern_row' }, repeatable: true },
        { id: 'ticker_board', label: 'The Ticker Board', kind: 'evidence', pos: [-6, -3.2], scene: 'ticker_board', repeatable: true },
        { id: 'pawn_booth', label: 'Memory Pawn Booth', kind: 'npc', pos: [-2, 3.2], npc: 'npc:broker', scene: 'pawn_booth', repeatable: true },
        { id: 'broker', label: 'Memory Broker', kind: 'encounter', pos: [3.5, 0.5], encounter: 'broker_deal', repeatable: true },
        { id: 'maglev_spire', label: 'Maglev: Aether Spire', kind: 'portal', pos: [12.5, -3], requires: { count: { of: BOSS_DEFEATS, atLeast: 3 } }, scene: 'spire_ride', travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
      ],
    },
    aether_spire: {
      id: 'aether_spire', world: 'kasumi', theme: 'aether_spire', mirror: 'astral_dominion',
      name: 'Aether Dynamics Spire', subtitle: 'Kasumi-9 · Corporate Arcology',
      spawn: [-11, 1], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'maglev_back', label: 'Maglev: Synapse Exchange', kind: 'portal', pos: [-12.5, -3], travel: { world: 'kasumi', zone: 'synapse_exchange' }, repeatable: true },
        { id: 'lobby_terminal', label: 'Lobby Terminal', kind: 'evidence', pos: [-6, 3.2], scene: 'lobby_terminal', repeatable: true },
      ],
    },
  },
  poiAdds: {
    lantern_row: [
      { id: 'maglev_row', label: 'Maglev: Synapse Exchange', kind: 'portal', pos: [-12.5, -3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'maglev_first', travel: { world: 'kasumi', zone: 'synapse_exchange' }, repeatable: true },
    ],
  },
  encounters: {
    broker_deal: {
      id: 'broker_deal', enemy: 'memory_broker', tier: 'standard', startReality: 'kasumi',
      minigame: { type: 'socialGambit', reward: { evidence: 'broker_ledger', combatBuff: 'broker_rattled' }, pitch: 'The broker is nervous. Talk your way into their ledger before it comes to blows? (~20 seconds, optional)' },
      introScene: 'broker_intro', victoryScene: 'broker_down', resolvedScene: 'broker_freed',
      victoryFlags: ['broker_defeated'], resolvedFlags: ['broker_defeated', 'broker_freed'], repeatable: true,
    },
  },
  buffs: {
    broker_rattled: { name: 'Rattled', text: 'You know what they are hiding: the Broker starts Exposed (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
  },
  enemies: {
    memory_broker: {
      id: 'memory_broker', name: 'Memory Broker', title: 'Licensed Mnemonic Dealer, Aether Dynamics', realm: 'Kasumi-9 — Synapse Exchange', tier: 'standard', maxHp: 64,
      model: 'creature:memory_broker', affinities: ['volt', 'blood'],
      realities: {
        kasumi: { tags: ['cybernetic', 'tech', 'merchant'], resist: { volt: 0.75 }, description: 'A heavy trading exo-frame, its chest full of glowing memory vials. Its shielding shrugs off some Volt.' },
        veil: { tags: ['spirit', 'hungry'], resist: {}, damageDealtMult: 0.8, description: 'In the Veil the exo-frame is gone: a starving shade wearing a hundred stolen memories like coats.' },
      },
      phases: [{ id: 'trade', name: 'Open Market', hpBelow: 1, pattern: ['hard_sell', 'hedge', 'margin_call', 'hard_sell'] }],
      intents: {
        hard_sell: { id: 'hard_sell', name: 'Hard Sell', tags: ['attack', 'tech'], damage: 8, telegraph: 'A shove from the exo-frame — 8 damage. (Tech)' },
        hedge: { id: 'hedge', name: 'Hedge Position', tags: ['defend'], block: 10, heal: 4, telegraph: 'Drinks a stolen memory — gains 10 Block, heals 4.' },
        margin_call: { id: 'margin_call', name: 'Margin Call', tags: ['charging', 'greed'], telegraph: 'The vials glow — next turn: Foreclosure (16). (Greed)', followUp: 'foreclosure' },
        foreclosure: { id: 'foreclosure', name: 'Foreclosure', tags: ['attack'], damage: 16, telegraph: 'Foreclosure — 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'frost', mult: 1.3, visualClue: 'Its memory vials are kept in a chilled rack. Condensation drips from every seam.', description: 'Fragile cold-storage: Frost deals x1.3.' },
        { layer: 'behaviour', element: 'void', mult: 1, reactsToTags: ['greed'], description: 'Void while it reaches for its vials empties them: the Foreclosure fails and it is Staggered.' },
        { layer: 'primary', element: 'radiance', reality: 'veil', mult: 1.6, requiresEvidence: ['broker_ledger'], anomalyText: 'The light makes the stolen memories flinch away from it...', description: 'None of the memories are its own: Radiance in the Veil shows them for what they are — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'radiance', reality: 'veil', requiresEvidence: ['broker_ledger', 'ticker_crash'],
        actionName: 'Return the Memories', actionCost: 1, hpBelow: 0.8,
        description: 'The Broker sold its own memories first, years ago, to cover a debt. Now it wears everyone else\'s, because it cannot remember being anyone.',
        resultText: 'The light finds one memory that is truly its own — a small kitchen, a birthday candle. The shade stops grabbing.',
        enemyDamageMult: 0.4,
        enablesResolution: { actionName: 'Let It Remember', hpBelow: 0.6, text: 'The stolen memories drift up like lanterns, back toward the city. What is left is a tired person who wants to go home.' },
      },
      visualClues: ['Chilled vial racks dripping with condensation', 'It reaches for its vials before its biggest attack'],
      narrativeClues: ['The ticker board crashed the day ECHO launched', 'Its ledger lists only purchases, never a single memory of its own'],
      discoveryConditions: ['Surface: hit it with Frost', 'Behaviour: Void when it reaches for the vials', 'Primary: its ledger (Social Gambit, the pawn booth, or Mochi)', 'Origin: the ledger + the ticker crash'],
      combatObservations: [],
      mochiClue: { evidence: 'broker_ledger', text: 'Mochi snatches a ledger page from the exo-frame and trots back. "It\'s a list of other people\'s birthdays. None of them are its."' },
      lootTable: 'memory_broker',
      adaptive: { threshold: 4, mult: 0.75, text: 'It hedges against your favourite move.' },
    },
  },
  evidence: {
    broker_ledger: {
      id: 'broker_ledger', title: 'The Broker\'s Ledger', category: 'conversation', world: 'kasumi', relatesTo: ['memory_broker'],
      text: 'Thousands of purchased memories — birthdays, first kisses, a grandmother\'s soup. Not one entry the Broker sold of its own, except the very first: "Everything. Debt cleared."',
      sources: ['Social Gambit before fighting a Memory Broker', 'Ask at the Memory Pawn Booth', 'Mochi\'s Lucky Sniff during a Broker fight'],
    },
    ticker_crash: {
      id: 'ticker_crash', title: 'The Day the Ticker Crashed', category: 'history', world: 'kasumi', relatesTo: ['memory_broker'],
      text: 'The Exchange\'s archive shows memory prices crashing the day ECHO went live. Brokers who had sold their own pasts were left holding nothing at all.',
      sources: ['The Ticker Board in the Synapse Exchange'],
    },
    echo_purpose: {
      id: 'echo_purpose', title: 'ECHO\'s Mission Statement', category: 'history', world: 'kasumi',
      text: 'Aether Dynamics, lobby terminal: "ECHO preserves every human memory forever, so that no one need ever lose anything again." Your parent\'s login is still listed under "Last Memory Protocol — access revoked".',
      sources: ['The lobby terminal in the Aether Dynamics Spire'],
    },
  },
  scenes: {
    maglev_first: {
      id: 'maglev_first', title: 'The Maglev Ring',
      lines: [
        { speaker: 'narrator', text: 'The maglev slides above the rain. Below, Kasumi-9 glows like a circuit board someone left switched on.' },
        { speaker: 'mochi', text: 'I\'m not scared of trains. I\'m scared of how much the window wants me to lick it.', mood: 'smug' },
      ],
    },
    ticker_board: {
      id: 'ticker_board', title: 'The Ticker Board',
      lines: [
        { speaker: 'narrator', text: 'MEMORY INDEX ▲3.2% · CHILDHOOD (SUMMER) ▲11% · GRIEF ▼40%. A long archive scrolls beneath: the day ECHO launched, every price fell to zero.' },
        { speaker: 'mochi', text: 'Grief is cheap. That\'s... that\'s the worst sign I\'ve ever read.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'ticker_crash' }],
    },
    pawn_booth: {
      id: 'pawn_booth', title: 'Memory Pawn Booth',
      lines: [
        { speaker: 'narrator', text: 'An old clerk behind bulletproof glass flips through a ledger. "Brokers? They sold themselves first, kid. All of them. You can\'t buy what you can\'t remember wanting."' },
        { speaker: 'narrator', text: 'The clerk slides you a photocopied ledger page. Every line is a purchase. The very first line reads: "Everything. Debt cleared."' },
      ],
      effects: [{ type: 'evidence', id: 'broker_ledger' }],
    },
    broker_intro: {
      id: 'broker_intro',
      lines: [
        { speaker: 'broker', text: 'Your memories have excellent provenance. A parent in R&D? Premium. I\'ll take them all. No? Then I\'ll take them anyway.' },
        { speaker: 'mochi', text: 'You can\'t have their memories. Half of them are about me. Those are priceless.', mood: 'alert' },
      ],
    },
    broker_down: { id: 'broker_down', lines: [{ speaker: 'narrator', text: 'The exo-frame powers down. Another broker is already stepping onto the trading floor.' }] },
    broker_freed: {
      id: 'broker_freed',
      lines: [
        { speaker: 'broker', text: 'There was a kitchen. A candle. I think... it was my birthday. I sold that? Why did I sell that?' },
        { speaker: 'mochi', text: 'You can make new ones. That\'s the trick nobody tells you. You can always make new ones.', mood: 'wise' },
      ],
    },
    spire_ride: {
      id: 'spire_ride', cinematic: true, title: 'Aether Dynamics Spire',
      lines: [
        { speaker: 'narrator', text: 'The maglev climbs into clean air. The Aether Dynamics Spire rises out of the cloud, white and silent, its windows reflecting nothing.' },
        { speaker: 'mochi', text: 'Your parent worked here. I can smell their coffee. Two years old. It never left.', mood: 'sad' },
      ],
    },
    lobby_terminal: {
      id: 'lobby_terminal', title: 'Lobby Terminal',
      lines: [
        { speaker: 'narrator', text: '"ECHO preserves every human memory forever, so that no one need ever lose anything again." Below the slogan, a staff list. Your parent\'s name: LAST MEMORY PROTOCOL — ACCESS REVOKED.' },
        { speaker: 'mochi', text: '"So no one loses anything." ...Then why does everyone here look like they\'ve lost everything?', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'echo_purpose' }],
    },
  },
  speakers: {
    broker: { name: 'Memory Broker', color: '#ffe14a', portrait: '💱' },
  },
  items: {
    trader_visor: { id: 'trader_visor', name: 'Trader\'s Visor', slot: 'neuralCore', category: 'equipment', baseRarity: 'uncommon', base: { power: { volt: 1, radiance: 1 } }, description: 'Shows the price of everything. You turned that feature off.' },
    vial_bandolier: { id: 'vial_bandolier', name: 'Empty Vial Bandolier', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 10, startBlock: 2 }, description: 'Every vial was returned to its owner. The bandolier remembers carrying them.' },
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
      npc: 'broker', goal: 'Get the Broker to show you its ledger.', patience: 1,
      success: 'The Broker hesitates, then flips the ledger toward you. "Look. Look how much I own."', failure: 'The Broker snaps the ledger shut. "Negotiations are over."',
      rounds: [
        { line: '"Selling or buying? I don\'t do browsing."', tell: 'Its fingers keep straying to the ledger, as if to check it is still there.', options: [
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
