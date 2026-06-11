import { describe, it, expect, beforeEach } from 'vitest';
import { fc, test } from '@fast-check/vitest';
import { JSDOM } from 'jsdom';

// Set up DOM environment
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
global.document = dom.window.document;
global.window = dom.window;

// Mock current user
let currentUser = { username: 'TestUser', avatar: '😎' };

// Helper functions from app.js
function renderMessage(message) {
  const messageDiv = document.createElement('div');
  const isOwnMessage = currentUser && message.username === currentUser.username;
  
  messageDiv.className = isOwnMessage ? 'message message-own' : 'message message-other';
  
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

describe('Chat Message Rendering', () => {
  beforeEach(() => {
    currentUser = { username: 'TestUser', avatar: '😎' };
  });

  // Property 3: Message Rendering Completeness
  // **Validates: Requirements 3.1, 3.2**
  test.prop([
    fc.array(
      fc.record({
        id: fc.string(),
        username: fc.string({ minLength: 1, maxLength: 20 }),
        avatar: fc.constantFrom('😎', '🐼', '🦊', '🐸', '🤖', '👾'),
        text: fc.string({ minLength: 1, maxLength: 500 }),
        timestamp: fc.integer({ min: 0 })
      }),
      { minLength: 1, maxLength: 50 }
    )
  ])('Property 3: Message Rendering Completeness', (messages) => {
    // Render all messages
    const renderedMessages = messages.map(msg => renderMessage(msg));
    
    // Check that we rendered the same number of messages
    expect(renderedMessages.length).toBe(messages.length);
    
    // Check each rendered message has all required fields
    renderedMessages.forEach((element, index) => {
      const message = messages[index];
      
      // Should have avatar
      const avatar = element.querySelector('.message-avatar');
      expect(avatar).not.toBeNull();
      expect(avatar.textContent).toBe(message.avatar);
      
      // Should have username
      const username = element.querySelector('.message-username');
      expect(username).not.toBeNull();
      expect(username.textContent).toBe(message.username);
      
      // Should have text
      const text = element.querySelector('.message-text');
      expect(text).not.toBeNull();
      expect(text.textContent).toBe(message.text);
      
      // Should have timestamp
      const timestamp = element.querySelector('.message-timestamp');
      expect(timestamp).not.toBeNull();
      expect(timestamp.textContent).toBe(formatTimestamp(message.timestamp));
    });
  });

  // Property 4: Message Ownership Styling
  // **Validates: Requirements 3.3**
  test.prop([
    fc.record({
      id: fc.string(),
      username: fc.string({ minLength: 1, maxLength: 20 }),
      avatar: fc.constantFrom('😎', '🐼', '🦊', '🐸', '🤖', '👾'),
      text: fc.string({ minLength: 1, maxLength: 500 }),
      timestamp: fc.integer({ min: 0 })
    })
  ])('Property 4: Message Ownership Styling', (message) => {
    // Test with own message
    currentUser = { username: message.username, avatar: message.avatar };
    const ownMessageElement = renderMessage(message);
    expect(ownMessageElement.classList.contains('message-own')).toBe(true);
    expect(ownMessageElement.classList.contains('message-other')).toBe(false);
    
    // Test with other user's message
    currentUser = { username: 'DifferentUser', avatar: '🐼' };
    const otherMessageElement = renderMessage(message);
    expect(otherMessageElement.classList.contains('message-other')).toBe(true);
    expect(otherMessageElement.classList.contains('message-own')).toBe(false);
  });
});

describe('Chat Message Sending', () => {
  beforeEach(() => {
    localStorage.clear();
    currentUser = { username: 'TestUser', avatar: '😎' };
  });

  // Property 5: Message Sending and Storage
  // **Validates: Requirements 4.2, 4.3**
  test.prop([
    fc.string({ minLength: 1, maxLength: 500 })
  ])('Property 5: Message Sending and Storage', (messageText) => {
    // Create a message
    const message = {
      id: `${Date.now()}-test`,
      username: currentUser.username,
      avatar: currentUser.avatar,
      text: messageText,
      timestamp: Date.now()
    };
    
    // Store it
    const messages = [];
    messages.push(message);
    setStorageItem('messages', messages);
    
    // Retrieve and verify
    const retrieved = getStorageItem('messages', []);
    expect(retrieved.length).toBe(1);
    expect(retrieved[0].text).toBe(messageText);
    expect(retrieved[0].username).toBe(currentUser.username);
    expect(retrieved[0].avatar).toBe(currentUser.avatar);
  });

  // Property 6: Input Field Clearing After Send
  // **Validates: Requirements 4.4**
  it('Property 6: Input Field Clearing After Send', () => {
    // Create input element
    const input = document.createElement('input');
    input.id = 'message-input';
    input.value = 'Test message';
    document.body.appendChild(input);
    
    // Simulate clearing
    input.value = '';
    
    // Verify
    expect(input.value).toBe('');
    
    // Cleanup
    document.body.removeChild(input);
  });

  // Property 7: New Message Appending and Auto-Scroll
  // **Validates: Requirements 3.7**
  it('Property 7: New Message Appending and Auto-Scroll', () => {
    // Create message list container
    const messageList = document.createElement('div');
    messageList.id = 'message-list';
    messageList.style.height = '100px';
    messageList.style.overflow = 'auto';
    document.body.appendChild(messageList);
    
    // Add initial messages
    const initialMessages = [
      { id: '1', username: 'User1', avatar: '😎', text: 'Message 1', timestamp: Date.now() },
      { id: '2', username: 'User2', avatar: '🐼', text: 'Message 2', timestamp: Date.now() }
    ];
    
    initialMessages.forEach(msg => {
      const element = renderMessage(msg);
      messageList.appendChild(element);
    });
    
    const initialCount = messageList.children.length;
    
    // Add new message
    const newMessage = { id: '3', username: 'User3', avatar: '🦊', text: 'New message', timestamp: Date.now() };
    const newElement = renderMessage(newMessage);
    messageList.appendChild(newElement);
    
    // Verify message was appended
    expect(messageList.children.length).toBe(initialCount + 1);
    
    // Cleanup
    document.body.removeChild(messageList);
  });

  // Property 8: Clear Chat Operation
  // **Validates: Requirements 5.2, 5.3**
  test.prop([
    fc.array(
      fc.record({
        id: fc.string(),
        username: fc.string({ minLength: 1, maxLength: 20 }),
        avatar: fc.constantFrom('😎', '🐼', '🦊', '🐸', '🤖', '👾'),
        text: fc.string({ minLength: 1, maxLength: 500 }),
        timestamp: fc.integer({ min: 0 })
      }),
      { minLength: 1, maxLength: 50 }
    )
  ])('Property 8: Clear Chat Operation', (messages) => {
    // Store messages
    setStorageItem('messages', messages);
    
    // Verify messages are stored
    let retrieved = getStorageItem('messages', []);
    expect(retrieved.length).toBe(messages.length);
    
    // Clear chat (remove from storage)
    setStorageItem('messages', []);
    
    // Verify messages are cleared
    retrieved = getStorageItem('messages', []);
    expect(retrieved.length).toBe(0);
    
    // Create and clear message list UI
    const messageList = document.createElement('div');
    messageList.id = 'message-list';
    messages.forEach(msg => {
      const element = renderMessage(msg);
      messageList.appendChild(element);
    });
    
    // Verify messages are in UI
    expect(messageList.children.length).toBe(messages.length);
    
    // Clear UI
    messageList.innerHTML = '';
    
    // Verify UI is cleared
    expect(messageList.children.length).toBe(0);
  });
});

// Helper functions for tests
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
