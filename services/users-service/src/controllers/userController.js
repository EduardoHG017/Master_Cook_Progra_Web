const userService = require('../services/userService');
const Joi = require('joi');

// Validation schemas
const updateProfileSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).optional(),
  lastName: Joi.string().min(2).max(50).optional(),
  phone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional().allow(''),
  bio: Joi.string().max(500).optional().allow(''),
  avatarUrl: Joi.string().uri().optional().allow(''),
  preferences: Joi.object({
    notifications: Joi.object({
      email: Joi.boolean().optional(),
      sms: Joi.boolean().optional(),
      push: Joi.boolean().optional()
    }).optional(),
    language: Joi.string().valid('en', 'es').optional(),
    timezone: Joi.string().optional()
  }).optional()
});

const searchUsersSchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(50).optional(),
  search: Joi.string().max(100).optional(),
  role: Joi.string().valid('user', 'instructor', 'admin').optional(),
  status: Joi.string().valid('active', 'inactive', 'suspended', 'pending').optional(),
  sortBy: Joi.string().valid('createdAt', 'firstName', 'lastName', 'email', 'lastLogin').optional(),
  sortOrder: Joi.string().valid('ASC', 'DESC').optional()
});

const updateUserStatusSchema = Joi.object({
  status: Joi.string().valid('active', 'inactive', 'suspended', 'pending').required()
});

const updateUserRoleSchema = Joi.object({
  role: Joi.string().valid('user', 'instructor', 'admin').required()
});

const bulkUpdateSchema = Joi.object({
  userIds: Joi.array().items(Joi.string().uuid()).min(1).required(),
  updateData: Joi.object({
    status: Joi.string().valid('active', 'inactive', 'suspended', 'pending').optional(),
    role: Joi.string().valid('user', 'instructor', 'admin').optional()
  }).or('status', 'role').required()
});

class UserController {
  // Get current user profile
  async getProfile(req, res) {
    try {
      const userId = req.headers['x-user-id'];
      
      if (!userId) {
        return res.status(400).json({
          error: 'Bad request',
          message: 'User ID is required',
          code: 'MISSING_USER_ID'
        });
      }

      const user = await userService.getUserProfile(userId);
      
      res.status(200).json({
        message: 'Profile retrieved successfully',
        data: user,
        code: 'PROFILE_SUCCESS'
      });
    } catch (error) {
      console.error('Get profile error:', error);
      
      if (error.message === 'User not found') {
        return res.status(404).json({
          error: 'User not found',
          message: error.message,
          code: 'USER_NOT_FOUND'
        });
      }
      
      res.status(500).json({
        error: 'Profile retrieval failed',
        message: 'An error occurred while retrieving profile',
        code: 'PROFILE_ERROR'
      });
    }
  }

  // Update user profile
  async updateProfile(req, res) {
    try {
      const { error, value } = updateProfileSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const userId = req.headers['x-user-id'];
      const updatedUser = await userService.updateUserProfile(userId, value);
      
      res.status(200).json({
        message: 'Profile updated successfully',
        data: updatedUser,
        code: 'PROFILE_UPDATE_SUCCESS'
      });
    } catch (error) {
      console.error('Update profile error:', error);
      
      if (error.message === 'User not found') {
        return res.status(404).json({
          error: 'User not found',
          message: error.message,
          code: 'USER_NOT_FOUND'
        });
      }
      
      res.status(500).json({
        error: 'Profile update failed',
        message: 'An error occurred while updating profile',
        code: 'PROFILE_UPDATE_ERROR'
      });
    }
  }

  // Delete user account
  async deleteAccount(req, res) {
    try {
      const userId = req.headers['x-user-id'];
      
      const result = await userService.deleteUserAccount(userId);
      
      res.status(200).json({
        message: result.message,
        code: 'ACCOUNT_DELETE_SUCCESS'
      });
    } catch (error) {
      console.error('Delete account error:', error);
      
      if (error.message === 'User not found') {
        return res.status(404).json({
          error: 'User not found',
          message: error.message,
          code: 'USER_NOT_FOUND'
        });
      }
      
      res.status(500).json({
        error: 'Account deletion failed',
        message: 'An error occurred while deleting account',
        code: 'ACCOUNT_DELETE_ERROR'
      });
    }
  }

