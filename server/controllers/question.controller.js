const Question = require('../models/Question.model');
const Quiz = require('../models/Quiz.model');

const addQuestion = async (req, res) => {
    try {
        const { quizId, text, options, correctAnswer, marks = 1, difficulty = 'medium' } = req.body;

        if (!quizId || !text || !options || !correctAnswer) {
            return res.status(400).json({ message: 'quizId, text, options, and correctAnswer are required' });
        }

        if (!Array.isArray(options) || options.length !== 4) {
            return res.status(400).json({ message: 'Options must be an array of exactly 4 strings' });
        }

        const question = new Question({
            quizId, text, options, correctAnswer, marks, difficulty
        });

        await question.save();
        return res.status(201).json({ message: 'Question added', question });
    } catch (error) {
        console.error('[Quizora] Add Question Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const addBulkQuestions = async (req, res) => {
    try {
        const { quizId, questions } = req.body;

        if (!quizId || !questions || !Array.isArray(questions)) {
            return res.status(400).json({ message: 'quizId and questions array are required' });
        }

        if (questions.length === 0) {
            return res.status(400).json({ message: 'questions array must not be empty' });
        }

        const formattedQuestions = questions.map(q => ({
            quizId,
            text: q.question || q.text,
            options: q.options,
            correctAnswer: q.correctAnswer,
            marks: q.marks || 1,
            difficulty: q.difficulty || 'medium'
        }));

        await Question.insertMany(formattedQuestions);

        const quiz = await Quiz.findById(quizId);
        if (quiz) {
            const allQ = await Question.find({ quizId });
            const newTotalMarks = allQ.reduce((sum, q) => sum + (q.marks || 1), 0);
            quiz.numQuestions = allQ.length;
            quiz.totalMarks = newTotalMarks;
            await quiz.save();
        }

        return res.status(201).json({ message: 'Questions saved', count: formattedQuestions.length });
    } catch (error) {
        console.error('[Quizora] Add Bulk Questions Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const getQuestions = async (req, res) => {
    try {
        const { quizId } = req.params;
        const questions = await Question.find({ quizId });
        return res.status(200).json({ questions });
    } catch (error) {
        console.error('[Quizora] Get Questions Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const deleteQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        await Question.deleteOne({ _id: id });
        return res.status(200).json({ message: 'Question deleted' });
    } catch (error) {
        console.error('[Quizora] Delete Question Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

module.exports = { addQuestion, addBulkQuestions, getQuestions, deleteQuestion };
