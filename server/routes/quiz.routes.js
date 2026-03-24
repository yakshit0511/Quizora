const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth.middleware');
const { createQuiz, getMyQuizzes, getQuizById, updateQuiz, deleteQuiz, getQuizByToken } = require('../controllers/quiz.controller');

router.post('/', verifyToken, createQuiz);
router.get('/my', verifyToken, getMyQuizzes);
router.get('/:id', verifyToken, getQuizById);
router.put('/:id', verifyToken, updateQuiz);
router.delete('/:id', verifyToken, deleteQuiz);
router.get('/token/:token', getQuizByToken);

module.exports = router;
