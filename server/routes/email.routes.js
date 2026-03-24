const express = require('express');
const router = express.Router();
const { sendQuizLinkEmail, sendResultEmailController } = require('../controllers/email.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.post('/send-quiz-link', verifyToken, sendQuizLinkEmail);
router.post('/send-result', verifyToken, sendResultEmailController);

module.exports = router;
