const express = require('express');
const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');

const router = express.Router();

// Authentication routes (public)
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshToken);
router.get('/verify-email', authController.verifyEmail);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Protected routes (require authentication)
router.use(authMiddleware); // All routes below require authentication

// User profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.delete('/profile', userController.deleteAccount);
router.post('/change-password', authController.changePassword);
router.post('/logout', authController.logout);

// Admin routes (require admin role)
router.use('/admin', adminMiddleware); // All admin routes require admin role

// Admin user management
router.get('/admin/users', userController.searchUsers);
router.get('/admin/users/statistics', userController.getUserStatistics);
router.get('/admin/users/:id', userController.getUserById);
router.put('/admin/users/:id/status', userController.updateUserStatus);
router.put('/admin/users/:id/role', userController.updateUserRole);
router.put('/admin/users/bulk', userController.bulkUpdateUsers);

module.exports = router;