const mongoose = require('mongoose');

// Car Schema
const carSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true, min: 1900, max: new Date().getFullYear() + 1 },
    price: { type: Number, required: true, min: 0 },
    on_road_price: { type: Number, required: true, min: 0 },
    power_hp: { type: Number, required: true, min: 0 },
    fuel_type: {
        type: String,
        required: true,
        enum: ['petrol', 'diesel', 'EV', 'hybrid', 'Petrol', 'Diesel', 'Hybrid', 'CNG']
    },
    transmission: {
        type: String,   
        required: true,
        enum: ['manual', 'automatic', 'CVT', 'DCT', 'Manual', 'Automatic']
    },
    mileage_kmpl: { type: Number, min: 0 },
    engine_cc: { type: Number, min: 0 },
    seating_capacity: { type: Number, min: 2, max: 10 },
    image_url: { type: String, trim: true },
    battery_capacity_kWh: { type: Number, min: 0 },
    range_km: { type: Number, min: 0 },
    tyre_size: { type: String, trim: true },
    description: { type: String, trim: true }
}, { timestamps: true });

// Index for faster searches
carSchema.index({ brand: 1, fuel_type: 1, price: 1 });

// --- Static methods ---

// Create a new car
carSchema.statics.createCar = function(carData) {
    return this.create(carData);
};

// Get all cars, newest first
carSchema.statics.getAllCars = function() {
    return this.find({}).sort({ createdAt: -1 });
};

// Filter by brand
carSchema.statics.filterByBrand = function(brand) {
    return this.find({ brand: { $regex: brand, $options: 'i' } }).sort({ createdAt: -1 });
};

// Filter by fuel type
carSchema.statics.filterByFuelType = function(fuelType) {
    return this.find({ fuel_type: fuelType }).sort({ createdAt: -1 });
};

// Get distinct brands
carSchema.statics.getDistinctBrands = function() {
    return this.distinct('brand');
};

// Get distinct fuel types
carSchema.statics.getDistinctFuelTypes = function() {
    return this.distinct('fuel_type');
};

// Update car
carSchema.statics.updateCar = function(id, updateData) {
    return this.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
};

// Delete car
carSchema.statics.deleteCar = function(id) {
    return this.findByIdAndDelete(id);
};

// Search cars by text
carSchema.statics.searchCars = function(searchTerm) {
    const regex = new RegExp(searchTerm, 'i');
    return this.find({
        $or: [
            { name: regex },
            { brand: regex },
            { model: regex },
            { description: regex }
        ]
    }).sort({ createdAt: -1 });
};

// Get cars for comparison by array of IDs
carSchema.statics.getCarsForComparison = function(carIds) {
    return this.find({ _id: { $in: carIds } });
};


const Car = mongoose.model('Car', carSchema);
module.exports = Car;
