const dotenv = require('dotenv');
const app = require('./app');
const connectDB = require('./config/db');
const initAdmin = require('./config/initAdmin');

// Load environment variables from .env
dotenv.config();

// Configure port with fallback to 3000
const PORT = process.env.PORT || 3000;

// Connect to MongoDB first, then start the Express server
const startServer = async () => {
  try {
    await connectDB();
    await initAdmin();

    const server = app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });

    // Handle server startup errors (e.g. port already in use)
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Please use another port or stop the conflicting process.`);
      } else {
        console.error('Server startup error:', error.message);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
