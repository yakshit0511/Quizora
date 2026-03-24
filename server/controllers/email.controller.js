const { sendQuizLink, sendResultEmail } = require('../utils/sendEmail');

exports.sendQuizLinkEmail = async (req, res) => {
    try {
        const { to, studentName, quizTitle, quizLink, deadline } = req.body;

        if (!to || !studentName || !quizTitle || !quizLink) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        await sendQuizLink(to, studentName, quizTitle, quizLink, deadline);
        res.status(200).json({ message: 'Email sent successfully' });
    } catch (error) {
        console.error('Email Error:', error);
        res.status(500).json({ message: 'Failed to send email' });
    }
};

exports.sendResultEmailController = async (req, res) => {
    try {
        const { to, studentName, quizTitle, score, totalMarks } = req.body;

        if (!to || !studentName || !quizTitle || score === undefined || !totalMarks) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        await sendResultEmail(to, studentName, quizTitle, score, totalMarks);
        res.status(200).json({ message: 'Result email sent' });
    } catch (error) {
        console.error('Email Error:', error);
        res.status(500).json({ message: 'Failed to send result email' });
    }
};
