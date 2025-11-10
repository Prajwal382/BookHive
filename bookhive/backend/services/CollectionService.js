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

}

module.exports = new CollectionService();
module.exports.CollectionService = CollectionService; // for tests/DI