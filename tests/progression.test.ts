import { describe, it, expect } from 'vitest';
import { game } from './helpers';
import { applyEvolutions, archetype, grantXp, computeStats } from '../src/systems/progression';
import { applyRelationship, relationship, canBecomeRomantic } from '../src/systems/relationships';

describe('Progression', () => {
  it('cards evolve from how they are used', () => {
    const g = game();
    const spike = g.deck.find((c) => c.cardId === 'synapse_spike')!;
    spike.uses.kasumi = 4;
    const cinder = g.deck.find((c) => c.cardId === 'neon_cinder')!;
    cinder.uses.kasumi = 10; // reality-specific condition: Kasumi uses do not count
    const ev = applyEvolutions(g);
    expect(ev).toEqual([{ from: 'synapse_spike', to: 'neural_lance' }]);
    expect(spike.cardId).toBe('neural_lance');
    expect(spike.history).toEqual(['synapse_spike']);
    expect(cinder.cardId).toBe('neon_cinder');
  });

  it('Identity Matrix produces hybrid archetypes with no class lock-in', () => {
    const g = game();
    expect(archetype(g).id).toBe('unformed');
    g.player.identity.technology = 5; g.player.identity.arcana = 4;
    expect(archetype(g).name).toBe('Neon Spellblade');
    g.player.identity.will = 9; g.player.identity.memory = 8;
    expect(archetype(g).name).toBe('Memory Architect');
  });

  it('levels raise max hp', () => {
    const g = game();
    const hp = computeStats(g).maxHp;
    expect(grantXp(g, 100)).toBeGreaterThanOrEqual(1);
    expect(computeStats(g).maxHp).toBeGreaterThan(hp);
  });
});

describe('Relationship engine', () => {
  it('stages advance from hidden dimensions without any romance', () => {
    const g = game();
    applyRelationship(g, 'gentleman', { trust: 1, understanding: 2 });
    expect(relationship(g, 'gentleman').stage).toBe('recognition');
    applyRelationship(g, 'gentleman', { trust: 20, understanding: 20, attachment: 20, compatibility: 20 });
    expect(relationship(g, 'gentleman').stage).toBe('devotion');
    expect(relationship(g, 'gentleman').romance).toBe(false); // devotion can be platonic
  });

  it('friendship-only characters can never become romantic', () => {
    const g = game();
    applyRelationship(g, 'kael', { trust: 50, understanding: 50, attachment: 50, compatibility: 50 });
    expect(relationship(g, 'kael').stage).toBe('devotion');
    expect(canBecomeRomantic(g, 'kael')).toBe(false);
  });
});
