const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Token Blacklist
const tokenBlacklist = new Set();

// Middleware: Authenticate and Verify JWT Token
const authenticateToken = (req, res, next) => {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
        return res.status(401).json({ status: 'error', message: 'No token, authorization denied' });
    }

    const token = authHeader.split(' ')[1];

    if (tokenBlacklist.has(token)) {
        return res.status(403).json({ status: 'error', message: 'Token has been invalidated. Please log in again.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(403).json({ status: 'error', message: 'Token expired. Please log in again.' });
        }
        return res.status(403).json({ status: 'error', message: 'Invalid token.' });
    }
};

// Middleware: Check if the User is an Admin
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ status: 'error', message: 'Access denied. Admins only.' });
    }
    next();
};

// Function to Invalidate Token
const invalidateToken = (token) => {
    tokenBlacklist.add(token);
    setTimeout(() => tokenBlacklist.delete(token), 60 * 60 * 1000); // 1-hour expiration
};

// Routes

// Register a new user
router.post('/register', async (req, res) => {
    const { username, email, password, role } = req.body;

    try {
        if (!username || !email || !password || !role) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if the email or username is already registered
        let user = await User.findOne({ $or: [{ email }, { username }] });
        if (user) {
            return res.status(400).json({ message: 'Email or username already registered' });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create a new user
        user = new User({ username, email, password: hashedPassword, role });
        await user.save();

        res.status(201).json({ message: 'Registration successful. You can now log in.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

// Login a user
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        if (!username || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if the username exists in the database
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: 'Invalid username or password' });
        }

        // Compare the password with the hashed password in the database
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid username or password' });
        }

        // Generate a JWT token
        const payload = { userId: user.id, role: user.role, username: user.username };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.json({ token, message: 'Login successful' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

// Logout user
router.post('/logout', authenticateToken, (req, res) => {
    try {
        const authHeader = req.header('Authorization');
        if (!authHeader) {
            return res.status(400).json({ message: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        invalidateToken(token);
        return res.status(200).json({ message: 'Successfully logged out' });
    } catch (err) {
        console.error('Error during logout:', err);
        return res.status(500).json({ message: 'Server error during logout' });
    }
});


// Protected route to fetch user profile
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('username email');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user); // Return the user's details
    } catch (err) {
        console.error('Error fetching user profile:', err);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

// Admin dashboard route
router.get('/admin/dashboard', authenticateToken, isAdmin, (req, res) => {
    res.json({ message: 'Welcome to the Admin Dashboard' });
});

// User dashboard route
router.get('/user/dashboard', authenticateToken, (req, res) => {
    res.json({ message: `Welcome to the User Dashboard, ${req.user.username}` });
});

module.exports = {
    router,
    authenticateToken,
    isAdmin,
    invalidateToken,
};
