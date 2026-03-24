const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth.middleware');
const { exportResults } = require('../controllers/export.controller');

router.get('/:quizId', verifyToken, exportResults);

module.exports = router;
