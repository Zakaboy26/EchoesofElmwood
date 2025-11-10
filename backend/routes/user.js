const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { invalidateToken } = require('../middleware/authMiddleware');
const fs = require('fs');
const path = require('path');

const authenticateToken = (req, res, next) => {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        req.isAdmin = decoded.isAdmin;
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Invalid token' });
    }
};

// Register a new user
router.post('/register', async (req, res) => {
    const { username, email, password, role } = req.body;

    console.log('Registration request received:', req.body); // Debug incoming request

    try {
        // Step 1: Check if email or username already exists
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            console.log('Duplicate user found:', existingUser); // Debug duplicate check
            return res.status(400).json({ message: 'Username or email already exists' });
        }

        // Step 2: Create and save the new user (password will be hashed automatically)
        const user = new User({ username, email, password, role });
        await user.save();

        console.log('New user registered successfully:', user); // Debug saved user
        res.status(201).json({ message: 'Registration successful. You can now log in.' });
    } catch (err) {
        console.error('Error during registration:', err); // Debug registration errors
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

// Login a user
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    console.log('Login request received:', { username, password }); // Debug incoming request

    try {
        const user = await User.findOne({ username });
        if (!user) {
            console.log('User not found for username:', username); // Debug missing user
            return res.status(400).json({ message: 'Invalid username or password' });
        }

        console.log('User found:', user); // Debug found user details

        // Verify the password using the schema method
        const isMatch = await user.verifyPassword(password);
        console.log('Password verification result:', isMatch); // Debug password comparison

        if (!isMatch) {
            console.log('Password mismatch for username:', username); // Debug mismatch
            return res.status(400).json({ message: 'Invalid username or password' });
        }

        // Generate a JWT token
        const payload = { userId: user.id, username: user.username, role: user.role };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

        console.log('Login successful for username:', username); // Debug successful login
        res.json({
            token,
            username: user.username,
            role: user.role,
            message: 'Login successful',
        });
    } catch (err) {
        console.error('Error during login:', err); // Debug unexpected errors
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

// Example protected route
router.get('/me', async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) {
            console.log('User not found for ID:', req.userId); // Debug missing user
            return res.status(404).json({ message: 'User not found' });
        }
        console.log('User data retrieved for /me:', user); // Debug retrieved user data
        res.json(user);
    } catch (err) {
        console.error('Error fetching user in /me:', err); // Debug errors during fetch
        res.status(500).json({ message: 'Server error.' });
    }
});

// Test MongoDB connection
router.get('/test-mongo', async (req, res) => {
    try {
        await mongoose.connection.db.admin().ping(); // Ping MongoDB to check connectivity
        console.log('MongoDB is connected'); // Debug MongoDB ping
        res.json({ message: 'MongoDB is connected!' });
    } catch (err) {
        console.error('MongoDB Connection Error:', err); // Debug connection errors
        res.status(500).json({ message: 'MongoDB connection error', error: err.message });
    }
});

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('username email avatar');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        console.error('Error fetching user profile:', err);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

// Edit username
router.put('/edit-username', authenticateToken, async (req, res) => {
    const { newUsername } = req.body;

    try {
        const existingUser = await User.findOne({ username: newUsername });
        if (existingUser) {
            return res.status(400).json({ message: 'Username already taken' });
        }

        const user = await User.findByIdAndUpdate(
            req.userId,
            { username: newUsername },
            { new: true }
        ).select('username email');

        res.json(user);
    } catch (err) {
        console.error('Error updating username:', err);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

// Edit email
router.put('/edit-email', authenticateToken, async (req, res) => {
    console.log('Edit email endpoint hit');
    const { newEmail } = req.body;

    try {
        const existingUser = await User.findOne({ email: newEmail });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already taken' });
        }

        const user = await User.findByIdAndUpdate(
            req.userId,
            { email: newEmail },
            { new: true }
        ).select('username email');

        res.json(user);
    } catch (err) {
        console.error('Error updating email:', err);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

const multer = require('multer');
const storage = multer.memoryStorage();
// Setting up the upload config
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1.5 * 1024 * 1024  
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'image/png' || file.mimetype === 'image/jpeg') {
            cb(null, true);
        } else {
            cb(null, false);
            return cb(new Error('Only PNG and JPG formats allowed!'));
        }
    }
});

// Image validation
const validateImage = (req, res, next) => {
    if (!req.file) return next();

    const sharp = require('sharp');
    sharp(req.file.buffer)
        .metadata()
        .then(metadata => {
            if (metadata.width > 1000 || metadata.height > 1000) {
                return res.status(400).json({ 
                    message: 'Image dimensions must be 1000x1000 pixels or less' 
                });
            }
            next();
        })
        .catch(err => {
            res.status(400).json({ message: 'Invalid image file' });
        });
};

// Image compression
const compressImage = async (req, res, next) => {
    if (!req.file) return next();

    try {
        const sharp = require('sharp');
        const compressed = await sharp(req.file.buffer)
            .resize(500, 500, { 
                fit: 'inside',
                withoutEnlargement: true 
            })
            .jpeg({ quality: 80 })
            .toBuffer();
        
        req.file.buffer = compressed;
        next();
    } catch (err) {
        console.error('Error compressing image:', err);
        next(err);
    }
};

//handles avatar update
router.put('/update-avatar', 
    authenticateToken, 
    upload.single('avatar'),
    validateImage,
    compressImage,
    async (req, res) => {
    // handles avatar update
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Converting to base64
        const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
        
        const user = await User.findByIdAndUpdate(
            req.userId,
            { avatar: base64Image },
            { new: true }
        ).select('username email avatar');

        res.json(user);
    } catch (err) {
        console.error('Error updating avatar:', err);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

//Adding avatar deletion endpoint
router.delete('/delete-avatar', authenticateToken, async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.userId,
            { avatar: null },
            { new: true }
        ).select('username email avatar');
        
        res.json(user);
    } catch (err) {
        console.error('Error deleting avatar:', err);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
});

// Logout user
router.post('/logout', authenticateToken, async (req, res) => {
    try {
        const authHeader = req.header('Authorization');
        if (!authHeader) {
            return res.status(400).json({ message: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        invalidateToken(token);
        return res.status(200).json({ message: 'Successfully logged out' });
    } catch (err) {
        res.status(500).json({ message: 'Server error during logout' });
    }
});

module.exports = router;

