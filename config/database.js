const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');


// MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/car-comparison';

// Connect to MongoDB
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

// Handle connection events
db.on('error', (err) => {
    console.error('MongoDB connection error:', err);
});

db.once('open', async () => {
    console.log('Connected to MongoDB successfully');
    
    // Check if admin user exists, if not create one
    try {
        const User = require('../models/User');
        const adminExists = await User.findOne({ role: 'admin' });
        
        if (!adminExists) {
            
            await User.create({
                username: 'admin',
                email: 'admin@carcomparison.com',
                password: 'admin123',
                role: 'admin'
            });
            
            console.log('Default admin user created (username: admin, password: admin123)');
        }
    } catch (error) {
        console.error('Error creating default admin user:', error);
    }
});

module.exports = db;
