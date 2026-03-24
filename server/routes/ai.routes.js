const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth.middleware');
const { generateQuestions } = require('../controllers/ai.controller');

router.post('/generate', verifyToken, generateQuestions);

module.exports = router;
