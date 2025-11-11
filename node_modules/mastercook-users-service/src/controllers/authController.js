const authService = require('../services/authService');
const userService = require('../services/userService');
const Joi = require('joi');

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  phone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional(),
  role: Joi.string().valid('user', 'instructor').default('user')
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(6).required()
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required()
});

class AuthController {
  // Register new user
  async register(req, res) {
    try {
      const { error, value } = registerSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const result = await authService.register(value);
      
      res.status(201).json({
        message: 'User registered successfully',
        data: result,
        code: 'REGISTRATION_SUCCESS'
      });
    } catch (error) {
      console.error('Registration error:', error);
      
      if (error.message === 'User already exists with this email') {
        return res.status(409).json({
          error: 'Registration failed',
          message: error.message,
          code: 'USER_EXISTS'
        });
      }
      
      res.status(500).json({
        error: 'Registration failed',
        message: 'An error occurred during registration',
        code: 'REGISTRATION_ERROR'
      });
    }
  }

  // Login user
  async login(req, res) {
    try {
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const result = await authService.login(value.email, value.password);
      
      res.status(200).json({
        message: 'Login successful',
        data: result,
        code: 'LOGIN_SUCCESS'
      });
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.message.includes('Invalid credentials')) {
        return res.status(401).json({
          error: 'Authentication failed',
          message: 'Invalid email or password',
          code: 'INVALID_CREDENTIALS'
        });
      }
      
      if (error.message.includes('Account is temporarily locked')) {
        return res.status(423).json({
          error: 'Account locked',
          message: error.message,
          code: 'ACCOUNT_LOCKED'
        });
      }
      
      if (error.message.includes('Account is suspended')) {
        return res.status(403).json({
          error: 'Account suspended',
          message: error.message,
          code: 'ACCOUNT_SUSPENDED'
        });
      }
      
      res.status(500).json({
        error: 'Login failed',
        message: 'An error occurred during login',
        code: 'LOGIN_ERROR'
      });
    }
  }

  // Refresh token
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'Refresh token is required',
          code: 'MISSING_REFRESH_TOKEN'
        });
      }

      const result = await authService.refreshToken(refreshToken);
      
      res.status(200).json({
        message: 'Token refreshed successfully',
        data: result,
        code: 'TOKEN_REFRESH_SUCCESS'
      });
    } catch (error) {
      console.error('Token refresh error:', error);
      
      res.status(401).json({
        error: 'Token refresh failed',
        message: 'Invalid or expired refresh token',
        code: 'INVALID_REFRESH_TOKEN'
      });
    }
  }

  // Verify email
  async verifyEmail(req, res) {
    try {
      const { token } = req.query;
      
      if (!token) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'Verification token is required',
          code: 'MISSING_TOKEN'
        });
      }

      const result = await authService.verifyEmail(token);
      
      res.status(200).json({
        message: 'Email verified successfully',
        data: result,
        code: 'EMAIL_VERIFICATION_SUCCESS'
      });
    } catch (error) {
      console.error('Email verification error:', error);
      
      res.status(400).json({
        error: 'Email verification failed',
        message: 'Invalid or expired verification token',
        code: 'INVALID_VERIFICATION_TOKEN'
      });
    }
  }

  // Forgot password
  async forgotPassword(req, res) {
    try {
      const { error, value } = forgotPasswordSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const result = await authService.forgotPassword(value.email);
      
      res.status(200).json({
        message: result.message,
        code: 'FORGOT_PASSWORD_SUCCESS'
      });
    } catch (error) {
      console.error('Forgot password error:', error);
      
      res.status(500).json({
        error: 'Forgot password failed',
        message: 'An error occurred while processing your request',
        code: 'FORGOT_PASSWORD_ERROR'
      });
    }
  }

  // Reset password
  async resetPassword(req, res) {
    try {
      const { error, value } = resetPasswordSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const result = await authService.resetPassword(value.token, value.password);
      
      res.status(200).json({
        message: result.message,
        code: 'PASSWORD_RESET_SUCCESS'
      });
    } catch (error) {
      console.error('Password reset error:', error);
      
      res.status(400).json({
        error: 'Password reset failed',
        message: error.message,
        code: 'PASSWORD_RESET_ERROR'
      });
    }
  }

  // Change password
  async changePassword(req, res) {
    try {
      const { error, value } = changePasswordSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.details[0].message,
          code: 'VALIDATION_ERROR'
        });
      }

      const userId = req.headers['x-user-id'];
      const result = await authService.changePassword(
        userId,
        value.currentPassword,
        value.newPassword
      );
      
      res.status(200).json({
        message: result.message,
        code: 'PASSWORD_CHANGE_SUCCESS'
      });
    } catch (error) {
      console.error('Change password error:', error);
      
      if (error.message === 'Current password is incorrect') {
        return res.status(400).json({
          error: 'Password change failed',
          message: error.message,
          code: 'INCORRECT_CURRENT_PASSWORD'
        });
      }
      
      res.status(500).json({
        error: 'Password change failed',
        message: 'An error occurred while changing password',
        code: 'PASSWORD_CHANGE_ERROR'
      });
    }
  }

  // Logout
  async logout(req, res) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      
      const result = await authService.logout(token);
      
      res.status(200).json({
        message: result.message,
        code: 'LOGOUT_SUCCESS'
      });
    } catch (error) {
      console.error('Logout error:', error);
      
      res.status(500).json({
        error: 'Logout failed',
        message: 'An error occurred during logout',
        code: 'LOGOUT_ERROR'
      });
    }
  }
}

module.exports = new AuthController();