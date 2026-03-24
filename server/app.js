require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./utils/connectDB');

// Route imports
const authRoutes = require('./routes/auth.routes');
const quizRoutes = require('./routes/quiz.routes');
const questionRoutes = require('./routes/question.routes');
const aiRoutes = require('./routes/ai.routes');
const parserRoutes = require('./routes/parser.routes');
const responseRoutes = require('./routes/response.routes');
const exportRoutes = require('./routes/export.routes');
const emailRoutes = require('./routes/email.routes');

const app = express();

// Database connection
connectDB();

// Security & Utility Middlewares
app.use(helmet({
    contentSecurityPolicy: false, // Disabled for local dev / react compatibility
}));
app.use(morgan('dev'));
app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? false : 'http://localhost:5173',
    credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate Limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per `window`
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests from this IP, please try again after 15 minutes" }
});
app.use('/api', apiLimiter);

// Clean Routes mapping
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/question', questionRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/parser', parserRoutes);
app.use('/api/response', responseRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/email', emailRoutes);

// Serve static compiled UI in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../client/dist')));
    app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, '../client/dist/index.html'));
    });
}

// Global error handler
app.use((err, req, res, next) => {
    console.error('[Quizora] Global Error:', err.message);
    res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = Math.floor(process.env.PORT) || 5000;
app.listen(PORT, () => console.log(`[Quizora] Quizora server running on port ${PORT}`));
