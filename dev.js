const { spawn } = require('child_process');
const path = require('path');

console.log('🌾 Starting AgriVisor Development Environment');
console.log('==========================================');

// Start backend
console.log('🔧 Starting Backend...');
const backend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit',
  shell: true
});

// Wait a bit for backend to start
setTimeout(() => {
  console.log('🔧 Starting Frontend...');
  const frontend = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'frontend'),
    stdio: 'inherit',
    shell: true
  });

  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down development servers...');
    backend.kill();
    frontend.kill();
    process.exit(0);
  });

  frontend.on('close', (code) => {
    console.log(`Frontend process exited with code ${code}`);
  });
}, 3000);

backend.on('close', (code) => {
  console.log(`Backend process exited with code ${code}`);
});

console.log('✅ Development servers starting...');
console.log('🌐 Frontend: http://localhost:3000');
console.log('🔗 Backend: http://localhost:3001');
console.log('📊 Health Check: http://localhost:3001/health');
console.log('');
console.log('Press Ctrl+C to stop all servers');
