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
        { speaker: 'narrator', text: 'Kael is walking along the practice-room railing, blindfolded, three floors up, eating an apple.' },
        { speaker: 'seraphine', text: 'Get. Down. If you fall, that dog will cry for a week, and I will have to listen.' },
        { speaker: 'mochi', text: 'Two weeks. I\'m a very committed crier.', mood: 'sad' },
        { speaker: 'kael', text: '...Fine! I\'m getting down. Not because you said so. Because of the dog.' },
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
        { speaker: 'narrator', text: 'Kael and Mochi lie in the ball pit, drawing a map of the Lantern on the ceiling with a torch.' },
        { speaker: 'kael', text: 'Every good hideout needs a map. Where to hide. Where to nap.' },
        { speaker: 'mochi', text: 'It\'s mostly naps. The whole map is naps. Best map ever.', mood: 'happy' },
      ],
      effects: [{ type: 'relationship', character: 'kael', deltas: { attachment: 1, compatibility: 1 }, memory: 'He and Mochi mapped every nap spot in the Lantern.' }],
    },
    {
      id: 'lt_engineer_engine', room: 'engine', requires: { recruited: 'engineer' },
      lines: [
        { speaker: 'engineer', text: 'Your old projector runs on three car batteries and hope. Beautiful. Terrible. Mostly beautiful.' },
        { speaker: 'engineer', text: 'I hooked it up to the ticket machine. Now it prints a ticket every time you draw a card.' },
        { speaker: 'mochi', text: 'I\'m collecting the tickets. I have forty. I\'ll trade them for a prize. I don\'t know what prize.', mood: 'smug' },
      ],
      effects: [{ type: 'relationship', character: 'engineer', deltas: { understanding: 1, compatibility: 1 }, memory: 'They fixed your old projector. It prints tickets now.' }],
    },
    {
      id: 'lt_heiress_lounge', room: 'lounge', requires: { recruited: 'heiress' },
      lines: [
        { speaker: 'narrator', text: 'Mirei Tsukishiro, from the big house on the hill, is sitting on the lounge floor eating cup noodles.' },
        { speaker: 'heiress', text: 'Don\'t tell anyone. I\'ve had a private chef since I was four. These are much better.' },
        { speaker: 'gentleman', text: 'I could make you a proper —' },
        { speaker: 'heiress', text: 'No. I want something nobody made specially for me. Do you understand?' },
        { speaker: 'gentleman', text: '...I was a king. I understand perfectly. Pass the chilli oil.' },
      ],
      effects: [{ type: 'relationship', character: 'heiress', deltas: { understanding: 2 }, memory: 'She ate instant noodles on the Lantern floor, with a former king.' }],
    },
    {
      id: 'lt_nerissa_isolde', room: 'observatory', requires: { all: [{ recruited: 'nerissa' }, { recruited: 'isolde' }] },
      lines: [
        { speaker: 'nerissa', text: 'Your sea was frozen. Mine was drowned. Were they the same sea?' },
        { speaker: 'isolde', text: 'I think every sea in the Dream is the same sea, telling itself a different story.' },
        { speaker: 'nerissa', text: 'Then let us tell it a better one. You thaw it. I will calm it.' },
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
        { speaker: 'influencer', text: 'Okay, if I tilt the camera you get four stars, and one is a satellite. Content.' },
        { speaker: 'orion', text: 'That one is not a satellite. It was my mother\'s favourite. It went dark when the Starborn took the sky.' },
        { speaker: 'influencer', text: '...Then I won\'t post it. Some things are just for us.' },
        { speaker: 'narrator', text: 'They turn the camera off and watch the star together for a long time.' },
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
        { speaker: 'gentleman', text: 'Then my coffee has had eleven more seconds to think about what it has done.' },
        { speaker: 'timekeeper', text: '...I\'ll leave it slow. I think I like it.' },
      ],
      effects: [{ type: 'relationship', character: 'timekeeper', deltas: { compatibility: 1, attachment: 1 }, memory: 'He let the coffee machine run slow.' }],
    },
    {
      id: 'lt_vesper_archive', room: 'archive', requires: { all: [{ recruited: 'vesper' }, { evidence: 'echo_consequences' }] },
      lines: [
        { speaker: 'narrator', text: 'Vesper has filled a whole shelf beside the Notebook with little notebooks. Each has a lost name on the cover.' },
        { speaker: 'vesper', text: 'I\'m writing one thing about each of them. Just one. Forty-one so far. Four million to go.' },
        { speaker: 'botanist', text: 'I\'ll help. I owe them more than one thing each.' },
        { speaker: 'mochi', text: 'I\'ll sniff out the clues. Clues are my whole thing.', mood: 'wise' },
      ],
      effects: [{ type: 'relationship', character: 'vesper', deltas: { trust: 1, understanding: 1 }, memory: 'They started writing down the unwritten, one thing each.' }],
    },
    {
      id: 'lt_full_house', room: 'lounge', requires: { count: { of: [
        { recruited: 'gentleman' }, { recruited: 'elara' }, { recruited: 'botanist' }, { recruited: 'seraphine' }, { recruited: 'kael' },
        { recruited: 'engineer' }, { recruited: 'heiress' }, { recruited: 'nerissa' }, { recruited: 'influencer' }, { recruited: 'orion' },
        { recruited: 'timekeeper' }, { recruited: 'isolde' }, { recruited: 'vesper' },
      ], atLeast: 8 } },
      lines: [
        { speaker: 'narrator', text: 'Every seat in the lounge is taken. Someone hung paper lanterns over the old stage. Someone else got the karaoke working.' },
        { speaker: 'mochi', text: 'When we found this place it was just us and a rat. Now it\'s a FAMILY. A loud one.', mood: 'happy' },
        { speaker: 'mochi', text: '...The rat\'s still here, by the way. He\'s family too.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'lantern_full', value: true }, { type: 'mochiTreat', amount: 3 }],
    },
  ],
};
