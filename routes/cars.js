const express = require('express');
const router = express.Router();
const Car = require('../models/Car');
const { isAuthenticated } = require('../middleware/auth');

// Get all cars with filtering
router.get('/', isAuthenticated, async (req, res) => {
    try {
        const { brand, fuel_type, search } = req.query;
        let cars = [];

        if (search) {
            cars = await Car.searchCars(search);
        } else if (brand) {
            cars = await Car.filterByBrand(brand);
        } else if (fuel_type) {
            cars = await Car.filterByFuelType(fuel_type);
        } else {
            cars = await Car.getAllCars();
        }

        const brands = await Car.getDistinctBrands();
        const fuelTypes = await Car.getDistinctFuelTypes();

        res.render('cars', {
            title: 'Browse Cars',
            cars,
            brands,
            fuelTypes,
            user: req.session.user,
            filters: { brand, fuel_type, search }
        });
    } catch (error) {
        console.error('Cars list error:', error);
        req.flash('error_msg', 'Error loading cars');
        res.redirect('/dashboard');
    }
});

// Get car details
router.get('/:id', isAuthenticated, async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) {
            console.log('error in car detail, no car')
            req.flash('error_msg', 'Car not found');
            return res.redirect('/cars');
        }

        res.render('car-detail', {
            title: `${car.brand} ${car.name}`,
            car,
            user: req.session.user
        });
    } catch (error) {
        console.error('Car detail error:', error);
        req.flash('error_msg', 'Error loading car details');
        res.redirect('/cars');
    }
});

module.exports = router;
