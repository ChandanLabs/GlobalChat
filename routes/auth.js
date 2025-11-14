const express = require('express');
const User = require('../models/User');

const router = express.Router();

// Create user (simple login)
router.post('/login', async (req, res) => {
  try {
    const { name, language } = req.body;

    if (!name || !language) {
      return res.status(400).json({ error: 'Name and language are required' });
    }

    const user = new User({ name, language });
    await user.save();

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user._id,
        name: user.name,
        language: user.language
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user by ID
router.get('/user/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
