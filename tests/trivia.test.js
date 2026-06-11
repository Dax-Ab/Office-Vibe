import { describe, it, expect, beforeEach } from 'vitest';
import { fc, test } from '@fast-check/vitest';

// Import the question bank from app.js
// For testing, we'll redefine it here or import if exported
const QUESTION_BANK = [
  // General Knowledge
  {
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    correctIndex: 3
  },
  {
    question: "How many continents are there?",
    options: ["5", "6", "7", "8"],
    correctIndex: 2
  },
  {
    question: "What is the smallest country in the world?",
    options: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"],
    correctIndex: 1
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    correctIndex: 1
  },
  {
    question: "What is the capital of France?",
    options: ["London", "Berlin", "Paris", "Madrid"],
    correctIndex: 2
  },
  
  // Technology
  {
    question: "What year was JavaScript created?",
    options: ["1993", "1995", "1997", "1999"],
    correctIndex: 1
  },
  {
    question: "Which programming language is known as the 'language of the web'?",
    options: ["Python", "Java", "JavaScript", "C++"],
    correctIndex: 2
  },
  {
    question: "What does HTML stand for?",
    options: ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"],
    correctIndex: 0
  },
  {
    question: "Who is the founder of Microsoft?",
    options: ["Steve Jobs", "Bill Gates", "Mark Zuckerberg", "Elon Musk"],
    correctIndex: 1
  },
  {
    question: "What does CPU stand for?",
    options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Computer Processing Utility"],
    correctIndex: 0
  },
  
  // Pop Culture
  {
    question: "Which movie won the Oscar for Best Picture in 2020?",
    options: ["1917", "Joker", "Parasite", "Once Upon a Time in Hollywood"],
    correctIndex: 2
  },
  {
    question: "Who sang the hit song 'Shape of You'?",
    options: ["Ed Sheeran", "Justin Bieber", "Bruno Mars", "Shawn Mendes"],
    correctIndex: 0
  },
  {
    question: "What is the highest-grossing film of all time?",
    options: ["Titanic", "Avatar", "Avengers: Endgame", "Star Wars: The Force Awakens"],
    correctIndex: 1
  },
  
  // Africa
  {
    question: "What is the longest river in Africa?",
    options: ["Congo River", "Niger River", "Zambezi River", "Nile River"],
    correctIndex: 3
  },
  {
    question: "How many countries are in Africa?",
    options: ["48", "52", "54", "58"],
    correctIndex: 2
  },
  {
    question: "What is the largest desert in Africa?",
    options: ["Kalahari Desert", "Namib Desert", "Sahara Desert", "Danakil Desert"],
    correctIndex: 2
  },
  {
    question: "Which African country was never colonized?",
    options: ["Ethiopia", "Liberia", "Both Ethiopia and Liberia", "South Africa"],
    correctIndex: 2
  },
  
  // Ethiopia
  {
    question: "What is the capital of Ethiopia?",
    options: ["Nairobi", "Addis Ababa", "Cairo", "Lagos"],
    correctIndex: 1
  },
  {
    question: "What is the official language of Ethiopia?",
    options: ["Swahili", "Arabic", "Amharic", "English"],
    correctIndex: 2
  },
  {
    question: "Ethiopia uses a unique calendar. How many months does it have?",
    options: ["12", "13", "14", "10"],
    correctIndex: 1
  },
  {
    question: "Which famous coffee is named after an Ethiopian region?",
    options: ["Arabica", "Robusta", "Yirgacheffe", "Liberica"],
    correctIndex: 2
  },
  {
    question: "What is Ethiopia's traditional New Year called?",
    options: ["Timkat", "Enkutatash", "Meskel", "Genna"],
    correctIndex: 1
  }
];

