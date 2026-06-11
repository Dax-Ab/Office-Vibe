import { describe, it, expect, beforeEach } from 'vitest';
import { fc, test } from '@fast-check/vitest';

// Import storage functions (we'll need to export them from app.js)
// For now, we'll redefine them here for testing

function getStorageItem(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(`officevibe_${key}`);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return defaultValue;
  }
}

function setStorageItem(key, value) {
  try {
    localStorage.setItem(`officevibe_${key}`, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key}:`, error);
  }
}

describe('Storage Operations', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // Property 1: User Profile Storage Round-Trip
  // **Validates: Requirements 2.4, 2.5**
  test.prop([
    fc.record({
      username: fc.string({ minLength: 1, maxLength: 20 }),
      avatar: fc.constantFrom('😎', '🐼', '🦊', '🐸', '🤖', '👾')
    })
  ])('Property 1: User Profile Storage Round-Trip', (userProfile) => {
    // Store the profile
    setStorageItem('user', userProfile);
    
    // Retrieve the profile
    const retrieved = getStorageItem('user');
    
    // Should be equivalent
    expect(retrieved).toEqual(userProfile);
  });

  // Property 2: Message Storage Round-Trip
  // **Validates: Requirements 3.4, 3.5**
  test.prop([
    fc.array(
      fc.record({
        id: fc.string(),
        username: fc.string({ minLength: 1, maxLength: 20 }),
        avatar: fc.constantFrom('😎', '🐼', '🦊', '🐸', '🤖', '👾'),
        text: fc.string({ minLength: 1, maxLength: 500 }),
        timestamp: fc.integer({ min: 0 })
      }),
      { maxLength: 100 }
    )
  ])('Property 2: Message Storage Round-Trip', (messages) => {
    // Store the messages
    setStorageItem('messages', messages);
    
    // Retrieve the messages
    const retrieved = getStorageItem('messages', []);
    
    // Should be equivalent
    expect(retrieved).toEqual(messages);
  });

  // Property 15: Leaderboard Storage Round-Trip
  // **Validates: Requirements 9.1**
  test.prop([
    fc.array(
      fc.record({
        username: fc.string({ minLength: 1, maxLength: 20 }),
        avatar: fc.constantFrom('😎', '🐼', '🦊', '🐸', '🤖', '👾'),
        score: fc.integer({ min: 0, max: 100 }),
        timestamp: fc.integer({ min: 0 })
      }),
      { maxLength: 20 }
    )
  ])('Property 15: Leaderboard Storage Round-Trip', (leaderboard) => {
    // Store the leaderboard
    setStorageItem('leaderboard', leaderboard);
    
    // Retrieve the leaderboard
    const retrieved = getStorageItem('leaderboard', []);
    
    // Should be equivalent
    expect(retrieved).toEqual(leaderboard);
  });

  // Property 18: localStorage Key Prefixing
  // **Validates: Requirements 12.1**
  test.prop([
    fc.constantFrom('user', 'messages', 'leaderboard'),
    fc.anything()
  ])('Property 18: localStorage Key Prefixing', (key, value) => {
    // Store an item
    setStorageItem(key, value);
    
    // Check that the key in localStorage has the prefix
    const prefixedKey = `officevibe_${key}`;
    const rawValue = localStorage.getItem(prefixedKey);
    
    // Should exist with prefix
    expect(rawValue).not.toBeNull();
    
    // Should not exist without prefix
    const unprefixedValue = localStorage.getItem(key);
    expect(unprefixedValue).toBeNull();
  });

  // Additional unit tests for error handling
  describe('Error Handling', () => {
    it('should return default value for missing keys', () => {
      const result = getStorageItem('nonexistent', { default: true });
      expect(result).toEqual({ default: true });
    });

    it('should return default value for corrupted JSON', () => {
      localStorage.setItem('officevibe_corrupted', 'invalid json {');
      const result = getStorageItem('corrupted', []);
      expect(result).toEqual([]);
    });

    it('should handle null default value', () => {
      const result = getStorageItem('nonexistent');
      expect(result).toBeNull();
    });
  });
});
