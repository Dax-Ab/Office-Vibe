// ============================================================================
// Trivia Question Bank
// ============================================================================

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

// ============================================================================
// Storage Utility Functions
// ============================================================================

/**
 * Retrieves an item from localStorage with error handling
 * @param {string} key - The key to retrieve (without prefix)
 * @param {*} defaultValue - Default value if key doesn't exist or error occurs
 * @returns {*} The parsed value or default value
 */
function getStorageItem(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(`officevibe_${key}`);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return defaultValue;
  }
}

/**
 * Stores an item in localStorage with error handling
 * @param {string} key - The key to store (without prefix)
 * @param {*} value - The value to store (will be JSON stringified)
 */
function setStorageItem(key, value) {
  try {
    localStorage.setItem(`officevibe_${key}`, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key}:`, error);
    // Handle quota exceeded error
    if (error.name === 'QuotaExceededError') {
      alert('Storage quota exceeded. Please clear some data.');
    }
  }
}

// ============================================================================
// Application State
// ============================================================================

let currentScreen = 'landing'; // 'landing', 'chat', 'trivia'
let currentUser = null;
let chatPollingInterval = null;

// ============================================================================
// Initialization
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  console.log('OfficeVibe application loaded');
  
  // Initialize custom title bar controls
  initTitleBar();
  
  // Initialize landing screen
  initLandingScreen();
  
  // Additional initialization will be added in subsequent tasks
});

// ============================================================================
// Custom Title Bar Controls
// ============================================================================

function initTitleBar() {
  const minimizeBtn = document.getElementById('minimize-btn');
  const closeBtn = document.getElementById('close-btn');
  
  if (minimizeBtn && window.electronAPI) {
    minimizeBtn.addEventListener('click', () => {
      window.electronAPI.minimize();
    });
  }
  
  if (closeBtn && window.electronAPI) {
    closeBtn.addEventListener('click', () => {
      window.electronAPI.close();
    });
  }
}

// ============================================================================
// Landing Screen
// ============================================================================

const AVATAR_OPTIONS = ['😎', '🐼', '🦊', '🐸', '🤖', '👾'];
let selectedAvatar = null;

function initLandingScreen() {
  const avatarGrid = document.getElementById('avatar-grid');
  const usernameInput = document.getElementById('username-input');
  const chatBtn = document.getElementById('chat-btn');
  const triviaBtn = document.getElementById('trivia-btn');
  
  // Create avatar buttons
  AVATAR_OPTIONS.forEach(emoji => {
    const button = document.createElement('button');
    button.className = 'avatar-btn';
    button.textContent = emoji;
    button.dataset.avatar = emoji;
    
    // Add click handler for avatar selection
    button.addEventListener('click', () => {
      selectAvatar(emoji);
    });
    
    avatarGrid.appendChild(button);
  });
  
  // Load existing profile
  loadUserProfile();
  
  // Add username input handler
  usernameInput.addEventListener('input', () => {
    saveUserProfile();
    updateNavigationButtons();
  });
  
  // Add navigation button handlers
  chatBtn.addEventListener('click', () => {
    if (isProfileComplete()) {
      navigateToScreen('chat');
    }
  });
  
  triviaBtn.addEventListener('click', () => {
    if (isProfileComplete()) {
      navigateToScreen('trivia');
    }
  });
}

function selectAvatar(emoji) {
  selectedAvatar = emoji;
  
  // Update visual selection
  const avatarButtons = document.querySelectorAll('.avatar-btn');
  avatarButtons.forEach(btn => {
    if (btn.dataset.avatar === emoji) {
      btn.classList.add('selected');
    } else {
      btn.classList.remove('selected');
    }
  });
  
  // Save profile
  saveUserProfile();
  updateNavigationButtons();
}

function loadUserProfile() {
  const profile = getStorageItem('user');
  if (profile) {
    // Set username
    const usernameInput = document.getElementById('username-input');
    usernameInput.value = profile.username || '';
    
    // Set avatar
    if (profile.avatar) {
      selectAvatar(profile.avatar);
    }
    
    // Update current user
    currentUser = profile;
  }
  
  updateNavigationButtons();
}

function saveUserProfile() {
  const usernameInput = document.getElementById('username-input');
  const username = usernameInput.value.trim();
  
  if (username && selectedAvatar) {
    const profile = {
      username: username,
      avatar: selectedAvatar
    };
    
    setStorageItem('user', profile);
    currentUser = profile;
  }
}

function isProfileComplete() {
  const usernameInput = document.getElementById('username-input');
  const username = usernameInput.value.trim();
  return username.length > 0 && selectedAvatar !== null;
}

function updateNavigationButtons() {
  const chatBtn = document.getElementById('chat-btn');
  const triviaBtn = document.getElementById('trivia-btn');
  const isComplete = isProfileComplete();
  
  chatBtn.disabled = !isComplete;
  triviaBtn.disabled = !isComplete;
}

function navigateToScreen(screenName) {
  // Hide all screens
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.add('hidden');
  });
  
  // Show target screen
  const targetScreen = document.getElementById(`${screenName}-screen`);
  if (targetScreen) {
    targetScreen.classList.remove('hidden');
    currentScreen = screenName;
    
    // Initialize screen-specific logic
    if (screenName === 'chat') {
      initChatScreen();
    } else if (screenName === 'trivia') {
      initTriviaScreen();
    }
  }
}

// ============================================================================
// Team Chat
// ============================================================================

function initChatScreen() {
  // Load and display messages
  loadAndDisplayMessages();
  
  // Set up message sending
  setupMessageSending();
  
  // Set up chat management
  setupChatManagement();
  
  // Start polling for new messages
  startMessagePolling();
  
  console.log('Chat screen initialized');
}

function setupChatManagement() {
  const clearChatBtn = document.getElementById('clear-chat');
  const backBtn = document.getElementById('back-from-chat');
  
  // Clear chat handler
  clearChatBtn.addEventListener('click', () => {
    clearChat();
  });
  
  // Back button handler
  backBtn.addEventListener('click', () => {
    navigateBackFromChat();
  });
}

function clearChat() {
  // Remove all messages from localStorage
  setStorageItem('messages', []);
  
  // Clear message list UI
  const messageList = document.getElementById('message-list');
  messageList.innerHTML = '';
}

function navigateBackFromChat() {
  // Stop polling
  stopMessagePolling();
  
  // Navigate to landing screen
  navigateToScreen('landing');
}

function startMessagePolling() {
  // Clear any existing polling interval
  if (chatPollingInterval) {
    clearInterval(chatPollingInterval);
  }
  
  // Get current message count
  let lastMessageCount = getStorageItem('messages', []).length;
  
  // Poll every 1.5 seconds
  chatPollingInterval = setInterval(() => {
    const messages = getStorageItem('messages', []);
    
    // Check if new messages were added
    if (messages.length > lastMessageCount) {
      // Get new messages
      const newMessages = messages.slice(lastMessageCount);
      
      // Render new messages
      const messageList = document.getElementById('message-list');
      newMessages.forEach(message => {
        const messageElement = renderMessage(message);
        messageList.appendChild(messageElement);
      });
      
      // Auto-scroll to bottom
      scrollToBottom();
      
      // Update last message count
      lastMessageCount = messages.length;
    }
  }, 1500);
}

function stopMessagePolling() {
  if (chatPollingInterval) {
    clearInterval(chatPollingInterval);
    chatPollingInterval = null;
  }
}

function setupMessageSending() {
  const messageInput = document.getElementById('message-input');
  const sendBtn = document.getElementById('send-btn');
  
  // Send button click handler
  sendBtn.addEventListener('click', () => {
    sendMessage();
  });
  
  // Enter key handler
  messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });
}

function sendMessage() {
  const messageInput = document.getElementById('message-input');
  const text = messageInput.value.trim();
  
  // Prevent sending empty messages
  if (!text || !currentUser) {
    return;
  }
  
  // Create message object
  const message = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    username: currentUser.username,
    avatar: currentUser.avatar,
    text: text,
    timestamp: Date.now()
  };
  
  // Add to storage
  const messages = getStorageItem('messages', []);
  messages.push(message);
  setStorageItem('messages', messages);
  
  // Render new message immediately
  const messageList = document.getElementById('message-list');
  const messageElement = renderMessage(message);
  messageList.appendChild(messageElement);
  
  // Clear input field
  messageInput.value = '';
  
  // Auto-scroll to bottom
  scrollToBottom();
}

function loadAndDisplayMessages() {
  let messages = getStorageItem('messages', []);
  
  // Check if this is the first load (no messages)
  if (messages.length === 0) {
    // Add OfficeBot ice-breaker messages
    const iceBreakers = [
      "Welcome to OfficeVibe! Share something interesting about your day!",
      "What's everyone working on today? 🚀",
      "Coffee break time! ☕ What's your favorite way to recharge?"
    ];
    
    iceBreakers.forEach((text, index) => {
      const message = {
        id: `officebot-${Date.now()}-${index}`,
        username: 'OfficeBot',
        avatar: '🤖',
        text: text,
        timestamp: Date.now() + index
      };
      messages.push(message);
    });
    
    // Save ice-breaker messages
    setStorageItem('messages', messages);
  }
  
  const messageList = document.getElementById('message-list');
  
  // Clear existing messages
  messageList.innerHTML = '';
  
  // Render all messages
  messages.forEach(message => {
    const messageElement = renderMessage(message);
    messageList.appendChild(messageElement);
  });
  
  // Auto-scroll to bottom
  scrollToBottom();
}

function scrollToBottom() {
  const messageList = document.getElementById('message-list');
  messageList.scrollTop = messageList.scrollHeight;
}

function renderMessage(message) {
  const messageDiv = document.createElement('div');
  const isOwnMessage = currentUser && message.username === currentUser.username;
  
  messageDiv.className = isOwnMessage ? 'message message-own' : 'message message-other';
  
  // Create message structure
  const avatarSpan = document.createElement('span');
  avatarSpan.className = 'message-avatar';
  avatarSpan.textContent = message.avatar;
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  
  const headerDiv = document.createElement('div');
  headerDiv.className = 'message-header';
  
  const usernameSpan = document.createElement('span');
  usernameSpan.className = 'message-username';
  usernameSpan.textContent = message.username;
  
  const timestampSpan = document.createElement('span');
  timestampSpan.className = 'message-timestamp';
  timestampSpan.textContent = formatTimestamp(message.timestamp);
  
  headerDiv.appendChild(usernameSpan);
  headerDiv.appendChild(timestampSpan);
  
  const textDiv = document.createElement('div');
  textDiv.className = 'message-text';
  textDiv.textContent = message.text;
  
  contentDiv.appendChild(headerDiv);
  contentDiv.appendChild(textDiv);
  
  if (!isOwnMessage) {
    messageDiv.appendChild(avatarSpan);
  }
  messageDiv.appendChild(contentDiv);
  if (isOwnMessage) {
    messageDiv.appendChild(avatarSpan);
  }
  
  return messageDiv;
}

function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

// ============================================================================
// Trivia Game
// ============================================================================

let gameState = {
  state: 'playing', // 'playing' or 'results'
  currentQuestionIndex: 0,
  score: 0,
  selectedQuestions: [],
  timerInterval: null,
  timeRemaining: 15,
  answersDisabled: false
};

function initTriviaScreen() {
  // Start a new game
  startNewGame();
  
  console.log('Trivia screen initialized');
}

function startNewGame() {
  // Reset game state
  gameState = {
    state: 'playing',
    currentQuestionIndex: 0,
    score: 0,
    selectedQuestions: [],
    timerInterval: null,
    timeRemaining: 15,
    answersDisabled: false
  };
  
  // Randomly select 10 questions
  gameState.selectedQuestions = selectRandomQuestions(QUESTION_BANK, 10);
  
  // Shuffle the selected questions
  gameState.selectedQuestions = shuffleArray(gameState.selectedQuestions);
  
  // Show playing state
  showTriviaState('playing');
  
  // Display first question
  displayQuestion();
}

function selectRandomQuestions(questionBank, count) {
  const shuffled = shuffleArray([...questionBank]);
  return shuffled.slice(0, count);
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function displayQuestion() {
  const question = gameState.selectedQuestions[gameState.currentQuestionIndex];
  
  // Shuffle answer options
  const shuffledOptions = shuffleArray(question.options.map((opt, idx) => ({ text: opt, originalIndex: idx })));
  
  // Track correct answer's new position
  const correctAnswerIndex = shuffledOptions.findIndex(opt => opt.originalIndex === question.correctIndex);
  gameState.correctAnswerIndex = correctAnswerIndex;
  
  // Update question number display
  document.getElementById('question-num').textContent = gameState.currentQuestionIndex + 1;
  document.getElementById('current-score').textContent = gameState.score;
  
  // Update question text
  document.getElementById('question-text').textContent = question.question;
  
  // Render answer buttons
  const answerOptions = document.getElementById('answer-options');
  answerOptions.innerHTML = '';
  
  shuffledOptions.forEach((option, index) => {
    const button = document.createElement('button');
    button.className = 'answer-btn';
    button.textContent = option.text;
    button.dataset.index = index;
    
    // Add click handler
    button.addEventListener('click', () => {
      handleAnswerSelection(parseInt(button.dataset.index));
    });
    
    answerOptions.appendChild(button);
  });
  
  // Reset answers disabled state
  gameState.answersDisabled = false;
  
  // Start timer
  startTimer();
}

function startTimer() {
  // Clear any existing timer
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
  }
  
  // Reset time remaining
  gameState.timeRemaining = 15;
  const startTime = Date.now();
  const duration = 15000; // 15 seconds in milliseconds
  
  // Update timer bar immediately
  updateTimerBar(1);
  
  // Update every 100ms for smooth animation
  gameState.timerInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, duration - elapsed);
    const progress = remaining / duration;
    
    gameState.timeRemaining = remaining / 1000;
    
    // Update timer bar
    updateTimerBar(progress);
    
    // Check if time is up
    if (remaining <= 0) {
      clearInterval(gameState.timerInterval);
      handleTimerExpiration();
    }
  }, 100);
}

function updateTimerBar(progress) {
  const timerBar = document.getElementById('timer-bar');
  timerBar.style.width = `${progress * 100}%`;
  
  // Change color based on time remaining
  timerBar.classList.remove('timer-green', 'timer-yellow', 'timer-red');
  
  if (progress > 0.66) {
    timerBar.classList.add('timer-green');
  } else if (progress > 0.33) {
    timerBar.classList.add('timer-yellow');
  } else {
    timerBar.classList.add('timer-red');
  }
}

function stopTimer() {
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
  }
}

function handleTimerExpiration() {
  // Disable answer buttons
  gameState.answersDisabled = true;
  const answerButtons = document.querySelectorAll('.answer-btn');
  answerButtons.forEach(btn => {
    btn.disabled = true;
  });
  
  // Add 0 points to score (no change)
  
  // Move to next question after a brief pause
  setTimeout(() => {
    proceedToNextQuestion();
  }, 1000);
}

function proceedToNextQuestion() {
  gameState.currentQuestionIndex++;
  
  if (gameState.currentQuestionIndex < gameState.selectedQuestions.length) {
    // Display next question
    displayQuestion();
  } else {
    // Game complete, show results
    showResults();
  }
}

function handleAnswerSelection(selectedIndex) {
  // Prevent multiple selections
  if (gameState.answersDisabled) {
    return;
  }
  
  // Stop timer
  stopTimer();
  
  // Disable all answer buttons
  gameState.answersDisabled = true;
  const answerButtons = document.querySelectorAll('.answer-btn');
  answerButtons.forEach(btn => {
    btn.disabled = true;
  });
  
  // Check if answer is correct
  const isCorrect = selectedIndex === gameState.correctAnswerIndex;
  
  // Show visual feedback
  answerButtons[selectedIndex].classList.add(isCorrect ? 'correct' : 'incorrect');
  
  // Highlight correct answer if user selected wrong
  if (!isCorrect) {
    answerButtons[gameState.correctAnswerIndex].classList.add('correct');
  }
  
  // Update score
  if (isCorrect) {
    gameState.score += 10;
    document.getElementById('current-score').textContent = gameState.score;
  }
  
  // Wait 1.5 seconds before proceeding
  setTimeout(() => {
    proceedToNextQuestion();
  }, 1500);
}

function showTriviaState(state) {
  const playingDiv = document.getElementById('trivia-playing');
  const resultsDiv = document.getElementById('trivia-results');
  
  if (state === 'playing') {
    playingDiv.classList.remove('hidden');
    resultsDiv.classList.add('hidden');
  } else if (state === 'results') {
    playingDiv.classList.add('hidden');
    resultsDiv.classList.remove('hidden');
  }
}

// ============================================================================
// Trivia Game Results and Leaderboard
// ============================================================================

function showResults() {
  // Save score to leaderboard
  saveScoreToLeaderboard();
  
  // Display final score
  document.getElementById('final-score-value').textContent = gameState.score;
  
  // Display score-based message
  const scoreMessage = getScoreMessage(gameState.score);
  document.getElementById('score-message').textContent = scoreMessage;
  
  // Display leaderboard
  displayLeaderboard();
  
  // Show results state
  showTriviaState('results');
  
  // Set up result buttons
  setupResultButtons();
}

function getScoreMessage(score) {
  if (score === 100) {
    return "Perfect score! You're a genius! 🎉";
  } else if (score >= 70) {
    return "Great work! You're a trivia star! ⭐";
  } else if (score >= 40) {
    return "Good job! You know your stuff! 👍";
  } else {
    return "Keep practicing! You'll get better! 💪";
  }
}

function saveScoreToLeaderboard() {
  if (!currentUser) {
    return;
  }
  
  // Create leaderboard entry
  const entry = {
    username: currentUser.username,
    avatar: currentUser.avatar,
    score: gameState.score,
    timestamp: Date.now()
  };
  
  // Get existing leaderboard
  let leaderboard = getStorageItem('leaderboard', []);
  
  // Add new entry
  leaderboard.push(entry);
  
  // Sort by score descending
  leaderboard.sort((a, b) => b.score - a.score);
  
  // Keep only top 10
  leaderboard = leaderboard.slice(0, 10);
  
  // Save back to storage
  setStorageItem('leaderboard', leaderboard);
}

function displayLeaderboard() {
  const leaderboard = getStorageItem('leaderboard', []);
  const leaderboardList = document.getElementById('leaderboard-list');
  
  // Clear existing entries
  leaderboardList.innerHTML = '';
  
  // Render each entry
  leaderboard.forEach((entry, index) => {
    const rank = index + 1;
    const entryDiv = document.createElement('div');
    entryDiv.className = 'leaderboard-entry';
    
    // Rank with medal for top 3
    const rankSpan = document.createElement('span');
    rankSpan.className = 'leaderboard-rank';
    rankSpan.textContent = getMedalForRank(rank);
    
    // Avatar
    const avatarSpan = document.createElement('span');
    avatarSpan.className = 'leaderboard-avatar';
    avatarSpan.textContent = entry.avatar;
    
    // Username
    const usernameSpan = document.createElement('span');
    usernameSpan.className = 'leaderboard-username';
    usernameSpan.textContent = entry.username;
    
    // Score
    const scoreSpan = document.createElement('span');
    scoreSpan.className = 'leaderboard-score';
    scoreSpan.textContent = entry.score;
    
    // Append all elements
    entryDiv.appendChild(rankSpan);
    entryDiv.appendChild(avatarSpan);
    entryDiv.appendChild(usernameSpan);
    entryDiv.appendChild(scoreSpan);
    
    leaderboardList.appendChild(entryDiv);
  });
  
  // Show message if leaderboard is empty
  if (leaderboard.length === 0) {
    leaderboardList.innerHTML = '<p style="text-align: center; color: var(--text-muted);">No scores yet. Be the first!</p>';
  }
}

function getMedalForRank(rank) {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return rank.toString();
}

function setupResultButtons() {
  const playAgainBtn = document.getElementById('play-again-btn');
  const backBtn = document.getElementById('back-from-trivia');
  
  // Remove existing listeners by cloning and replacing
  const newPlayAgainBtn = playAgainBtn.cloneNode(true);
  playAgainBtn.parentNode.replaceChild(newPlayAgainBtn, playAgainBtn);
  
  const newBackBtn = backBtn.cloneNode(true);
  backBtn.parentNode.replaceChild(newBackBtn, backBtn);
  
  // Add new listeners
  newPlayAgainBtn.addEventListener('click', () => {
    startNewGame();
  });
  
  newBackBtn.addEventListener('click', () => {
    navigateToScreen('landing');
  });
}
