const { supabaseAdmin } = require('../config/supabase');
const { AppError } = require('../middlewares/errorHandler');

const authService = {
    // Register new user using Supabase Auth
    register: async (userData) => {
        const { email, password, firstName, lastName } = userData;

        // Create user in Supabase Auth
        const { data, error } = await supabaseAdmin.auth.admin.createUser({
            email: email.toLowerCase(),
            password,
            email_confirm: true, // Auto-confirm email in development
            user_metadata: {
                first_name: firstName,
                last_name: lastName,
                role: 'user',
            },
        });

        if (error) {
            if (error.message.includes('already registered')) {
                throw new AppError('Email already registered', 409);
            }
            throw new AppError(error.message, 400);
        }

        // The profile is automatically created via database trigger
        return {
            user: {
                id: data.user.id,
                email: data.user.email,
                firstName,
                lastName,
                role: 'user',
                createdAt: data.user.created_at,
            },
            message: 'Registration successful. Please check your email for verification.',
        };
    },

    // Login user using Supabase Auth
    login: async (email, password) => {
        const { data, error } = await supabaseAdmin.auth.signInWithPassword({
            email: email.toLowerCase(),
            password,
        });

        if (error) {
            throw new AppError('Invalid email or password', 401);
        }

        // Get user profile
        const { data: profile, error: profileError } = await supabaseAdmin
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

        if (profileError || !profile) {
            throw new AppError('User profile not found', 404);
        }

        if (!profile.is_active) {
            throw new AppError('Your account has been deactivated', 401);
        }

        return {
            user: {
                id: data.user.id,
                email: data.user.email,
                firstName: profile.first_name,
                lastName: profile.last_name,
                role: profile.role,
                avatarUrl: profile.avatar_url,
                createdAt: data.user.created_at,
            },
            session: {
                access_token: data.session.access_token,
                refresh_token: data.session.refresh_token,
                expires_at: data.session.expires_at,
            },
        };
    },

    // Get user profile
    getProfile: async (userId) => {
        const { data: user, error: userError } = await supabaseAdmin.auth.admin.getUserById(userId);

        if (userError || !user) {
            throw new AppError('User not found', 404);
        }

        const { data: profile, error: profileError } = await supabaseAdmin
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (profileError || !profile) {
            throw new AppError('Profile not found', 404);
        }

        return {
            id: user.user.id,
            email: user.user.email,
            firstName: profile.first_name,
            lastName: profile.last_name,
            role: profile.role,
            avatarUrl: profile.avatar_url,
            bio: profile.bio,
            isActive: profile.is_active,
            createdAt: user.user.created_at,
            lastSignIn: user.user.last_sign_in_at,
        };
    },

    // Update user profile
    updateProfile: async (userId, updates) => {
        const allowedUpdates = ['first_name', 'last_name', 'avatar_url', 'bio'];
        const updateData = {};

        Object.keys(updates).forEach((key) => {
            if (allowedUpdates.includes(key)) {
                updateData[key] = updates[key];
            }
        });

        if (Object.keys(updateData).length === 0) {
            throw new AppError('No valid fields to update', 400);
        }

        const { data, error } = await supabaseAdmin
            .from('profiles')
            .update(updateData)
            .eq('id', userId)
            .select()
            .single();

        if (error) {
            throw new AppError('Failed to update profile', 500);
        }

        return {
            id: data.id,
            firstName: data.first_name,
            lastName: data.last_name,
            avatarUrl: data.avatar_url,
            bio: data.bio,
            role: data.role,
        };
    },

    // Update password using Supabase Auth
    updatePassword: async (userId, newPassword) => {
        const { data, error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
            password: newPassword,
        });

        if (error) {
            throw new AppError('Failed to update password', 500);
        }

        return { message: 'Password updated successfully' };
    },

    // Refresh access token
    refreshToken: async (refreshToken) => {
        const { data, error } = await supabaseAdmin.auth.refreshSession({
            refresh_token: refreshToken,
        });

        if (error) {
            throw new AppError('Invalid refresh token', 401);
        }

        return {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_at: data.session.expires_at,
        };
    },

    // Request password reset
    requestPasswordReset: async (email) => {
        const { error } = await supabaseAdmin.auth.resetPasswordForEmail(email, {
            redirectTo: `${process.env.CLIENT_URL}/reset-password`,
        });

        if (error) {
            throw new AppError('Failed to send reset email', 500);
        }

        return { message: 'Password reset email sent' };
    },

    // Verify email with token
    verifyEmail: async (token) => {
        const { data, error } = await supabaseAdmin.auth.verifyOtp({
            token_hash: token,
            type: 'email',
        });

        if (error) {
            throw new AppError('Invalid or expired verification token', 400);
        }

        return { message: 'Email verified successfully' };
    },

    // Logout (revoke refresh token)
    logout: async (accessToken) => {
        const { error } = await supabaseAdmin.auth.signOut(accessToken);

        if (error) {
            throw new AppError('Failed to logout', 500);
        }

        return { message: 'Logged out successfully' };
    }
};

module.exports = authService;

