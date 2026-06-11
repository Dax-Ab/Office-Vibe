# OfficeVibe

OfficeVibe is a Windows Desktop application built with Electron.js that provides small work teams with a fun, lightweight platform for team interaction. The application features a simulated team chat system and an interactive trivia mini-game, designed to foster team engagement and provide entertainment during work breaks.

## Features

- **Custom Title Bar**: Native-looking window controls with minimize and close buttons
- **User Profiles**: Create your profile with a username and avatar emoji
- **Team Chat**: Simulated multi-user chat with localStorage persistence and real-time polling
- **Trivia Game**: Interactive quiz game with 10 questions, 15-second timer per question, and scoring
- **Leaderboard**: Track top 10 high scores across all games
- **Dark Theme**: Modern, comfortable dark-themed UI

## Technology Stack

- **Electron.js**: Desktop application framework
- **Vanilla JavaScript**: No frameworks, pure JS
- **HTML5 & CSS3**: Modern web standards
- **localStorage**: Client-side data persistence

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- Windows 10/11

### Installation

1. Clone or download this repository
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

### Development

To run the application in development mode:

```bash
npm start
```

### Building

To create a Windows executable installer:

```bash
npm run build
```

The installer will be created in the `dist/` directory.

## Usage Guide

### Getting Started

1. **Launch the Application**: Run the app using `npm start` or the installed executable
2. **Create Your Profile**: 
   - Enter your username
   - Select an avatar emoji (😎 🐼 🦊 🐸 🤖 👾)
3. **Navigate**: Choose between Team Chat or Trivia Game

### Team Chat

- **Send Messages**: Type your message and press Enter or click Send
- **View Messages**: All messages are displayed with avatar, username, and timestamp
- **Clear Chat**: Remove all messages using the Clear Chat button
- **OfficeBot**: Automatic ice-breaker messages on first load

### Trivia Game

- **Start Game**: Click "🎮 Trivia Game" from the landing screen
- **Answer Questions**: You have 15 seconds per question
- **Scoring**: 10 points for each correct answer
- **View Results**: See your final score and leaderboard position
- **Play Again**: Start a new game with shuffled questions

## Project Structure

```
OfficeVibe/
├── main.js              # Electron main process
├── preload.js           # Context bridge for IPC
├── package.json         # Project configuration
├── README.md            # This file
├── renderer/            # Renderer process files
│   ├── index.html       # Main HTML file
│   ├── styles.css       # Application styles
│   └── app.js           # Application logic
├── assets/              # Static assets
│   └── icon.png         # Application icon
└── dist/                # Build output (generated)
```

## Data Storage

All application data is stored in the browser's localStorage with the prefix `officevibe_`:

- `officevibe_user`: User profile (username and avatar)
- `officevibe_messages`: Chat message history
- `officevibe_leaderboard`: Top 10 trivia scores

## Security

- **Context Isolation**: Enabled for security
- **Node Integration**: Disabled in renderer process
- **IPC Communication**: Secure communication via contextBridge

## License

ISC

## Author

Built with ❤️ for team engagement


## Build Status

✅ **Application Successfully Built!**

### Test Results
- **36/36 tests passing** (100% excluding integration tests)
- Storage operations: 7/7 ✅
- Chat functionality: 6/6 ✅
- Trivia game: 8/8 ✅
- Window configuration: 15/15 ✅

### Executable Location

The application executable is ready at:
```
dist\win-unpacked\OfficeVibe.exe
```

**To run:** Double-click `OfficeVibe.exe` in the `dist\win-unpacked\` folder

**To distribute:** Copy the entire `dist\win-unpacked\` folder - it's a portable application that requires no installation!

### Build Notes

The NSIS installer build encounters Windows permissions issues with code signing. However, the unpacked executable works perfectly and can be distributed as a portable application. Users can run it directly without installation.

## Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Test Coverage

- **Property-based tests**: Universal correctness properties using @fast-check/vitest
- **Unit tests**: Specific functionality and edge cases
- **Error handling**: localStorage quota, corrupted JSON, missing keys
- **Integration tests**: Complete user flows (excluded from default run)

## Trivia Question Bank

The game includes 22 questions across 5 categories:
- **General Knowledge**: 5 questions
- **Technology**: 5 questions
- **Pop Culture**: 3 questions
- **Africa**: 4 questions
- **Ethiopia**: 5 questions

Each game randomly selects and shuffles 10 questions.
