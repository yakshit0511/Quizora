import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Loader2, ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from '../../api/axios';

import ProctorGuard from '../../components/ProctorGuard';
import { useTimer } from '../../hooks/useTimer';
import { useProctor } from '../../hooks/useProctor';

export default function QuizRunner() {
    const { token } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [quizData, setQuizData] = useState(location.state?.quizData || null);
    const [loading, setLoading] = useState(!quizData);
    const [questions, setQuestions] = useState([]);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const studentInfo = JSON.parse(localStorage.getItem('studentInfo') || '{}');
    const answersKey = `quizora_answers_${token}`;

    const timerDuration = quizData ? (quizData.numQuestions * 120) : 1800; // 2 mins per question
    const { timeLeft, isExpired, formatted } = useTimer(loading ? 0 : timerDuration);
    const { warnings, autoSubmit } = useProctor();

    useEffect(() => {
        if (!studentInfo.name) {
            navigate(`/quiz/${token}`);
            return;
        }

        const initQuiz = async () => {
            try {
                const res = await axios.get(`/api/quiz/token/${token}`);
                setQuizData(res.data.quiz);
                setQuestions(res.data.questions);
                setLoading(false);
            } catch (err) {
                toast.error("Error loading quiz data");
                navigate(`/quiz/${token}`);
            }
        };

        if (!quizData || !questions.length) {
            initQuiz();
        }

        // Restore answers from local storage
        const savedAnswers = localStorage.getItem(answersKey);
        if (savedAnswers) {
            try {
                setAnswers(JSON.parse(savedAnswers));
                toast.success("Previous session restored!");
            } catch (e) { }
        }
    }, [token, navigate]);

    const handleSelectOption = (questionId, option) => {
        const newAnswers = { ...answers, [questionId]: option };
        setAnswers(newAnswers);
        localStorage.setItem(answersKey, JSON.stringify(newAnswers));
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    // Keyboard Navigation
    useEffect(() => {
        if (!questions.length) return;

        const currentQuestion = questions[currentIndex];
        const handleKeyDown = (e) => {
            if (showSubmitModal || isSubmitting) return;

            if (e.key === 'ArrowRight') handleNext();
            if (e.key === 'ArrowLeft') handlePrev();

            const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3 };
            if (keyMap[e.key] !== undefined && currentQuestion?.options?.[keyMap[e.key]]) {
                handleSelectOption(currentQuestion._id, currentQuestion.options[keyMap[e.key]]);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, questions, showSubmitModal, isSubmitting, answers]);


    const submitQuiz = async (isAuto = autoSubmit || isExpired) => {
        setIsSubmitting(true);
        try {
            const payload = {
                quizId: quizData._id,
                studentName: studentInfo.name,
                studentEmail: studentInfo.email,
                studentUserId: studentInfo.studentId,
                answers: answers,
                warnings: warnings
            };

            const res = await axios.post('/api/response/submit', payload);

            if (document.fullscreenElement) {
                await document.exitFullscreen().catch(e => console.log(e));
            }

            localStorage.removeItem(answersKey);
            toast.success("Quiz submitted successfully!");
            navigate('/quiz/submitted', { state: { result: res.data } });
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to submit quiz");
            setIsSubmitting(false);
            setShowSubmitModal(false);
        }
    };

    useEffect(() => {
        if (isExpired && !isSubmitting) {
            submitQuiz(true);
        }
    }, [isExpired]);

    const handleAutoSubmit = () => submitQuiz(true);

    if (loading) return <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;

    const currentQuestion = questions[currentIndex];
    const answeredCount = Object.keys(answers).length;
    const isTimeLow = timeLeft < 120; // 2 mins

    return (
        <ProctorGuard onAutoSubmit={handleAutoSubmit}>
            <div className="fixed inset-0 bg-[#0a0a0f] flex flex-col z-[100]">

                {/* TOP BAR */}
                <div className="h-16 bg-[#13131a] border-b border-dark-border flex items-center justify-between px-4 sm:px-6 shrink-0 relative shadow-xl">
                    <div className="flex-1 font-bold text-white truncate max-w-[30%] hidden sm:block">
                        {quizData.title}
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center">
                        <span className="text-gray-400 text-xs sm:text-sm font-medium mb-1">
                            Question {currentIndex + 1} of {questions.length}
                        </span>
                        <div className="w-48 sm:w-64 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                                className="h-full bg-primary-light transition-all duration-300"
                            />
                        </div>
                    </div>

                    <div className="flex-1 flex justify-end">
                        <div className={`glass border px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl flex items-center space-x-2 font-mono text-lg sm:text-xl font-bold tracking-wider ${isTimeLow ? 'text-red-500 border-red-500/50 bg-red-500/10 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse' : timeLeft < 300 ? 'text-yellow-400 border-yellow-400/50' : 'text-green-400 border-green-500/30'}`}>
                            <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                            <span>{formatted}</span>
                        </div>
                    </div>
                </div>

                {/* MAIN CONTENT */}
                <div className="flex-1 overflow-y-auto w-full flex flex-col items-center justify-center p-4 py-8 relative">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, x: 50, rotateY: -10 }}
                            animate={{ opacity: 1, x: 0, rotateY: 0 }}
                            exit={{ opacity: 0, x: -50, rotateY: 10 }}
                            transition={{ duration: 0.3, type: "spring" }}
                            className="w-full max-w-3xl glass neon-border rounded-2xl bg-[#13131a]/80 shadow-2xl relative"
                        >
                            <div className="flex justify-between items-center bg-primary/10 border-b border-primary/20 px-6 sm:px-8 py-3 sm:py-4 rounded-t-2xl">
                                <span className="font-bold text-primary-light">Question {currentIndex + 1}</span>
                                <span className="bg-[#0a0a0f] text-gray-400 px-3 py-1 text-xs rounded-lg border border-white/5 font-semibold">
                                    {quizData.marksPerQuestion} Marks
                                </span>
                            </div>

                            <div className="p-6 sm:p-8">
                                <h2 className="text-xl sm:text-2xl font-medium text-white mb-8 leading-relaxed">
                                    {currentQuestion.text || currentQuestion.question}
                                </h2>

                                <div className="space-y-3 sm:space-y-4">
                                    {currentQuestion.options.map((option, i) => {
                                        const isSelected = answers[currentQuestion._id] === option;
                                        return (
                                            <motion.button
                                                key={i}
                                                whileHover={{ scale: 1.01 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => handleSelectOption(currentQuestion._id, option)}
                                                className={`w-full text-left p-3 sm:p-4 rounded-xl border-2 flex items-center transition-all ${isSelected
                                                        ? 'border-primary bg-primary/20 shadow-[0_0_20px_rgba(124,58,237,0.3)]'
                                                        : 'border-white/5 bg-[#0a0a0f] hover:border-gray-600 text-gray-300'
                                                    }`}
                                            >
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mr-4 shrink-0 transition-colors ${isSelected ? 'bg-primary text-white' : 'bg-gray-800 text-gray-400'
                                                    }`}>
                                                    {String.fromCharCode(65 + i)}
                                                </div>
                                                <span className={`text-base sm:text-lg transition-colors ${isSelected ? 'text-white font-medium' : ''}`}>
                                                    {option}
                                                </span>
                                            </motion.button>
                                        );
                                    })}
                                </div>

                                <div className="mt-6 text-center text-xs text-gray-600 hidden md:block">
                                    Tip: Use keys <kbd className="px-1.5 py-0.5 bg-gray-800 rounded mx-1">1</kbd> <kbd className="px-1.5 py-0.5 bg-gray-800 rounded mx-1">2</kbd> <kbd className="px-1.5 py-0.5 bg-gray-800 rounded mx-1">3</kbd> <kbd className="px-1.5 py-0.5 bg-gray-800 rounded mx-1">4</kbd> to quickly select options.
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* BOTTOM NAVIGATION */}
                <div className="min-h-20 bg-[#13131a] border-t border-dark-border flex items-center justify-between px-4 sm:px-6 shrink-0 relative mt-auto py-4">
                    <button
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className="flex items-center space-x-1 sm:space-x-2 text-gray-400 hover:text-white px-3 py-2 rounded-lg transition-colors disabled:opacity-30"
                    >
                        <ArrowLeft className="w-5 h-5" /> <span className="hidden sm:inline">Previous</span>
                    </button>

                    <div className="hidden lg:flex gap-1.5 bg-[#0a0a0f] p-2 rounded-2xl border border-white/5 flex-wrap max-w-md justify-center">
                        {questions.map((q, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentIndex(i)}
                                className={`w-3 h-3 rounded-full transition-all ${currentIndex === i
                                        ? 'bg-primary scale-150 shadow-[0_0_10px_rgba(124,58,237,0.8)]'
                                        : answers[q._id]
                                            ? 'bg-primary-light/60'
                                            : 'bg-gray-700'
                                    }`}
                            />
                        ))}
                    </div>

                    {currentIndex === questions.length - 1 ? (
                        <button
                            onClick={() => setShowSubmitModal(true)}
                            className="bg-green-500 hover:bg-green-600 text-white font-bold px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl flex items-center space-x-2 shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all card-3d"
                        >
                            <CheckCircle2 className="w-5 h-5" /> <span>Submit</span>
                        </button>
                    ) : (
                        <button
                            onClick={handleNext}
                            className="btn-primary font-bold px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl flex items-center space-x-2"
                        >
                            <span>Next</span> <ArrowRight className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {/* SUBMIT MODAL */}
                <AnimatePresence>
                    {showSubmitModal && (
                        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => !isSubmitting && setShowSubmitModal(false)} />
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="glass neon-border bg-[#13131a]/95 p-6 sm:p-8 rounded-2xl max-w-md w-full relative z-10 text-center"
                            >
                                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <HelpCircle className="w-8 h-8 text-primary-light" />
                                </div>
                                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">Submit Final Answers?</h3>
                                <p className="text-gray-400 mb-6 text-sm sm:text-base">You have answered {answeredCount} out of {questions.length} questions.</p>

                                {answeredCount < questions.length && (
                                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl mb-6 text-sm flex justify-center items-center gap-2 font-medium">
                                        <ShieldAlert className="w-4 h-4 shrink-0" />
                                        Warning: {questions.length - answeredCount} unanswered questions
                                    </div>
                                )}

                                <div className="flex gap-3 sm:gap-4">
                                    <button onClick={() => setShowSubmitModal(false)} className="flex-1 bg-[#0a0a0f] hover:bg-white/10 text-white font-semibold py-3 rounded-xl transition-colors border border-white/10">
                                        Cancel
                                    </button>
                                    <button onClick={() => submitQuiz(false)} disabled={isSubmitting} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl transition-colors tracking-wide shadow-[0_0_15px_rgba(34,197,94,0.3)] flex justify-center items-center">
                                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirm Submit"}
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

            </div>
        </ProctorGuard>
    );
}
