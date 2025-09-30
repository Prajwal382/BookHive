const express = require('express');
const router = express.Router();
const {
  getToReadList,
  addBookToToRead,
  removeBookFromToRead
} = require('../controllers/toReadController');

const Notification = require('../models/Notification'); // new

// Get a user’s to-read list
router.get('/:userId', getToReadList);

// Add a book (body: { googleBookId, title, authors, thumbnail })
router.post('/:userId', addBookToToRead);

// Remove a book from list
router.delete('/:userId/:googleBookId', removeBookFromToRead);

// Get notifications for a user
router.get('/:userId/notifications', async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.params.userId })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
