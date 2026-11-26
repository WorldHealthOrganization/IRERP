import { kebabToSnakeCase, snakeToKebabCase } from '@utils/stringUtils';
import { describe, expect, it } from 'vitest';

describe('kebabToSnakeCase', () => {
  it('replaces every hyphen with an underscore', () => {
    expect(kebabToSnakeCase('about-your-research')).toBe('about_your_research');
    expect(kebabToSnakeCase('a-b-c-d')).toBe('a_b_c_d');
  });

  it('leaves strings without hyphens unchanged', () => {
    expect(kebabToSnakeCase('methodology')).toBe('methodology');
    expect(kebabToSnakeCase('already_snake')).toBe('already_snake');
  });

  it('returns an empty string for an empty string', () => {
    expect(kebabToSnakeCase('')).toBe('');
  });

  it('returns an empty string instead of throwing when the value is missing', () => {
    expect(kebabToSnakeCase(undefined)).toBe('');
    expect(kebabToSnakeCase(null)).toBe('');
    expect(() =>
      kebabToSnakeCase(undefined as unknown as string),
    ).not.toThrow();
  });
});

describe('snakeToKebabCase', () => {
  it('replaces every underscore with a hyphen', () => {
    expect(snakeToKebabCase('about_your_research')).toBe('about-your-research');
    expect(snakeToKebabCase('a_b_c_d')).toBe('a-b-c-d');
  });

  it('leaves strings without underscores unchanged', () => {
    expect(snakeToKebabCase('methodology')).toBe('methodology');
    expect(snakeToKebabCase('already-kebab')).toBe('already-kebab');
  });

  it('returns an empty string for an empty string', () => {
    expect(snakeToKebabCase('')).toBe('');
  });

  it('returns an empty string instead of throwing when the value is missing', () => {
    expect(snakeToKebabCase(undefined)).toBe('');
    expect(snakeToKebabCase(null)).toBe('');
    expect(() =>
      snakeToKebabCase(undefined as unknown as string),
    ).not.toThrow();
  });
});
