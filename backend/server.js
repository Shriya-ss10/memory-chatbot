require('dotenv').config();

const express = require('express');
const cors = require('cors');

const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const chatRoutes = require('./routes/chatRoutes');
const conversationRoutes = require('./routes/conversationRoutes');
const messageRoutes = require('./routes/messageRoutes');
const memoryRoutes = require('./routes/memoryRoutes');

const app = express();

app.use(cors());

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: {
    error: 'Too many chat requests. Please try again later.',
  },
});

app.use(express.json({
  limit: '100kb',
}));

app.use('/chat', chatLimiter, chatRoutes);
app.use('/conversations', conversationRoutes);
app.use('/conversations', messageRoutes);
app.use('/memories', memoryRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'AI Memory Chatbot backend is running',
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});