const ResponseModel = require('../models/Response.model');
const Quiz = require('../models/Quiz.model');
const Question = require('../models/Question.model');

const submitResponse = async (req, res) => {
    try {
        const { quizId, studentName, studentEmail, studentUserId = '', answers = {}, warnings = 0 } = req.body;

        if (!quizId || !studentName || !studentEmail) {
            return res.status(400).json({ message: 'quizId, studentName, and studentEmail are required' });
        }

        const emailFormatted = studentEmail.toLowerCase().trim();

        // Check if submit attempt is a duplicate string matching
        const existing = await ResponseModel.findOne({ quizId, studentEmail: emailFormatted });
        if (existing) {
            return res.status(400).json({ message: 'You have already submitted this quiz' });
        }

        const quiz = await Quiz.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (!quiz.isActive) {
            return res.status(403).json({ message: 'Quiz is no longer active' });
        }

        if (new Date(quiz.deadline) < new Date()) {
            return res.status(403).json({ message: 'Quiz deadline has passed' });
        }

        const questions = await Question.find({ quizId });

        let score = 0;
        let correct = 0;
        let wrong = 0;
        let totalMarks = quiz.totalMarks || 0;

        for (let q of questions) {
            const qIdStr = q._id.toString();
            if (answers[qIdStr] === q.correctAnswer) {
                score += (q.marks || 1);
                correct += 1;
            } else {
                wrong += 1;
            }
        }

        const responseDoc = new ResponseModel({
            quizId,
            studentName,
            studentEmail: emailFormatted,
            studentUserId,
            answers,
            score,
            totalMarks,
            correct,
            wrong,
            warnings
        });

        await responseDoc.save();

        return res.status(200).json({
            message: 'Quiz submitted successfully',
            score,
            totalMarks,
            correct,
            wrong,
            warnings
        });
    } catch (error) {
        console.error('[Quizora] Submit Response Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const getQuizResponses = async (req, res) => {
    try {
        const { quizId } = req.params;
        const facultyId = req.user.id;

        const quiz = await Quiz.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (quiz.facultyId.toString() !== facultyId) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const responses = await ResponseModel.find({ quizId }).sort({ submittedAt: -1 });
        return res.status(200).json({ responses, count: responses.length });
    } catch (error) {
        console.error('[Quizora] Get Quiz Responses Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const getMyResponse = async (req, res) => {
    try {
        const { quizId } = req.params;
        const { email } = req.query;

        if (!email) return res.status(400).json({ message: 'student email query parameter is required' });

        const response = await ResponseModel.findOne({ quizId, studentEmail: email.toLowerCase().trim() });
        if (!response) {
            return res.status(404).json({ message: 'No response found' });
        }

        return res.status(200).json({ response });
    } catch (error) {
        console.error('[Quizora] Get My Response Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

const getQuizStats = async (req, res) => {
    try {
        const { quizId } = req.params;
        const responses = await ResponseModel.find({ quizId });

        if (responses.length === 0) {
            return res.status(200).json({
                stats: {
                    totalAttempts: 0,
                    averageScore: 0,
                    highestScore: 0,
                    lowestScore: 0,
                    passCount: 0,
                    failCount: 0
                }
            });
        }

        const totalAttempts = responses.length;
        let sumScore = 0;
        let highestScore = -Infinity;
        let lowestScore = Infinity;
        let passCount = 0;
        let failCount = 0;

        for (let r of responses) {
            sumScore += r.score;
            if (r.score > highestScore) highestScore = r.score;
            if (r.score < lowestScore) lowestScore = r.score;

            const passThreshold = (r.totalMarks || 0) * 0.40;
            if (r.score >= passThreshold) {
                passCount += 1;
            } else {
                failCount += 1;
            }
        }

        const averageScore = sumScore / totalAttempts;

        return res.status(200).json({
            stats: {
                totalAttempts,
                averageScore,
                highestScore: highestScore === -Infinity ? 0 : highestScore,
                lowestScore: lowestScore === Infinity ? 0 : lowestScore,
                passCount,
                failCount
            }
        });

    } catch (error) {
        console.error('[Quizora] Get Quiz Stats Error:', error.message);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

module.exports = { submitResponse, getQuizResponses, getMyResponse, getQuizStats };
