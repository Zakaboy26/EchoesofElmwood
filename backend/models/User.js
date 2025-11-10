const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'], // Only "user" or "admin"
        default: 'user' // Default to 'user' if not specified
    },
    avatar: {
        type: String,  
        default: ''
    }
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next(); // Skip hashing if the password hasn't been modified
    }
    try {
        const saltRounds = 10; // Number of salt rounds for bcrypt
        this.password = await bcrypt.hash(this.password, saltRounds); // Hash the password
        next();
    } catch (error) {
        console.error('Error hashing password:', error);
        next(error);
    }
});

// Add a method to verify passwords
UserSchema.methods.verifyPassword = async function (password) {
    try {
        return await bcrypt.compare(password, this.password); // Compare hashed passwords
    } catch (error) {
        console.error('Error verifying password:', error);
        return false;
    }
};

module.exports = mongoose.model('User', UserSchema);
