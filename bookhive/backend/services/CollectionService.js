// backend/services/CollectionService.js
const CollectionRepo = require('../repositories/CollectionRepository');
const StatusManager = require('./StatusManager');
const NotificationService = require('./NotificationService');

/**
 * Service for Collection business logic
 * Delegates database operations to CollectionRepository
 */
class CollectionService {

  /**
   * Get user's collection list
   * @param {string} userId 
   * @returns {Promise<Object>} Collection or empty collection
   */
  async getCollectionsList(userId) {
    const list = await CollectionRepo.findByUserId(userId);
    return list || { userId, books: [] };
  }

  /**
   * Validate required book fields
   */
  validateBookData(googleBookId, title) {
    if (!googleBookId || !title) {
      throw new Error('googleBookId and title are required');
    }
  }

  /**
   * Add a book to user's collection
   * @param {string} userId 
   * @param {Object} bookData - Book information
   * @returns {Promise<Object>} Updated collection
   */
  async addBookToCollections(userId, bookData) {
    const { googleBookId, title, authors = [], thumbnail, categories = [] } = bookData;

    // Validate required fields
    this.validateBookData(googleBookId, title);

    // Check if book already exists
    const exists = await CollectionRepo.bookExists(userId, googleBookId);
    if (exists) {
      // Return existing collection without error
      return this.getCollectionsList(userId);
    }

    // Add book to collection
    const collection = await CollectionRepo.addBook(userId, { 
      googleBookId, 
      title, 
      authors, 
      thumbnail, 
      categories 
    });

    // Notify user
    await NotificationService.createBookAddedToCollectionNotification(userId, title);

    return collection;
  }

}

module.exports = new CollectionService();
module.exports.CollectionService = CollectionService; // for tests/DI