import type { ContentPack } from './types';

// =====================================================================================
// More independent Lantern interactions, for the cast of the later realms. Each one plays
// once, in its room, the next time you walk in after its conditions are met.
// =====================================================================================
export const LANTERN_CAST: ContentPack = {
  id: 'lantern_cast',
  lantern: [
    {
      id: 'lt_seraphine_kael', room: 'training', requires: { all: [{ recruited: 'seraphine' }, { recruited: 'kael' }] },
      lines: [
        { speaker: 'narrator', text: 'Kael walks the Practice Hall railing, three floors up, blindfolded, eating an apple.' },
        { speaker: 'seraphine', text: 'Get. Down. If you fall, the dog mourns for a week. I must listen.' },
        { speaker: 'kael', text: '...Fine. I\'m coming down. Not for you. For the dog.' },
        { speaker: 'seraphine', text: 'That is the correct reason.' },
      ],
      effects: [
        { type: 'relationship', character: 'kael', deltas: { understanding: 1, trust: 1 }, memory: 'He climbed down off the railing. For the dog.' },
        { type: 'relationship', character: 'seraphine', deltas: { understanding: 1 }, memory: 'She made Kael climb down off the railing.' },
      ],
    },
    {
      id: 'lt_kael_mochi_map', room: 'mochi', requires: { recruited: 'kael' },
      lines: [
        { speaker: 'narrator', text: 'Kael and Mochi lie in the ball pit, torch-drawing a map of the Lantern overhead.' },
        { speaker: 'kael', text: 'Every hideout needs a map. Exits. Hiding places. Escape routes.' },
        { speaker: 'mochi', text: 'And snack stashes. It\'s mostly snack stashes. Best map ever.', mood: 'happy' },
      ],
      effects: [{ type: 'relationship', character: 'kael', deltas: { attachment: 1, compatibility: 1 }, memory: 'He and Mochi mapped every snack stash in the Lantern.' }],
    },
    {
      id: 'lt_engineer_engine', room: 'engine', requires: { recruited: 'engineer' },
      lines: [
        { speaker: 'engineer', text: 'Your projector runs on three car batteries and faith. Terrible. Beautiful. Mostly beautiful.' },
        { speaker: 'engineer', text: 'I wired it to the ticket machine. Every card you draw prints a ticket.' },
        { speaker: 'mochi', text: 'I\'m collecting them. Forty so far. Redeemable for a prize. Prize to be determined.', mood: 'smug' },
      ],
      effects: [{ type: 'relationship', character: 'engineer', deltas: { understanding: 1, compatibility: 1 }, memory: 'They repaired your projector. It prints tickets now.' }],
    },
    {
      id: 'lt_heiress_lounge', room: 'lounge', requires: { recruited: 'heiress' },
      lines: [
        { speaker: 'narrator', text: 'Mirei Tsukishiro, heiress of the house on the hill, eats cup noodles on the foyer floor.' },
        { speaker: 'heiress', text: 'Tell no one. I\'ve had a private chef since I was four. These are better.' },
        { speaker: 'heiress', text: 'I want something nobody made specially for me. Do you understand?' },
        { speaker: 'gentleman', text: 'I was a king. I understand perfectly. Pass the chilli oil.' },
      ],
      effects: [{ type: 'relationship', character: 'heiress', deltas: { understanding: 2 }, memory: 'She ate instant noodles on the Lantern floor, with a former king.' }],
    },
    {
      id: 'lt_nerissa_isolde', room: 'observatory', requires: { all: [{ recruited: 'nerissa' }, { recruited: 'isolde' }] },
      lines: [
        { speaker: 'nerissa', text: 'Your sea froze. Mine drowned a palace. Were they the same sea?' },
        { speaker: 'isolde', text: 'Every sea in the Dream is one sea, telling itself different stories.' },
        { speaker: 'nerissa', text: 'Then let us tell it a kinder one. You thaw it. I calm it.' },
        { speaker: 'mochi', text: 'And I\'ll swim in it. Carefully. Near the edge.', mood: 'happy' },
      ],
      effects: [
        { type: 'relationship', character: 'nerissa', deltas: { understanding: 1 }, memory: 'She and Isolde decided their seas were the same sea.' },
        { type: 'relationship', character: 'isolde', deltas: { understanding: 1 }, memory: 'She and Nerissa decided their seas were the same sea.' },
      ],
    },
    {
      id: 'lt_orion_influencer', room: 'rooftop', requires: { all: [{ recruited: 'orion' }, { recruited: 'influencer' }] },
      lines: [
        { speaker: 'influencer', text: 'Tilt the camera and you get four stars. One\'s a satellite. Still content.' },
        { speaker: 'orion', text: 'Not a satellite. My mother\'s star. It went dark when the Starborn took the sky.' },
        { speaker: 'influencer', text: '...Then I won\'t post it. Some things stay off the feed.' },
        { speaker: 'narrator', text: 'The camera goes dark. They watch the star together a long while.' },
      ],
      effects: [
        { type: 'relationship', character: 'orion', deltas: { trust: 1 }, memory: 'He showed Lumi his mother\'s star.' },
        { type: 'relationship', character: 'influencer', deltas: { understanding: 2 }, memory: 'They turned the camera off for Orion\'s star.' },
      ],
    },
    {
      id: 'lt_timekeeper_gentleman', room: 'lounge', requires: { all: [{ recruited: 'timekeeper' }, { recruited: 'gentleman' }] },
      lines: [
        { speaker: 'timekeeper', text: 'Your coffee machine runs eleven seconds slow.' },
        { speaker: 'gentleman', text: 'Then my coffee has eleven more seconds to reflect on its sins.' },
        { speaker: 'timekeeper', text: '...I\'ll leave it slow. I think I like it.' },
      ],
      effects: [{ type: 'relationship', character: 'timekeeper', deltas: { compatibility: 1, attachment: 1 }, memory: 'He let the coffee machine run slow.' }],
    },
    {
      id: 'lt_vesper_archive', room: 'archive', requires: { all: [{ recruited: 'vesper' }, { evidence: 'echo_consequences' }] },
      lines: [
        { speaker: 'narrator', text: 'Beside the Journal, Vesper has filled a shelf with notebooks. A lost name on each cover.' },
        { speaker: 'vesper', text: 'One true thing about each of them. Forty-one so far. Four million to go.' },
        { speaker: 'botanist', text: 'I\'ll help. I owe them more than one thing each.' },
      ],
      effects: [{ type: 'relationship', character: 'vesper', deltas: { trust: 1, understanding: 1 }, memory: 'They began writing the forgotten back down, one truth each.' }],
    },
    {
      id: 'lt_full_house', room: 'lounge', requires: { count: { of: [
        { recruited: 'gentleman' }, { recruited: 'elara' }, { recruited: 'botanist' }, { recruited: 'seraphine' }, { recruited: 'kael' },
        { recruited: 'engineer' }, { recruited: 'heiress' }, { recruited: 'nerissa' }, { recruited: 'influencer' }, { recruited: 'orion' },
        { recruited: 'timekeeper' }, { recruited: 'isolde' }, { recruited: 'vesper' },
      ], atLeast: 8 } },
      lines: [
        { speaker: 'narrator', text: 'Every foyer seat taken. Paper lanterns over the stage. Somebody fixed the karaoke.' },
        { speaker: 'mochi', text: 'It used to be just us and a rat. Now it\'s a FAMILY. A loud one.', mood: 'happy' },
        { speaker: 'mochi', text: '...The rat\'s still here, by the way. Family too.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'lantern_full', value: true }, { type: 'mochiTreat', amount: 3 }],
    },
  ],
};
