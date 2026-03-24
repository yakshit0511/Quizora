const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');
const { parseQuizFile } = require('../controllers/parser.controller');

router.post('/upload', verifyToken, upload.single('file'), parseQuizFile);

module.exports = router;
