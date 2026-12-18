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
        { speaker: 'narrator', text: 'Kael is walking along the top of the training-room railing, blindfolded, three storeys up, eating an apple.' },
        { speaker: 'seraphine', text: 'Get. Down.' },
        { speaker: 'kael', text: 'I can feel where the rail goes. It\'s fine. I\'ve done worse in the Shattered City. I\'ve done worse in the Shattered City while asleep.' },
        { speaker: 'seraphine', text: 'In the Shattered City you had no one to lose. Here, if you fall, that dog will cry for a week, and I will have to listen to it.' },
        { speaker: 'mochi', text: 'Two weeks. I\'m a very committed crier.', mood: 'sad' },
        { speaker: 'kael', text: '...Fine. Fine! I\'m getting down. Not because you said so. Because of the dog.' },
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
        { speaker: 'narrator', text: 'Kael and Mochi are lying in the ball pit, drawing a map of the Lantern on the ceiling with a laser pointer.' },
        { speaker: 'kael', text: 'Every good hideout needs a map of the gaps. Where you can hide. Where you can nap.' },
        { speaker: 'mochi', text: 'It\'s mostly naps. The whole map is naps. Best map ever made.', mood: 'happy' },
      ],
      effects: [{ type: 'relationship', character: 'kael', deltas: { attachment: 1, compatibility: 1 }, memory: 'He and Mochi mapped every nap spot in the Lantern.' }],
    },
    {
      id: 'lt_engineer_engine', room: 'engine', requires: { recruited: 'engineer' },
      lines: [
        { speaker: 'engineer', text: 'Your Resonance Engine is running off a cinema projector and three car batteries. That is the most beautiful bad engineering I\'ve ever seen.' },
        { speaker: 'engineer', text: 'I rerouted it through the old ticket machines. It runs cooler now. Also it prints a ticket every time you draw a card. I couldn\'t turn that off. I didn\'t want to.' },
        { speaker: 'mochi', text: 'I\'m collecting the tickets. I have forty. I\'m going to trade them for a prize. I don\'t know what the prize is.', mood: 'smug' },
      ],
      effects: [{ type: 'relationship', character: 'engineer', deltas: { understanding: 1, compatibility: 1 }, memory: 'They fixed your Engine. It prints tickets now.' }],
    },
    {
      id: 'lt_heiress_lounge', room: 'lounge', requires: { recruited: 'heiress' },
      lines: [
        { speaker: 'narrator', text: 'Mirei Tsukishiro, heir to the largest insurance fortune in Kasumi-9, is sitting on the floor of the lounge eating instant noodles out of the cup.' },
        { speaker: 'heiress', text: 'Don\'t tell the board. I have had a private chef since I was four. These are much better.' },
        { speaker: 'gentleman', text: 'I could make you a proper —' },
        { speaker: 'heiress', text: 'No. I want this. I want to eat something nobody made specially for me. Do you understand?' },
        { speaker: 'gentleman', text: '...I was a king. I understand perfectly. Pass the chilli oil.' },
      ],
      effects: [{ type: 'relationship', character: 'heiress', deltas: { understanding: 2 }, memory: 'She ate instant noodles on the Lantern floor, with a former king.' }],
    },
    {
      id: 'lt_nerissa_isolde', room: 'observatory', requires: { all: [{ recruited: 'nerissa' }, { recruited: 'isolde' }] },
      lines: [
        { speaker: 'nerissa', text: 'Your sea was frozen. My sea was drowned. Do you think they were the same sea?' },
        { speaker: 'isolde', text: 'I think every sea in the Veil is the same sea, telling itself a different story.' },
        { speaker: 'nerissa', text: 'Then let us tell it a better one. You thaw. I will calm it.' },
        { speaker: 'mochi', text: 'And I will swim in it. Carefully. Near the edge.', mood: 'happy' },
      ],
      effects: [
        { type: 'relationship', character: 'nerissa', deltas: { understanding: 1 }, memory: 'She and Isolde decided their seas were the same sea.' },
        { type: 'relationship', character: 'isolde', deltas: { understanding: 1 }, memory: 'She and Nerissa decided their seas were the same sea.' },
      ],
    },
    {
      id: 'lt_orion_influencer', room: 'rooftop', requires: { all: [{ recruited: 'orion' }, { recruited: 'influencer' }] },
      lines: [
        { speaker: 'influencer', text: 'Okay, if I tilt the camera you can see four stars and one of them is a satellite. Content.' },
        { speaker: 'orion', text: 'That one is not a satellite. That one was my mother\'s favourite. It went dark when the Starborn took the sky.' },
        { speaker: 'influencer', text: '...Then I won\'t tag it. Some things are just for us.' },
        { speaker: 'narrator', text: 'They turn the camera off and watch the star together, for a long time.' },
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
        { speaker: 'timekeeper', text: '...I am going to leave it slow. I think I like it.' },
      ],
      effects: [{ type: 'relationship', character: 'timekeeper', deltas: { compatibility: 1, attachment: 1 }, memory: 'He let the coffee machine run slow.' }],
    },
    {
      id: 'lt_vesper_archive', room: 'archive', requires: { all: [{ recruited: 'vesper' }, { evidence: 'echo_consequences' }] },
      lines: [
        { speaker: 'narrator', text: 'Vesper has filled an entire shelf of the Memory Archive with notebooks. Each one has a name from the Archive of the Unwritten on the cover.' },
        { speaker: 'vesper', text: 'I\'m writing down one thing about each of them. Just one. Whatever I can find. Forty-one so far. Four million to go.' },
        { speaker: 'botanist', text: 'I\'ll help. I owe them more than one thing each.' },
        { speaker: 'mochi', text: 'I\'ll sniff out the clues. I\'m good at clues. It\'s my whole thing.', mood: 'wise' },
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
        { speaker: 'narrator', text: 'Every seat in the lounge is taken. Someone has hung paper lanterns from the dead karaoke stage. Someone else has got the karaoke working.' },
        { speaker: 'mochi', text: 'Look at all of them. When we found this place it was just us and a rat. Now it\'s a FAMILY. A loud one.', mood: 'happy' },
        { speaker: 'mochi', text: '...The rat\'s still here, by the way. He\'s fine. He\'s family too.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'lantern_full', value: true }, { type: 'mochiTreat', amount: 3 }],
    },
  ],
};
