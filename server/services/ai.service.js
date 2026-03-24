require('dotenv').config();
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const generateQuizFromTopic = async (topic, numQ, difficulty, marksPerQ) => {
  try {
    const prompt = `You are a quiz generator. Generate ${numQ} multiple choice questions on the topic: '${topic}'. Difficulty level: ${difficulty}. Each question is worth ${marksPerQ} marks.

IMPORTANT: Return ONLY a valid raw JSON array. No markdown. No explanation. No code blocks. No backticks.

Format exactly like this:
[
  {
    "question": "What is ...?",
    "options": ["option A", "option B", "option C", "option D"],
    "correctAnswer": "option A",
    "marks": ${marksPerQ},
    "difficulty": "${difficulty}"
  }
]

Generate exactly ${numQ} questions. Nothing else.`;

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
    throw new Error('Failed to generate quiz: ' + err.message);
  }
};

module.exports = { generateQuizFromTopic };
