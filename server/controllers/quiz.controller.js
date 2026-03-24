const Quiz = require('../models/Quiz.model');
const Question = require('../models/Question.model');
const ResponseModel = require('../models/Response.model');
const { generateToken } = require('../utils/generateLink');
const { shuffleArray } = require('../utils/shuffle');

const createQuiz = async (req, res) => {
    try {
        const facultyId = req.user.id;
        const { title, description = '', deadline, difficulty = 'medium', marksPerQuestion = 1, numQuestions = 0 } = req.body;

        if (!title || !deadline) {
            return res.status(400).json({ message: 'Title and deadline are required' });
        }

        const linkToken = generateToken();
        const totalMarks = marksPerQuestion * numQuestions;

        const quiz = new Quiz({
            title,
            description,
            facultyId,
            deadline,
            linkToken,
            difficulty,
            totalMarks,
            numQuestions
        });

        await quiz.save();
        return res.status(201).json({ message: 'Quiz created successfully', quiz });
    } catch (error) {
        console.error('[Quizora] Create Quiz Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const getMyQuizzes = async (req, res) => {
    try {
        const facultyId = req.user.id;
        const quizzes = await Quiz.find({ facultyId }).sort({ createdAt: -1 }).lean();

        for (let quiz of quizzes) {
            const responseCount = await ResponseModel.countDocuments({ quizId: quiz._id });
            quiz.responseCount = responseCount;
        }

        return res.status(200).json({ quizzes });
    } catch (error) {
        console.error('[Quizora] Get My Quizzes Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const getQuizByToken = async (req, res) => {
    try {
        const { token } = req.params;
        const quiz = await Quiz.findOne({ linkToken: token }).lean();

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        if (!quiz.isActive) {
            return res.status(403).json({ message: 'Quiz is no longer active' });
        }

        if (new Date(quiz.deadline) < new Date()) {
            return res.status(403).json({ message: 'Quiz deadline has passed' });
        }

        let questions = await Question.find({ quizId: quiz._id }).lean();
        questions = shuffleArray(questions);

        questions = questions.map(q => {
            q.options = shuffleArray(q.options);
            delete q.correctAnswer;
            return q;
        });

        return res.status(200).json({ quiz, questions });
    } catch (error) {
        console.error('[Quizora] Get Quiz By Token Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const updateQuiz = async (req, res) => {
    try {
        const quizId = req.params.id;
        const facultyId = req.user.id;
        const { title, description, deadline, isActive } = req.body;

        const quiz = await Quiz.findOne({ _id: quizId });
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (quiz.facultyId.toString() !== facultyId) {
            return res.status(403).json({ message: 'Forbidden: You do not own this quiz' });
        }

        if (title !== undefined) quiz.title = title;
        if (description !== undefined) quiz.description = description;
        if (deadline !== undefined) quiz.deadline = deadline;
        if (isActive !== undefined) quiz.isActive = isActive;

        await quiz.save();
        return res.status(200).json({ message: 'Quiz updated', quiz });
    } catch (error) {
        console.error('[Quizora] Update Quiz Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const deleteQuiz = async (req, res) => {
    try {
        const quizId = req.params.id;
        const facultyId = req.user.id;

        const quiz = await Quiz.findOne({ _id: quizId });
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (quiz.facultyId.toString() !== facultyId) {
            return res.status(403).json({ message: 'Forbidden: You do not own this quiz' });
        }

        await Quiz.deleteOne({ _id: quizId });
        await Question.deleteMany({ quizId: quizId });
        await ResponseModel.deleteMany({ quizId: quizId });

        return res.status(200).json({ message: 'Quiz and all related data deleted' });
    } catch (error) {
        console.error('[Quizora] Delete Quiz Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const getQuizById = async (req, res) => {
    try {
        const quizId = req.params.id;
        const facultyId = req.user.id;

        const quiz = await Quiz.findOne({ _id: quizId });
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (quiz.facultyId.toString() !== facultyId) {
            return res.status(403).json({ message: 'Forbidden: You do not own this quiz' });
        }

        return res.status(200).json({ quiz });
    } catch (error) {
        console.error('[Quizora] Get Quiz By ID Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

module.exports = { createQuiz, getMyQuizzes, getQuizByToken, updateQuiz, deleteQuiz, getQuizById };
