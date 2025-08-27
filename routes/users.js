const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { isAuthenticated } = require('../middleware/auth');

// User profile page
router.get('/profile', isAuthenticated, async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id);
        console.log('User data:', user);
        res.render('profile', {
            title: 'User Profile',
            user: req.session.user,
            userData: usere
        });
    } catch (error) {
        console.error('Profile error:', error);
        req.flash('error_msg', 'Error loading profile');
        res.redirect('/dashboard');
    }
});

// Update profile
router.put('/profile', isAuthenticated, async (req, res) => {
    try {
        const { username, email } = req.body;
        
        if (!username || !email) {
            req.flash('error_msg', 'Username and email are required');
            return res.redirect('/users/profile');
        }

        await User.updateUser(req.session.user.id, { username, email });
        
        // Update session
        req.session.user.username = username;
        req.session.user.email = email;
        
        req.flash('success_msg', 'Profile updated successfully');
        res.redirect('/users/profile');
    } catch (error) {
        console.error('Update profile error:', error);
        req.flash('error_msg', 'Error updating profile');
        res.redirect('/users/profile');
    }
});

// Change password
router.put('/password', isAuthenticated, async (req, res) => {
    try {
        const { current_password, new_password, confirm_password } = req.body;
        
        if (!current_password || !new_password || !confirm_password) {
            req.flash('error_msg', 'All password fields are required');
            return res.redirect('/users/profile');
        }

        if (new_password !== confirm_password) {
            req.flash('error_msg', 'New passwords do not match');
            return res.redirect('/users/profile');
        }

        if (new_password.length < 6) {
            req.flash('error_msg', 'Password must be at least 6 characters long');
            return res.redirect('/users/profile');
        }

        // Verify current password
        const user = await User.findById(req.session.user.id);
        const bcrypt = require('bcryptjs');
        
        if (!bcrypt.compareSync(current_password, user.password)) {
            req.flash('error_msg', 'Current password is incorrect');
            return res.redirect('/users/profile');
        }

        await User.updatePassword(req.session.user.id, new_password);
        req.flash('success_msg', 'Password changed successfully');
        res.redirect('/users/profile');
    } catch (error) {
        console.error('Change password error:', error);
        req.flash('error_msg', 'Error changing password');
        res.redirect('/users/profile');
    }
});

module.exports = router;
