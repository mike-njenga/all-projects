const app = require('./src/app');
const config = require('./src/config');

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

// Start server
const server = app.listen(config.port, () => {
  console.log(`
    ╔══════════════════════════════════════════╗
    ║  Task Management System API              ║
    ║  Environment: ${config.env.padEnd(28)}║
    ║  Port: ${config.port.toString().padEnd(35)}║
    ║  API Version: ${config.apiVersion.padEnd(28)}║
    ╚══════════════════════════════════════════╝
  `);
  console.log(`Server running at: http://localhost:${config.port}`);
  console.log(`Health check: http://localhost:${config.port}/health`);
  console.log(`API Base URL: http://localhost:${config.port}/api/${config.apiVersion}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    console.log('💥 Process terminated!');
  });
});

