const { generateQuizFromTopic } = require('../services/ai.service');

const generateQuestions = async (req, res) => {
    try {
        const { topic, numQuestions = 10, difficulty = 'medium', marksPerQuestion = 1 } = req.body;

        if (!topic) {
            return res.status(400).json({ message: 'Topic is required' });
        }

        const count = parseInt(numQuestions);
        if (isNaN(count) || count < 1 || count > 30) {
            return res.status(400).json({ message: 'numQuestions must be between 1 and 30' });
        }

        const questions = await generateQuizFromTopic(topic, count, difficulty, marksPerQuestion);

        res.status(200).json({ questions, count: questions.length });
    } catch (error) {
        console.error('[Quizora] AI Controller Error:', error.message);
        res.status(500).json({ message: error.message || 'Error generating questions' });
    }
};

module.exports = { generateQuestions };
