import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

describe('Integration Tests - Complete User Flows', () => {
  let dom;
  let window;
  let document;
  let localStorage;

  beforeEach(async () => {
    // Read the HTML file
    const html = fs.readFileSync(
      path.resolve(__dirname, '../renderer/index.html'),
      'utf-8'
    );

    // Create a new JSDOM instance
    dom = new JSDOM(html, {
      url: 'http://localhost',
      runScripts: 'dangerously',
      resources: 'usable',
    });

    window = dom.window;
    document = window.document;
    localStorage = window.localStorage;

    // Mock electronAPI
    window.electronAPI = {
      minimize: vi.fn(),
      close: vi.fn(),
    };

    // Clear localStorage
    localStorage.clear();

    // Load the app.js script content
    const appJs = fs.readFileSync(
      path.resolve(__dirname, '../renderer/app.js'),
      'utf-8'
    );

    // Execute the script in the JSDOM context
    const scriptEl = document.createElement('script');
    scriptEl.textContent = appJs;
    document.body.appendChild(scriptEl);

    // Trigger DOMContentLoaded and wait for initialization
    const event = new window.Event('DOMContentLoaded');
    document.dispatchEvent(event);
    
    // Wait for avatar buttons to be created
    await new Promise(resolve => setTimeout(resolve, 100));
  });

  it('should complete profile creation → chat → send message → back to landing flow', async () => {
    // Step 1: Create profile
    const usernameInput = document.getElementById('username-input');
    const avatarButtons = document.querySelectorAll('.avatar-btn');
    const chatBtn = document.getElementById('chat-btn');

    // Enter username
    usernameInput.value = 'TestUser';
    usernameInput.dispatchEvent(new window.Event('input'));

    // Select avatar
    avatarButtons[0].click();

    // Verify profile is saved
    const savedProfile = JSON.parse(localStorage.getItem('officevibe_user'));
    expect(savedProfile).toEqual({
      username: 'TestUser',
      avatar: avatarButtons[0].textContent,
    });

    // Verify chat button is enabled
    expect(chatBtn.disabled).toBe(false);

    // Step 2: Navigate to chat
    chatBtn.click();

    // Verify chat screen is visible
    const chatScreen = document.getElementById('chat-screen');
    const landingScreen = document.getElementById('landing-screen');
    expect(chatScreen.classList.contains('hidden')).toBe(false);
    expect(landingScreen.classList.contains('hidden')).toBe(true);

    // Verify ice-breaker messages are present
    const messages = JSON.parse(localStorage.getItem('officevibe_messages'));
    expect(messages.length).toBeGreaterThan(0);
    expect(messages[0].username).toBe('OfficeBot');

    // Step 3: Send a message
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');

    messageInput.value = 'Hello team!';
    sendBtn.click();

    // Verify message is saved
    const updatedMessages = JSON.parse(localStorage.getItem('officevibe_messages'));
    const lastMessage = updatedMessages[updatedMessages.length - 1];
    expect(lastMessage.username).toBe('TestUser');
    expect(lastMessage.text).toBe('Hello team!');

    // Verify input is cleared
    expect(messageInput.value).toBe('');

    // Step 4: Navigate back to landing
    const backBtn = document.getElementById('back-from-chat');
    backBtn.click();

    // Verify landing screen is visible
    expect(landingScreen.classList.contains('hidden')).toBe(false);
    expect(chatScreen.classList.contains('hidden')).toBe(true);
  });

  it('should complete profile creation → trivia game → complete game → view leaderboard → back to landing flow', async () => {
    // Step 1: Create profile
    const usernameInput = document.getElementById('username-input');
    const avatarButtons = document.querySelectorAll('.avatar-btn');
    const triviaBtn = document.getElementById('trivia-btn');

    usernameInput.value = 'TriviaPlayer';
    usernameInput.dispatchEvent(new window.Event('input'));
    avatarButtons[1].click();

    // Step 2: Navigate to trivia game
    triviaBtn.click();

    const triviaScreen = document.getElementById('trivia-screen');
    const landingScreen = document.getElementById('landing-screen');
    expect(triviaScreen.classList.contains('hidden')).toBe(false);
    expect(landingScreen.classList.contains('hidden')).toBe(true);

    // Verify game is in playing state
    const playingDiv = document.getElementById('trivia-playing');
    expect(playingDiv.classList.contains('hidden')).toBe(false);

    // Step 3: Answer all 10 questions (simulate)
    // Note: This is a simplified simulation since the actual game has timers
    // In a real test, we would need to mock timers and answer each question

    // For this test, we'll directly call the showResults function
    // by simulating game completion
    const showResultsScript = `
      gameState.currentQuestionIndex = 10;
      gameState.score = 80;
      showResults();
    `;
    const scriptEl = document.createElement('script');
    scriptEl.textContent = showResultsScript;
    document.body.appendChild(scriptEl);

    // Step 4: Verify results screen is shown
    const resultsDiv = document.getElementById('trivia-results');
    expect(resultsDiv.classList.contains('hidden')).toBe(false);

    // Verify score is displayed
    const finalScore = document.getElementById('final-score-value');
    expect(finalScore.textContent).toBe('80');

    // Verify leaderboard entry is saved
    const leaderboard = JSON.parse(localStorage.getItem('officevibe_leaderboard'));
    expect(leaderboard.length).toBeGreaterThan(0);
    expect(leaderboard[0].username).toBe('TriviaPlayer');
    expect(leaderboard[0].score).toBe(80);

    // Step 5: Navigate back to landing
    const backBtn = document.getElementById('back-from-trivia');
    backBtn.click();

    expect(landingScreen.classList.contains('hidden')).toBe(false);
    expect(triviaScreen.classList.contains('hidden')).toBe(true);
  });

  it('should clear chat functionality', async () => {
    // Setup: Create profile and navigate to chat
    const usernameInput = document.getElementById('username-input');
    const avatarButtons = document.querySelectorAll('.avatar-btn');
    const chatBtn = document.getElementById('chat-btn');

    usernameInput.value = 'TestUser';
    usernameInput.dispatchEvent(new window.Event('input'));
    avatarButtons[0].click();
    chatBtn.click();

    // Verify messages exist
    let messages = JSON.parse(localStorage.getItem('officevibe_messages'));
    expect(messages.length).toBeGreaterThan(0);

    // Clear chat
    const clearChatBtn = document.getElementById('clear-chat');
    clearChatBtn.click();

    // Verify messages are cleared
    messages = JSON.parse(localStorage.getItem('officevibe_messages'));
    expect(messages).toEqual([]);

    // Verify message list UI is cleared
    const messageList = document.getElementById('message-list');
    expect(messageList.children.length).toBe(0);
  });

  it('should handle play again functionality', async () => {
    // Setup: Create profile and navigate to trivia
    const usernameInput = document.getElementById('username-input');
    const avatarButtons = document.querySelectorAll('.avatar-btn');
    const triviaBtn = document.getElementById('trivia-btn');

    usernameInput.value = 'Player';
    usernameInput.dispatchEvent(new window.Event('input'));
    avatarButtons[0].click();
    triviaBtn.click();

    // Simulate game completion
    const completeGameScript = `
      gameState.currentQuestionIndex = 10;
      gameState.score = 60;
      showResults();
    `;
    let scriptEl = document.createElement('script');
    scriptEl.textContent = completeGameScript;
    document.body.appendChild(scriptEl);

    // Verify results are shown
    const resultsDiv = document.getElementById('trivia-results');
    expect(resultsDiv.classList.contains('hidden')).toBe(false);

    // Click play again
    const playAgainBtn = document.getElementById('play-again-btn');
    playAgainBtn.click();

    // Verify game restarted (playing state shown)
    const playingDiv = document.getElementById('trivia-playing');
    expect(playingDiv.classList.contains('hidden')).toBe(false);
    expect(resultsDiv.classList.contains('hidden')).toBe(true);

    // Verify game state is reset
    const questionNum = document.getElementById('question-num');
    const currentScore = document.getElementById('current-score');
    expect(questionNum.textContent).toBe('1');
    expect(currentScore.textContent).toBe('0');
  });
});
