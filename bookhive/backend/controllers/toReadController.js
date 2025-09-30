const ToRead = require('../models/ToRead'); // make sure this is correct
const GOOGLE_BOOKS_API_KEY = process.env.GOOGLE_BOOKS_API_KEY;

exports.getToReadList = async (req, res) => {
  try {
    const userId = req.params.userId;
    console.log('Searching for userId:', `"${userId}"`);

    const list = await ToRead.findOne({ userId });
    console.log('MongoDB returned:', list);

    res.status(200).json(list || { userId, books: [] });
  } catch (err) {
    console.error('Error fetching to-read list:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.addBookToToRead = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { googleBookId, title, authors = [], thumbnail } = req.body;

    if (!googleBookId || !title) {
      return res.status(400).json({ error: 'googleBookId and title are required' });
    }

    const book = { googleBookId, title, authors, thumbnail };

    // Find or create list; prevent duplicates
    let list = await ToRead.findOne({ userId });
    if (!list) {
      list = new ToRead({ userId, books: [book] });
      await list.save();
      return res.status(201).json(list);
    }

    const exists = list.books.some(b => b.googleBookId === googleBookId);
    if (exists) {
      return res.status(200).json({ message: 'Book already in to-read list', list });
    }

    list.books.push(book);
    await list.save();
    res.status(201).json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Remove a book from the to-read list
const Notification = require('../models/Notification');

exports.removeBookFromToRead = async (req, res) => {
  try {
    const { userId, googleBookId } = req.params;

    const list = await ToRead.findOne({ userId });
    if (!list) return res.status(404).json({ error: 'User to-read list not found' });

    const bookToRemove = list.books.find(b => b.googleBookId === googleBookId);
    if (!bookToRemove) return res.status(404).json({ error: 'Book not found' });

    list.books = list.books.filter(b => b.googleBookId !== googleBookId);
    await list.save();

    // ✅ Create notification
    await Notification.create({
      userId,
      message: `Book "${bookToRemove.title}" was removed from your to-read list.`,
      type: 'info'
    });

    res.status(200).json({ message: 'Book removed', list });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};