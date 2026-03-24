const { parseFile } = require('../services/fileParser.service');
const fs = require('fs');

const parseQuizFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const filePath = req.file.path;
        const mimetype = req.file.mimetype;

        try {
            const questions = await parseFile(filePath, mimetype);

            // Successfully parsed, now delete file
            fs.unlink(filePath, (err) => {
                if (err) console.log('[Quizora] File delete error:', err);
            });

            return res.status(200).json({ questions, count: questions.length });
        } catch (parseError) {
            // Delete on error
            fs.unlink(filePath, (err) => {
                if (err) console.log('[Quizora] File delete error:', err);
            });
            throw parseError;
        }
    } catch (error) {
        console.error('[Quizora] Parser Controller Error:', error.message);
        return res.status(500).json({ message: error.message || 'Error parsing file' });
    }
};

module.exports = { parseQuizFile };
