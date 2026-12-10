import { botColorVar, botFeeling, botMouthPath } from './bot-face';

describe('bot face', () => {
  it('smiles for good karma and frowns for bad karma', () => {
    expect(botFeeling(15)).toBe('happy');
    expect(botFeeling(0)).toBe('neutral');
    expect(botFeeling(-8)).toBe('grumpy');
    // mouth control point: lower (bigger y) = smile
    expect(botMouthPath(20)).toBe('M 32 66 Q 50 80 68 66');
    expect(botMouthPath(-20)).toBe('M 32 66 Q 50 52 68 66');
  });

  it('gives the same body colour for the same id', () => {
    expect(botColorVar('abc')).toBe(botColorVar('abc'));
    expect(botColorVar('abc')).toMatch(/^var\(--app-bot-[1-6]\)$/);
  });
});
