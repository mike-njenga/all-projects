const express = require('express');
const authController = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const{
    registerSchema,
    loginSchema,
    updatePasswordSchema,
    updateProfileSchema,
    requestPasswordResetSchema,
    refreshTokenSchema,
} = require('../validators/auth.validator');

const router = express.Router();

// Public routes
router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh',validate(refreshTokenSchema), authController.refresh);
router.post('/forgot-password', validate(updatePasswordSchema), authController.requestPasswordReset);

// Protected routes
router.use(protect);
router.get('/profile', authController.getProfile);
router.patch('/profile', validate(updateProfileSchema), authController.updateProfile);
router.patch('/password', validate(updatePasswordSchema), authController.updatePassword); 
router.post('/logout', authController.logout);

module.exports = router;