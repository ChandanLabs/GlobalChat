const express = require('express');
const Message = require('../models/Message');

const router = express.Router();

// Get all messages (with limit for recent history)
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50; // Default to 50 recent messages
    const messages = await Message.find()
      .populate('sender', 'name language status')
      .sort({ timestamp: -1 }) // Most recent first
      .limit(limit)
      .sort({ timestamp: 1 }); // Then sort ascending for display
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a new message
router.post('/', async (req, res) => {
  try {
    const { sender, content, originalContent, language } = req.body;

    const message = new Message({
      sender,
      content,
      originalContent,
      language
    });

    await message.save();
    await message.populate('sender', 'name language');

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
