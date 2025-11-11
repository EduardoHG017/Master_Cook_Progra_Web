const User = require('../models/User');
const { Op } = require('sequelize');

class UserService {
  // Get user profile
  async getUserProfile(userId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }
      return user.toJSON();
    } catch (error) {
      throw error;
    }
  }

  // Update user profile
  async updateUserProfile(userId, updateData) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Remove fields that shouldn't be updated via this method
      const allowedFields = [
        'firstName', 'lastName', 'phone', 'bio', 'avatarUrl', 'preferences'
      ];
      
      const filteredData = {};
      Object.keys(updateData).forEach(key => {
        if (allowedFields.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      await user.update(filteredData);
      return user.toJSON();
    } catch (error) {
      throw error;
    }
  }

  // Delete user account
  async deleteUserAccount(userId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Soft delete (paranoid: true in model)
      await user.destroy();
      return { message: 'Account deleted successfully' };
    } catch (error) {
      throw error;
    }
  }

  // Get user by email
  async getUserByEmail(email) {
    try {
      const user = await User.findOne({ where: { email } });
      if (!user) {
        throw new Error('User not found');
      }
      return user.toJSON();
    } catch (error) {
      throw error;
    }
  }

  // Search users (admin function)
  async searchUsers(query = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        role,
        status,
        sortBy = 'createdAt',
        sortOrder = 'DESC'
      } = query;

      const offset = (page - 1) * limit;
      const where = {};

      // Add search filter
      if (search) {
        where[Op.or] = [
          { firstName: { [Op.like]: `%${search}%` } },
          { lastName: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } }
        ];
      }

      // Add role filter
      if (role && ['user', 'instructor', 'admin'].includes(role)) {
        where.role = role;
      }

      // Add status filter
      if (status && ['active', 'inactive', 'suspended', 'pending'].includes(status)) {
        where.status = status;
      }

      const { count, rows } = await User.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset,
        order: [[sortBy, sortOrder]],
        attributes: { exclude: ['password', 'emailVerificationToken', 'passwordResetToken'] }
      });

      return {
        users: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      };
    } catch (error) {
      throw error;
    }
  }

  // Update user status (admin function)
  async updateUserStatus(userId, status) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      if (!['active', 'inactive', 'suspended', 'pending'].includes(status)) {
        throw new Error('Invalid status value');
      }

      await user.update({ status });
      return user.toJSON();
    } catch (error) {
      throw error;
    }
  }

  // Update user role (admin function)
  async updateUserRole(userId, role) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      if (!['user', 'instructor', 'admin'].includes(role)) {
        throw new Error('Invalid role value');
      }

      await user.update({ role });
      return user.toJSON();
    } catch (error) {
      throw error;
    }
  }

  // Get user statistics (admin function)
  async getUserStatistics() {
    try {
      const totalUsers = await User.count();
      const activeUsers = await User.count({ where: { status: 'active' } });
      const pendingUsers = await User.count({ where: { status: 'pending' } });
      const suspendedUsers = await User.count({ where: { status: 'suspended' } });
      
      const usersByRole = await User.findAll({
        attributes: ['role', [User.sequelize.fn('COUNT', 'role'), 'count']],
        group: 'role'
      });

      const recentUsers = await User.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'firstName', 'lastName', 'email', 'createdAt', 'status']
      });

      return {
        totalUsers,
        activeUsers,
        pendingUsers,
        suspendedUsers,
        usersByRole: usersByRole.map(row => ({
          role: row.role,
          count: row.getDataValue('count')
        })),
        recentUsers
      };
    } catch (error) {
      throw error;
    }
  }

  // Check if user exists
  async userExists(email) {
    try {
      const user = await User.findOne({ where: { email } });
      return !!user;
    } catch (error) {
      throw error;
    }
  }

  // Bulk operations (admin function)
  async bulkUpdateUsers(userIds, updateData) {
    try {
      const allowedFields = ['status', 'role'];
      const filteredData = {};
      
      Object.keys(updateData).forEach(key => {
        if (allowedFields.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      const [updatedRowsCount] = await User.update(filteredData, {
        where: { id: { [Op.in]: userIds } }
      });

      return {
        message: `${updatedRowsCount} users updated successfully`,
        updatedCount: updatedRowsCount
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new UserService();