  // Get user by ID (admin function)
  async getUserById(req, res) {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'User ID is required',
          code: 'MISSING_USER_ID'
        });
      }

      const user = await userService.getUserProfile(id);
      
      res.status(200).json({
        message: 'User retrieved successfully',
        data: user,
        code: 'USER_SUCCESS'
      });
    } catch (error) {
      console.error('Get user by ID error:', error);
      
      if (error.message === 'User not found') {
        return res.status(404).json({
          error: 'User not found',
          message: error.message,
          code: 'USER_NOT_FOUND'
        });
      }
      
      res.status(500).json({
        error: 'User retrieval failed',
        message: 'An error occurred while retrieving user',
        code: 'USER_ERROR'
      });
    }
  }

  // Search users (admin function)
  async searchUsers(req, res) {
    try {
      const { error, value } = searchUsersSchema.validate(req.query);
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const result = await userService.searchUsers(value);
      
      res.status(200).json({
        message: 'Users retrieved successfully',
        data: result,
        code: 'USERS_SEARCH_SUCCESS'
      });
    } catch (error) {
      console.error('Search users error:', error);
      
      res.status(500).json({
        error: 'User search failed',
        message: 'An error occurred while searching users',
        code: 'USERS_SEARCH_ERROR'
      });
    }
  }

  // Update user status (admin function)
  async updateUserStatus(req, res) {
    try {
      const { id } = req.params;
      const { error, value } = updateUserStatusSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const updatedUser = await userService.updateUserStatus(id, value.status);
      
      res.status(200).json({
        message: 'User status updated successfully',
        data: updatedUser,
        code: 'USER_STATUS_UPDATE_SUCCESS'
      });
    } catch (error) {
      console.error('Update user status error:', error);
      
      if (error.message === 'User not found') {
        return res.status(404).json({
          error: 'User not found',
          message: error.message,
          code: 'USER_NOT_FOUND'
        });
      }
      
      res.status(500).json({
        error: 'User status update failed',
        message: 'An error occurred while updating user status',
        code: 'USER_STATUS_UPDATE_ERROR'
      });
    }
  }

  // Update user role (admin function)
  async updateUserRole(req, res) {
    try {
      const { id } = req.params;
      const { error, value } = updateUserRoleSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const updatedUser = await userService.updateUserRole(id, value.role);
      
      res.status(200).json({
        message: 'User role updated successfully',
        data: updatedUser,
        code: 'USER_ROLE_UPDATE_SUCCESS'
      });
    } catch (error) {
      console.error('Update user role error:', error);
      
      if (error.message === 'User not found') {
        return res.status(404).json({
          error: 'User not found',
          message: error.message,
          code: 'USER_NOT_FOUND'
        });
      }
      
      res.status(500).json({
        error: 'User role update failed',
        message: 'An error occurred while updating user role',
        code: 'USER_ROLE_UPDATE_ERROR'
      });
    }
  }

  // Get user statistics (admin function)
  async getUserStatistics(req, res) {
    try {
      const statistics = await userService.getUserStatistics();
      
      res.status(200).json({
        message: 'User statistics retrieved successfully',
        data: statistics,
        code: 'USER_STATISTICS_SUCCESS'
      });
    } catch (error) {
      console.error('Get user statistics error:', error);
      
      res.status(500).json({
        error: 'User statistics retrieval failed',
        message: 'An error occurred while retrieving user statistics',
        code: 'USER_STATISTICS_ERROR'
      });
    }
  }

  // Bulk update users (admin function)
  async bulkUpdateUsers(req, res) {
    try {
      const { error, value } = bulkUpdateSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const result = await userService.bulkUpdateUsers(value.userIds, value.updateData);
      
      res.status(200).json({
        message: result.message,
        data: { updatedCount: result.updatedCount },
        code: 'BULK_UPDATE_SUCCESS'
      });
    } catch (error) {
      console.error('Bulk update users error:', error);
      
      res.status(500).json({
        error: 'Bulk update failed',
        message: 'An error occurred while updating users',
        code: 'BULK_UPDATE_ERROR'
      });
    }
  }
}

module.exports = new UserController();