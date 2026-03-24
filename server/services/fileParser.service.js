require('dotenv').config();
const mammoth = require('mammoth');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const Groq = require('groq-sdk');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const parseFile = async (filePath, mimetype) => {
    try {
        let extractedText = '';

        if (mimetype.includes('pdf')) {
            const buffer = fs.readFileSync(filePath);
            const data = await pdfParse(buffer);
            extractedText = data.text;
        } else if (
            mimetype.includes('wordprocessingml') ||
            mimetype.includes('docx')
        ) {
            const result = await mammoth.extractRawText({ path: filePath });
            extractedText = result.value;
        }

        extractedText = extractedText.trim().slice(0, 3000);

        const prompt = `You are a quiz question extractor. From the following text, extract or generate multiple choice questions and answers.

IMPORTANT: Return ONLY a valid raw JSON array. No markdown. No explanation. No code blocks. No backticks.

Format exactly like this:
[
  {
    "question": "What is ...?",
    "options": ["option A", "option B", "option C", "option D"],
    "correctAnswer": "option A",
    "marks": 1,
    "difficulty": "medium"
  }
]

If no clear questions found, generate relevant MCQs from the text.
Text: ${extractedText}`;

        const response = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
        });

        let text = response.choices[0].message.content;
        text = text.replace(/```json|```/g, '').trim();

        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) throw new Error('Response is not an array');

        return parsed;
    } catch (err) {
        throw new Error('Failed to parse file: ' + err.message);
    }
};

module.exports = { parseFile };
