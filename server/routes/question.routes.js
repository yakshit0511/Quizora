const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth.middleware');
const { addQuestion, addBulkQuestions, getQuestions, deleteQuestion } = require('../controllers/question.controller');

router.post('/', verifyToken, addQuestion);
router.post('/bulk', verifyToken, addBulkQuestions);
router.get('/:quizId', verifyToken, getQuestions);
router.delete('/:id', verifyToken, deleteQuestion);

module.exports = router;
