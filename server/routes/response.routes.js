const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth.middleware');
const { submitResponse, getQuizResponses, getMyResponse, getQuizStats } = require('../controllers/response.controller');

router.post('/submit', submitResponse);
router.get('/quiz/:quizId', verifyToken, getQuizResponses);
router.get('/my/:quizId', verifyToken, getMyResponse);
router.get('/stats/:quizId', verifyToken, getQuizStats);

module.exports = router;
