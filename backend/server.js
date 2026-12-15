const http = require('http');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const initAdmin = require('./config/initAdmin');

// Load environment variables from .env
dotenv.config();

// Configure port with fallback to 3000
const PORT = process.env.PORT || 3000;

// Connect to MongoDB first, then start the HTTP + Socket.IO server
const startServer = async () => {
  try {
    await connectDB();
    await initAdmin();

    const server = http.createServer(app);

    const io = new Server(server, {
      cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
        credentials: true
      }
    });

    // Authenticate every Socket.IO connection using JWT
    io.use((socket, next) => {
      const token = socket.handshake.auth && socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }
      jwt.verify(token, process.env.JWT_SECRET, (error, payload) => {
        if (error) {
          return next(new Error('Authentication error: Invalid token'));
        }
        socket.user = {
          userId: payload.userId,
          role: payload.role
        };
        next();
      });
    });

    io.on('connection', (socket) => {
      if (socket.user.role === 'admin') {
        socket.join('admins');
      } else {
        socket.join(`student_${socket.user.userId}`);
      }
    });

    app.set('io', io);

    server.listen(PORT, () => {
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
