import { describe, expect, it } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
  it('returns a single class name unchanged', () => {
    expect(cn('text-sm')).toBe('text-sm');
  });

  it('merges multiple class names into one string', () => {
    expect(cn('text-sm', 'font-bold')).toBe('text-sm font-bold');
  });

  it('ignores falsy values (undefined, null, false)', () => {
    expect(cn('text-sm', undefined, null, false, 'font-bold')).toBe('text-sm font-bold');
  });

  it('resolves Tailwind conflicts by keeping the last value', () => {
    // tailwind-merge keeps the last conflicting utility
    expect(cn('text-sm', 'text-lg')).toBe('text-lg');
    expect(cn('p-4', 'p-2')).toBe('p-2');
  });

  it('merges conditional class objects from clsx', () => {
    expect(cn({ 'text-sm': true, 'font-bold': false })).toBe('text-sm');
  });

  it('returns empty string when all inputs are falsy', () => {
    expect(cn(undefined, null, false)).toBe('');
  });
});
