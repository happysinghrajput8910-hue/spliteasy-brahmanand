
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// User Registration
router.post('/register', async (req, res) => {
try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
    return res.status(400).json({
        success: false,
        message: 'Please provide name, email and password.'
    });
    }

    if (password.length < 6) {
    return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.'
    });
    }

    const existingUser = await User.findOne({
    email: email.trim().toLowerCase()
    });

    if (existingUser) {
    return res.status(400).json({
        success: false,
        message: 'User with this email already exists.'
    });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: hashedPassword
    });

    res.status(201).json({
    success: true,
    message: 'Registration successful.',
    user: {
        id: user._id,
        name: user.name,
        email: user.email
    }
    });

} catch (error) {
    console.error('Registration Error:', error);

    res.status(500).json({
    success: false,
    message: 'Registration failed.'
    });
}
});

// User Login
router.post('/login', async (req, res) => {
try {
    const { email, password } = req.body;

    if (!email || !password) {
    return res.status(400).json({
        success: false,
        message: 'Please provide email and password.'
    });
    }

    const user = await User.findOne({
    email: email.trim().toLowerCase()
    });

    if (!user) {
    return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
    });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
    return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
    });
    }

    const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
    );

    res.status(200).json({
    success: true,
    message: 'Login successful.',
    token,
    user: {
        id: user._id,
        name: user.name,
        email: user.email
    }
    });

} catch (error) {
    console.error('Login Error:', error);

    res.status(500).json({
    success: false,
    message: 'Login failed.'
    });
}
});

module.exports = router;
