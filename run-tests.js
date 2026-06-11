// Simple script to run tests programmatically
const { spawn } = require('child_process');

const testProcess = spawn('npx', ['vitest', 'run'], {
  stdio: 'inherit',
  shell: true
});

testProcess.on('exit', (code) => {
  process.exit(code);
});
