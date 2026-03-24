import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';

import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import Dashboard from './pages/faculty/Dashboard';
import CreateQuiz from './pages/faculty/CreateQuiz';
import QuizResults from './pages/faculty/QuizResults';

import QuizLanding from './pages/student/QuizLanding';
import QuizRunner from './pages/student/QuizRunner';
import QuizSubmitted from './pages/student/QuizSubmitted';
import NotFound from './pages/NotFound';

const PageTransition = ({ children }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.4 }}
        className="min-h-screen relative z-10"
    >
        {children}
    </motion.div>
);

export default function App() {
    return (
        <div className="relative min-h-screen bg-[#0a0a0f] overflow-x-hidden pt-16">
            <ParticleBackground />
            <Toaster position="top-right" toastOptions={{
                style: { background: '#13131a', color: '#fff', border: '1px solid rgba(124,58,237,0.3)' }
            }} />

            <BrowserRouter>
                <Navbar />
                <AnimatePresence mode="wait">
                    <Routes>
                        <Route path="/" element={<Navigate to="/login" replace />} />
                        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
                        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />

                        <Route element={<ProtectedRoute allowedRole="faculty" />}>
                            <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
                            <Route path="/create-quiz" element={<PageTransition><CreateQuiz /></PageTransition>} />
                            <Route path="/quiz/results/:quizId" element={<PageTransition><QuizResults /></PageTransition>} />
                        </Route>

                        <Route path="/quiz/:token" element={<PageTransition><QuizLanding /></PageTransition>} />
                        <Route path="/quiz/take/:token" element={<PageTransition><QuizRunner /></PageTransition>} />
                        <Route path="/quiz/submitted" element={<PageTransition><QuizSubmitted /></PageTransition>} />

                        {/* Catch-all 404 Route */}
                        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
                    </Routes>
                </AnimatePresence>
            </BrowserRouter>
        </div>
    );
}
