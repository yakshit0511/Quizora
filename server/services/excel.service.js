const xlsx = require('xlsx');

const generateExcel = (results) => {
    try {
        const wb = xlsx.utils.book_new();

        const data = results.map(r => ({
            'Full Name': r.studentName,
            'Email': r.studentEmail,
            'Student ID': r.studentUserId,
            'Score': r.score,
            'Total Marks': r.totalMarks,
            'Correct': r.correct,
            'Wrong': r.wrong,
            'Warnings': r.warnings,
            'Submitted At': new Date(r.submittedAt).toLocaleString()
        }));

        const ws = xlsx.utils.json_to_sheet(data);

        ws['!cols'] = [
            { wch: 20 },
            { wch: 30 },
            { wch: 15 },
            { wch: 10 },
            { wch: 12 },
            { wch: 10 },
            { wch: 10 },
            { wch: 10 },
            { wch: 20 }
        ];

        // Format header row
        const range = xlsx.utils.decode_range(ws['!ref']);
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const address = xlsx.utils.encode_col(C) + '1';
            if (!ws[address]) continue;
            // Note: xlsx basic version does not officially support styling,
            // but applying it safely as per instructions.
            if (!ws[address].s) ws[address].s = {};
            ws[address].s.font = { bold: true };
        }

        xlsx.utils.book_append_sheet(wb, ws, 'Quiz Results');

        return xlsx.write(wb, { bookType: 'xlsx', type: 'buffer' });
    } catch (error) {
        console.error('[Quizora] Excel Generation Error:', error.message);
        throw new Error('Failed to generate Excel file');
    }
};

module.exports = { generateExcel };
