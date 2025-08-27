const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Car = require('../models/Car');
const { isAuthenticated, isNotAuthenticated } = require('../middleware/auth');
const bcrypt = require('bcryptjs')

// Home page with login form
router.get('/', isNotAuthenticated, (req, res) => {
    res.render('index', { title: 'Car Comparison - Login' });
});
``
// Login POST
router.post('/login', isNotAuthenticated, async (req, res) => {

    try {
        console.log('login attempt 1')
        const { username, password } = req.body;
        console.log(username, password)
        if (!username || !password) {
            console.log('login attempt 2 password and sername not entered')
            req.flash('error_msg', 'Please provide both username and password');
            return res.redirect('/');
        }
        console.log('creating user')

            const user = await User.findOne({ username });
            if (!user) throw new Error("User not found");
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) throw new Error("Invalid password");
            console.log('user is' , user)
        
        if (user) {
            console.log('login attempt 3 user found')
            req.session.user = {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            };
            console.log('checkinf role of user ', user.role)
            if (user.role === 'admin') {
                console.log('login attempt 4 admin found')
                res.redirect('/admin/dashboard');
            } else {
                console.log('login attempt 5 admin not found')
                res.redirect('/dashboard');
            }
        } else {
            console.log('login attempt 6 user not found')
            req.flash('error_msg', 'Invalid username or password');
            res.redirect('/');
        }
    } catch (error) {
        console.error('Login error:', error);
        req.flash('error_msg', 'An error occurred during login');
        res.redirect('/');
    }
});

// Dashboard for regular users
router.get('/dashboard', isAuthenticated, async (req, res) => {
    try {
        const cars = await Car.getAllCars();
        const brands = await Car.getDistinctBrands();
        const fuelTypes = await Car.getDistinctFuelTypes();
        
        res.render('dashboard', {
            title: 'Car Comparison Dashboard',
            cars,
            brands,
            fuelTypes,
            user: req.session.user
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        req.flash('error_msg', 'Error loading dashboard');
        res.redirect('/');
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/');
    });
});

// Car comparison page
router.get('/compare', isAuthenticated, async (req, res) => {
    try {
        const { cars } = req.query;
        let selectedCars = [];
        
        if (cars) {
            const carIds = cars.split(',').filter(id => id && id.trim() !== '');
            if (carIds.length > 0 && carIds.length <= 4) {
                selectedCars = await Car.getCarsForComparison(carIds);
            }
        }
        
        const allCars = await Car.getAllCars();
        
        res.render('compare', {
            title: 'Compare Cars',
            selectedCars,
            allCars,
            user: req.session.user
        });
    } catch (error) {
        console.error('Comparison error:', error);
        req.flash('error_msg', 'Error loading comparison data');
        res.redirect('/dashboard');
    }
});

module.exports = router;
