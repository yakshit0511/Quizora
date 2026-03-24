const ResponseModel = require('../models/Response.model');
const { generateExcel } = require('../services/excel.service');

const exportResults = async (req, res) => {
    try {
        const { quizId } = req.params;

        const responses = await ResponseModel.find({ quizId: quizId });

        if (!responses || responses.length === 0) {
            return res.status(404).json({ message: 'No responses found for this quiz' });
        }

        const excelBuffer = generateExcel(responses);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="quizora-results-${quizId}.xlsx"`);

        res.send(excelBuffer);
    } catch (error) {
        console.error('[Quizora] Export Controller Error:', error.message);
        res.status(500).json({ message: error.message || 'Error exporting results' });
    }
};

module.exports = { exportResults };
