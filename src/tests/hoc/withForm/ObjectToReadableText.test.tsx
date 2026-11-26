import { objectToReadableText } from '@hocs/withForm/utils';
import { describe, expect, it } from 'vitest';

describe('objectToReadableText', () => {
  it('returns "null" for null', () => {
    expect(objectToReadableText(null)).toBe('null');
  });

  it('returns "undefined" for undefined', () => {
    expect(objectToReadableText(undefined)).toBe('undefined');
  });

  it('returns string for primitive values', () => {
    expect(objectToReadableText('hello')).toBe('hello');
    expect(objectToReadableText(123)).toBe('123');
    expect(objectToReadableText(true)).toBe('true');
  });

  it('returns empty array as "[]"', () => {
    expect(objectToReadableText([])).toBe('[]');
  });

  it('returns formatted array with nested values', () => {
    const result = objectToReadableText([1, 'two']);
    expect(result).toContain('[<br>');
    expect(result).toContain('1');
    expect(result).toContain('two');
    expect(result).toContain(']');
  });

  it('returns empty object as "{}"', () => {
    expect(objectToReadableText({})).toBe('{}');
  });

  it('returns formatted object with properties', () => {
    const obj = { name: 'Alice', age: 30 };
    const result = objectToReadableText(obj);
    expect(result).toContain('{<br>');
    expect(result).toContain('name: Alice');
    expect(result).toContain('age: 30');
    expect(result).toContain('}');
  });

  it('handles nested objects and arrays', () => {
    const obj = {
      user: {
        name: 'Bob',
        hobbies: ['reading', 'gaming'],
      },
    };
    const result = objectToReadableText(obj);
    expect(result).toContain('user:');
    expect(result).toContain('name: Bob');
    expect(result).toContain('hobbies:');
    expect(result).toContain('reading');
    expect(result).toContain('gaming');
  });
});
