const User = require('../models/User.model');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    try {
        const { name, email, password, role, studentId } = req.body;

        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        const user = new User({ name, email, password, role, studentId });
        await user.save();

        const payload = { id: user._id, role: user.role, name: user.name };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        console.log(`[Quizora] New user registered: ${email}`);
        res.status(201).json({
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role, studentId: user.studentId }
        });
    } catch (error) {
        console.error('[Quizora] Registration Error:', error.message);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const payload = { id: user._id, role: user.role, name: user.name };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        console.log(`[Quizora] User logged in: ${email}`);
        res.status(200).json({
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role, studentId: user.studentId }
        });
    } catch (error) {
        console.error('[Quizora] Login Error:', error.message);
        res.status(500).json({ message: 'Server error during login' });
    }
};

module.exports = { register, login };
