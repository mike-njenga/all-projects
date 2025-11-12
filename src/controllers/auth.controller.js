const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

const AuthController = {
    //Register new user
    register: asyncHandler(async (req, res) => {
        const result = await authService.register(req.body);
        res.status(201).json({ message: 'User registered successfully', data: result });       
    }),

    //Login user
    login: asyncHandler(async (req, res) => {
        const {email, password} = req.body;
        const result = await authService.login(email, password);
        res.status(200).json({ message: 'User logged in successfully', data: result });
    }),

    //Get user profile
    getProfile: asyncHandler(async (req, res) => {
        const result = await authService.getProfile(req.user.id);
        res.status(200).json({ message: 'User profile fetched successfully', data: result });
    }),

    //Update user profile
    updateProfile: asyncHandler(async (req, res) => {
        const { firstName, lastName, avatarUrl, bio } = req.body;
        const updates = {};
        if (firstName !== undefined) updates.first_name = firstName;
        if (lastName !== undefined) updates.last_name = lastName;
        if (avatarUrl !== undefined) updates.avatar_url = avatarUrl;
        if (bio !== undefined) updates.bio = bio;
        
        const result = await authService.updateProfile(req.user.id, updates);
        res.status(200).json({ message: 'User profile updated successfully', data: result });
    }),

    //Update user password
    updatePassword: asyncHandler(async (req, res) => {
        const { newPassword } = req.body;
        const result = await authService.updatePassword(req.user.id, newPassword);
        res.status(200).json({ message: 'User password updated successfully', data: result });
    }),

    // refresh token
    refresh: asyncHandler(async (req, res) => {
        const { refreshToken } = req.body;
        const result = await authService.refreshToken(refreshToken);
        res.status(200).json({ message: 'Token refreshed successfully', data: result });
    }),

    //Request password reset
    requestPasswordReset: asyncHandler(async (req, res) => {
        const { email } = req.body;
        const result = await authService.requestPasswordReset(email);
        res.status(200).json({ message: 'Password reset request sent successfully', data: result });
    }),

    //Logout user
    logout: asyncHandler(async (req, res) => {
        const token = req.headers.authorization?.split(' ')[1];
        const result = await authService.logout(token);
        res.status(200).json({ message: 'User logged out successfully', data: result });
    }),
}

module.exports = AuthController;

