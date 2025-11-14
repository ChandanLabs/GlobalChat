require('dotenv').config({ path: __dirname + '/.env' });
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const socketManager = require('./utils/socketManager');

const app = express();
const server = http.createServer(app);

// --- Middleware ---
// Enable CORS for all routes and origins
app.use(cors()); 
// Parse JSON bodies
app.use(express.json());

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1); // Exit process with failure
  });

// --- API Routes ---
app.use('/api/auth', require('./routes/auth'));
app.use('/api/messages', require('./routes/messages'));

// --- Health Check Route ---
app.get('/', (req, res) => {
  res.status(200).send('GlobalChat Backend is running!');
});

// --- Socket.IO Setup ---
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for simplicity in hackathon
    methods: ["GET", "POST"]
  }
});

// Delegate all socket logic to the socketManager
socketManager(io);

// --- Server Initialization ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
