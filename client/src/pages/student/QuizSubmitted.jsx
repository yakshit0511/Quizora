import React, { useState, useEffect } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight, Home } from 'lucide-react';

const Confetti = () => {
    const [particles, setParticles] = useState([]);
    useEffect(() => {
        const colors = ['#7c3aed', '#a855f7', '#22c55e', '#3b82f6', '#f59e0b'];
        const pts = Array.from({ length: 60 }).map((_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: -20 - Math.random() * 20,
            color: colors[Math.floor(Math.random() * colors.length)],
            delay: Math.random() * 0.5,
            duration: 1.5 + Math.random() * 2,
        }));
        setParticles(pts);
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            {particles.map(p => (
                <motion.div
                    key={p.id}
                    initial={{ top: `${p.y}%`, left: `${p.x}%`, opacity: 1, rotate: 0 }}
                    animate={{ top: '120%', opacity: 0, rotate: 360 * 3 }}
                    transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
                    className="absolute w-3 h-3 rounded-sm"
                    style={{ backgroundColor: p.color }}
                />
            ))}
        </div>
    );
};

const AnimatedRing = ({ percentage, color }) => {
    const circumference = 2 * Math.PI * 45;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="relative w-48 h-48 mx-auto mb-8 drop-shadow-[0_0_20px_rgba(0,0,0,0.5)]">
            <svg className="w-full h-full transform -rotate-90">
                <circle cx="96" cy="96" r="45" className="stroke-white/10" strokeWidth="8" fill="none" />
                <motion.circle
                    cx="96" cy="96" r="45"
                    className={`stroke-${color}`}
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="none"
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 2, ease: "easeOut", delay: 0.5 }}
                    style={{ strokeDasharray: circumference }}
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
                <motion.span
                    initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.2 }}
                    className="text-4xl font-bold text-white drop-shadow-md"
                >
                    {percentage.toFixed(0)}<span className="text-xl">%</span>
                </motion.span>
            </div>
        </div>
    );
};

const CountUp = ({ value, delay = 0 }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const end = parseFloat(value);
        if (isNaN(end) || end === 0) return;
        const duration = 1500;
        const step = Math.ceil(end / (duration / 30));

        setTimeout(() => {
            const timer = setInterval(() => {
                start += step;
                if (start >= end) { setCount(end); clearInterval(timer); }
                else setCount(start);
            }, 30);
            return () => clearInterval(timer);
        }, delay * 1000);
    }, [value, delay]);
    return <span>{count}</span>;
};

export default function QuizSubmitted() {
    const location = useLocation();
    const resultData = location.state?.result;

    if (!resultData) {
        return <Navigate to="/login" replace />;
    }

    const { response, stats } = resultData;
    const percent = response.totalMarks > 0 ? (response.score / response.totalMarks) * 100 : 0;

    let color = 'red-500';
    let message = "📚 Keep studying! You'll do better next time!";
    let title = "Needs Improvement";

    if (percent >= 70) {
        color = 'green-500';
        message = "🎉 Excellent! Outstanding performance!";
        title = "Exceptional!";
    } else if (percent >= 40) {
        color = 'yellow-400';
        message = "👍 Good job! Keep practicing!";
        title = "Passed!";
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative z-10 pt-20 pb-12">
            {percent >= 70 && <Confetti />}

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="glass neon-border p-10 rounded-3xl max-w-lg w-full text-center relative card-3d bg-[#13131a]/90 backdrop-blur-xl shadow-2xl"
            >
                <span className="bg-[#0a0a0f] text-gray-400 px-4 py-1.5 rounded-full text-sm font-bold tracking-widest border border-white/5 uppercase mb-8 inline-block shadow-inner">
                    Quiz Submitted
                </span>

                <AnimatedRing percentage={percent} color={color.split('-')[0] + '-' + color.split('-')[1]} />

                <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5 }} className={`text-3xl font-bold mb-2 text-${color}`}>
                    {title}
                </motion.h2>

                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }} className="text-gray-400 text-lg mb-8">
                    {message}
                </motion.p>

                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.8 }} className="bg-[#0a0a0f] rounded-2xl p-6 mb-8 border border-white/5 shadow-inner">
                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/5">
                        <span className="text-gray-400 font-medium">Final Score</span>
                        <span className="text-2xl font-bold text-white"><CountUp value={response.score} delay={2.8} /> <span className="text-gray-500 text-sm">/ {response.totalMarks}</span></span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-xl flex flex-col items-center justify-center">
                            <CheckCircle2 className="w-6 h-6 text-green-500 mb-1" />
                            <span className="text-sm text-gray-400">Correct</span>
                            <span className="font-bold text-green-400 text-lg"><CountUp value={stats.correctCount} delay={2.8} /></span>
                        </div>
                        <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex flex-col items-center justify-center">
                            <XCircle className="w-6 h-6 text-red-500 mb-1" />
                            <span className="text-sm text-gray-400">Wrong</span>
                            <span className="font-bold text-red-400 text-lg"><CountUp value={stats.wrongCount} delay={2.8} /></span>
                        </div>
                    </div>

                    {response.warnings > 0 && (
                        <div className="mt-4 bg-orange-500/10 border border-orange-500/20 p-3 rounded-xl flex items-center justify-center text-sm text-orange-400 gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Proctoring Warnings Recorded: {response.warnings}</span>
                        </div>
                    )}
                </motion.div>

                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.2 }}>
                    <Link to="/login" onClick={() => localStorage.removeItem('studentInfo')} className="btn-primary w-full py-4 rounded-xl font-bold text-white text-lg flex items-center justify-center gap-2 group shadow-[0_4px_20px_rgba(124,58,237,0.4)] transition-all overflow-hidden relative">
                        <span className="relative z-10 flex items-center gap-2">Back to Home <RightArrow /></span>
                        <div className="absolute inset-0 bg-gradient-to-r from-primary-dark via-primary to-primary-light opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </Link>
                </motion.div>

            </motion.div>
        </div>
    );
}

const RightArrow = () => <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />;
