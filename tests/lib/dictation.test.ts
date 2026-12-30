import { describe, expect, it } from 'vitest';
import { appendDictation } from '@/lib/dictation';

describe('appendDictation', () => {
  it('uses the spoken words as the whole note when the note is empty', () => {
    expect(appendDictation('', 'Βασίλισσα ήρεμη')).toBe('Βασίλισσα ήρεμη');
  });

  it('adds the spoken words after the existing text with one space', () => {
    expect(appendDictation('Πρώτο μέλι', 'πολλά αυγά')).toBe('Πρώτο μέλι πολλά αυγά');
  });

  it('does not add a second space when the note already ends with one', () => {
    expect(appendDictation('Πρώτο μέλι ', 'πολλά αυγά')).toBe('Πρώτο μέλι πολλά αυγά');
  });

  it('trims the spoken words and ignores a blank result', () => {
    expect(appendDictation('Σημείωση', '  καλό  ')).toBe('Σημείωση καλό');
    expect(appendDictation('Σημείωση', '   ')).toBe('Σημείωση');
  });

  it('keeps the note within 500 characters, the same limit the form enforces', () => {
    const note = appendDictation('α'.repeat(498), 'βγδ');
    expect(note).toBe('α'.repeat(498) + ' β');
  });
});
