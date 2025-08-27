const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// User Schema
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// Static method to find by username
userSchema.statics.findByUsername = function(username) {
    return this.findOne({ username });
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email });
};

// Static method to get all users
userSchema.statics.getAllUsers = function() {
    return this.find({}).sort({ createdAt: -1 });
};

// Static method to update user
userSchema.statics.updateUser = function(id, updateData) {
    return this.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
};

// Static method to update password
userSchema.statics.updatePassword = function(id, newPassword) {
    return this.findByIdAndUpdate(id, { password: newPassword }, { new: true });
};

// Static method to delete user
userSchema.statics.deleteUser = function(id) {
    return this.findByIdAndDelete(id);
};

// Static method to authenticate user
userSchema.statics.authenticate = async function(username, password) {
    const user = await this.findOne({ username });
    if (!user) return null;
    
    const isMatch = await user.comparePassword(password);
    return isMatch ? user : null;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
