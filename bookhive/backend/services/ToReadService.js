// backend/services/ToReadService.js
const ToReadRepo = require('../repositories/ToReadRepository');
const CollectionRepo = require('../repositories/CollectionRepository');
const NotificationService = require('./NotificationService');
const StatusManager = require('./StatusManager');

/**
 * Service for ToRead business logic
 * Delegates database operations to ToReadRepository
 */
class ToReadService {

  /**
   * Get user's to-read list
   * @param {string} userId 
   * @returns {Promise<Object>} To-read list or empty list
   */
  async getToReadList(userId) {
    const list = await ToReadRepo.findByUserId(userId);
    return list || { userId, books: [] };
  }

  /**
   * Search books in to-read list with pagination
   * @param {string} userId 
   * @param {string} query - Search query
   * @param {number} page 
   * @param {number} limit 
   * @returns {Promise<Object>} Paginated search results
   */
  async searchToReadBooks(userId, query = '', page = 1, limit = 10) {
    const result = await ToReadRepo.searchBooks({ 
      userId, 
      query, 
      page, 
      limit 
    });

    // Format response to match controller expectations
    return {
      data: result.data,
      meta: {
        page: result.page,
        limit: result.limit,
        returned: result.data.length,
        total: result.total,
        has_next: result.hasNext,
        has_prev: result.hasPrev,
        next_page: result.hasNext ? page + 1 : null,
        prev_page: result.hasPrev ? page - 1 : null,
        q: query || undefined,
        userId,
      },
    };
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

module.exports = new ToReadService();
module.exports.ToReadService = ToReadService; // for tests/DI