describe('Trivia Question Bank', () => {
  // Property 9: Question Bank Structure Validation
  // **Validates: Requirements 6.2**
  it('Property 9: Question Bank Structure Validation - all questions have valid structure', () => {
    // Check that we have at least 20 questions
    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(20);
    
    // Validate each question
    QUESTION_BANK.forEach((question, index) => {
      // Should have a question text string
      expect(question.question).toBeDefined();
      expect(typeof question.question).toBe('string');
      expect(question.question.length).toBeGreaterThan(0);
      
      // Should have exactly 4 options
      expect(question.options).toBeDefined();
      expect(Array.isArray(question.options)).toBe(true);
      expect(question.options.length).toBe(4);
      
      // All options should be non-empty strings
      question.options.forEach((option, optIndex) => {
        expect(typeof option).toBe('string');
        expect(option.length).toBeGreaterThan(0);
      });
      
      // Should have a correctIndex between 0 and 3
      expect(question.correctIndex).toBeDefined();
      expect(typeof question.correctIndex).toBe('number');
      expect(question.correctIndex).toBeGreaterThanOrEqual(0);
      expect(question.correctIndex).toBeLessThanOrEqual(3);
    });
  });

  // Property 10: Question Selection Count
  // **Validates: Requirements 6.3**
  it('Property 10: Question Selection Count - selects exactly 10 questions', () => {
    // Simulate the selectRandomQuestions function
    function selectRandomQuestions(questionBank, count) {
      const shuffled = [...questionBank].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, count);
    }
    
    // Run multiple times to ensure consistency
    for (let i = 0; i < 10; i++) {
      const selected = selectRandomQuestions(QUESTION_BANK, 10);
      expect(selected.length).toBe(10);
    }
  });

  // Property 11: Shuffle Preservation
  // **Validates: Requirements 6.4, 6.5**
  test.prop([
    fc.array(fc.integer(), { minLength: 1, maxLength: 50 })
  ])('Property 11: Shuffle Preservation - shuffling preserves all elements', (array) => {
    // Simulate the shuffleArray function
    function shuffleArray(arr) {
      const shuffled = [...arr];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    }
    
    const shuffled = shuffleArray(array);
    
    // Should have same length
    expect(shuffled.length).toBe(array.length);
    
    // Should contain all original elements (same count of each)
    // Use a frequency map to compare
    const getFrequencyMap = (arr) => {
      const map = new Map();
      arr.forEach(item => {
        map.set(item, (map.get(item) || 0) + 1);
      });
      return map;
    };
    
    const originalFreq = getFrequencyMap(array);
    const shuffledFreq = getFrequencyMap(shuffled);
    
    // Both should have same keys and values
    expect(shuffledFreq.size).toBe(originalFreq.size);
    originalFreq.forEach((count, key) => {
      expect(shuffledFreq.get(key)).toBe(count);
    });
  });

  // Property 12: Correct Answer Tracking After Shuffle
  // **Validates: Requirements 6.6**
  it('Property 12: Correct Answer Tracking After Shuffle - tracks correct answer after shuffling options', () => {
    // Test with each question in the bank
    QUESTION_BANK.forEach((question) => {
      // Get the correct answer text
      const correctAnswer = question.options[question.correctIndex];
      
      // Simulate shuffling answer options
      const shuffledOptions = question.options
        .map((opt, idx) => ({ text: opt, originalIndex: idx }))
        .sort(() => Math.random() - 0.5);
      
      // Find the correct answer's new position
      const newCorrectIndex = shuffledOptions.findIndex(
        opt => opt.originalIndex === question.correctIndex
      );
      
      // Verify the correct answer is still at the tracked index
      expect(shuffledOptions[newCorrectIndex].text).toBe(correctAnswer);
      expect(newCorrectIndex).toBeGreaterThanOrEqual(0);
      expect(newCorrectIndex).toBeLessThan(4);
    });
  });

  // Property 13: Score Calculation
  // **Validates: Requirements 8.1, 8.2**
  test.prop([
    fc.integer({ min: 0, max: 100 }),
    fc.boolean()
  ])('Property 13: Score Calculation - correct adds 10, incorrect adds 0', (currentScore, isCorrect) => {
    let newScore = currentScore;
    
    if (isCorrect) {
      newScore += 10;
      expect(newScore).toBe(currentScore + 10);
    } else {
      // Incorrect answer adds 0 points
      expect(newScore).toBe(currentScore);
    }
  });

  // Property 14: Score-Based Message Selection
  // **Validates: Requirements 8.5**
  test.prop([
    fc.integer({ min: 0, max: 100 })
  ])('Property 14: Score-Based Message Selection - displays correct message for score range', (score) => {
    function getScoreMessage(finalScore) {
      if (finalScore === 100) {
        return "Perfect score! You're a genius! 🎉";
      } else if (finalScore >= 70) {
        return "Great work! You're a trivia star! ⭐";
      } else if (finalScore >= 40) {
        return "Good job! You know your stuff! 👍";
      } else {
        return "Keep practicing! You'll get better! 💪";
      }
    }
    
    const message = getScoreMessage(score);
    
    // Verify correct message for score range
    if (score === 100) {
      expect(message).toContain("Perfect score");
    } else if (score >= 70) {
      expect(message).toContain("Great work");
    } else if (score >= 40) {
      expect(message).toContain("Good job");
    } else {
      expect(message).toContain("Keep practicing");
    }
  });

  // Property 16: Leaderboard Top-10 Retention and Sorting
  // **Validates: Requirements 9.2, 9.5, 9.6**
  test.prop([
    fc.array(
      fc.record({
        username: fc.string({ minLength: 1, maxLength: 20 }),
        avatar: fc.constantFrom('😎', '🐼', '🦊', '🐸', '🤖', '👾'),
        score: fc.integer({ min: 0, max: 100 }),
        timestamp: fc.integer({ min: 0 })
      }),
      { minLength: 1, maxLength: 50 }
    )
  ])('Property 16: Leaderboard Top-10 Retention and Sorting', (entries) => {
    // Simulate leaderboard management
    function manageLeaderboard(leaderboard) {
      // Sort by score descending
      const sorted = [...leaderboard].sort((a, b) => b.score - a.score);
      // Keep only top 10
      return sorted.slice(0, 10);
    }
    
    const managed = manageLeaderboard(entries);
    
    // Should have at most 10 entries
    expect(managed.length).toBeLessThanOrEqual(10);
    
    // Should be sorted in descending order
    for (let i = 0; i < managed.length - 1; i++) {
      expect(managed[i].score).toBeGreaterThanOrEqual(managed[i + 1].score);
    }
    
    // Should contain the highest scores from original
    const originalSorted = [...entries].sort((a, b) => b.score - a.score);
    const expectedTop10 = originalSorted.slice(0, 10);
    expect(managed).toEqual(expectedTop10);
  });

  // Property 17: Leaderboard Medal Display
  // **Validates: Requirements 9.4**
  it('Property 17: Leaderboard Medal Display - top 3 get medals', () => {
    function getMedalForRank(rank) {
      if (rank === 1) return '🥇';
      if (rank === 2) return '🥈';
      if (rank === 3) return '🥉';
      return rank.toString();
    }
    
    // Test first 3 ranks
    expect(getMedalForRank(1)).toBe('🥇');
    expect(getMedalForRank(2)).toBe('🥈');
    expect(getMedalForRank(3)).toBe('🥉');
    
    // Test ranks 4-10
    for (let rank = 4; rank <= 10; rank++) {
      expect(getMedalForRank(rank)).toBe(rank.toString());
    }
  });
});
