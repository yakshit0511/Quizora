import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Calendar, HelpCircle, Award, BarChart, ShieldAlert, Monitor, EyeOff, MousePointer2, Clock, Shuffle } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from '../../api/axios';

export default function QuizLanding() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({ name: '', email: '', studentId: '' });

    useEffect(() => {
        // Attempt to pre-fill if logged in as student
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (user && user.role === 'student') {
                setFormData({ name: user.name, email: user.email, studentId: user.studentId || '' });
            }
        } catch (e) { }

        const fetchQuiz = async () => {
            try {
                const res = await axios.get(`/api/quiz/token/${token}`);
                setQuiz(res.data.quiz);
            } catch (err) {
                setError(err.response?.data?.message || 'Quiz not found');
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [token]);

    const handleStart = (e) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.studentId) {
            return toast.error("Please fill in all details");
        }
        localStorage.setItem('studentInfo', JSON.stringify(formData));
        navigate(`/quiz/take/${token}`, { state: { quizData: quiz } });
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center relative z-10"><span className="animate-pulse-glow glow-text text-2xl font-bold">Initializing Environment...</span></div>;
    }

    if (error || !quiz || !quiz.isActive) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
                <div className="glass neon-border p-10 rounded-2xl text-center max-w-md card-3d">
                    <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4 animate-float" />
                    <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
                    <p className="text-gray-400 mb-6">{error || 'This quiz is currently inactive or unavailable.'}</p>
                </div>
            </div>
        );
    }

    const isExpired = new Date(quiz.deadline) < new Date();
    if (isExpired) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
                <div className="glass neon-border p-10 rounded-2xl text-center max-w-md card-3d">
                    <Clock className="w-16 h-16 text-orange-500 mx-auto mb-4 animate-float" />
                    <h2 className="text-2xl font-bold text-white mb-2">Deadline Passed</h2>
                    <p className="text-gray-400">This quiz expired on {new Date(quiz.deadline).toLocaleString()}</p>
                </div>
            </div>
        );
    }

    const rules = [
        { icon: <Monitor className="w-5 h-5 text-blue-400" />, text: "Quiz will open in strict fullscreen mode." },
        { icon: <EyeOff className="w-5 h-5 text-orange-400" />, text: "Tab switching and window blurs are monitored." },
        { icon: <ShieldAlert className="w-5 h-5 text-red-400" />, text: "Maximum 2 warnings allowed before auto-submit." },
        { icon: <MousePointer2 className="w-5 h-5 text-gray-400" />, text: "No right-click or DevTools shortcuts." },
        { icon: <Clock className="w-5 h-5 text-green-400" />, text: "Ensure steady active connection before starting." },
        { icon: <Shuffle className="w-5 h-5 text-primary-light" />, text: "Questions and options are shuffled dynamically." }
    ];

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 pt-20 pb-12 relative z-10">

            {/* HERO SECTION */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10 mt-8">
                <div className="w-20 h-20 bg-primary/20 rounded-2xl border border-primary/40 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(124,58,237,0.3)] animate-float">
                    <HelpCircle className="w-10 h-10 text-primary-light" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 glow-text">{quiz.title}</h1>
                <p className="text-gray-400 max-w-xl mx-auto mb-8 text-lg">{quiz.description}</p>

                <div className="flex flex-wrap justify-center gap-4">
                    {[
                        { icon: <Calendar />, label: "Deadline", value: new Date(quiz.deadline).toLocaleDateString() },
                        { icon: <HelpCircle />, label: "Questions", value: quiz.numQuestions },
                        { icon: <Award />, label: "Marks", value: quiz.totalMarks },
                        { icon: <BarChart />, label: "Difficulty", value: quiz.difficulty.toUpperCase() }
                    ].map((pill, i) => (
                        <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1, type: "spring" }} className="glass border border-primary/20 px-4 py-2 rounded-full flex items-center gap-2 shadow-[0_0_10px_rgba(124,58,237,0.1)]">
                            {React.cloneElement(pill.icon, { className: "w-4 h-4 text-primary-light" })}
                            <span className="text-sm font-semibold text-gray-300">{pill.label}: <span className="text-white">{pill.value}</span></span>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-5xl">
                {/* RULES CARD */}
                <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass neon-border rounded-2xl p-8 card-3d relative bg-[#13131a]/80">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
                        <ShieldAlert className="text-orange-500 w-6 h-6" /> Strict Proctoring Rules
                    </h3>
                    <ul className="space-y-4">
                        {rules.map((rule, i) => (
                            <motion.li key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + (i * 0.1) }} className="flex items-start gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                                <div className="mt-0.5 shrink-0 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                    {rule.icon}
                                </div>
                                <span className="text-gray-300 text-sm">{rule.text}</span>
                            </motion.li>
                        ))}
                    </ul>
                </motion.div>

                {/* FORM CARD */}
                <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="glass neon-border rounded-2xl p-8 card-3d relative bg-[#13131a]/80 flex flex-col justify-center">
                    <div className="text-center mb-6">
                        <h3 className="text-2xl font-bold text-white mb-2">Student Verification</h3>
                        <p className="text-gray-400 text-sm">Enter details securely to begin.</p>
                    </div>

                    <form onSubmit={handleStart} className="space-y-5">
                        <div className="relative group">
                            <input type="text" id="name" required placeholder=" " className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary peer transition-all" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            <label htmlFor="name" className="absolute left-4 top-3 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-primary peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-primary peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1">Full Legal Name</label>
                        </div>
                        <div className="relative group">
                            <input type="email" id="email" required placeholder=" " className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary peer transition-all" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            <label htmlFor="email" className="absolute left-4 top-3 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-primary peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-primary peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1">University Email</label>
                        </div>
                        <div className="relative group">
                            <input type="text" id="studentId" required placeholder=" " className="w-full bg-[#0a0a0f] border border-blue-500/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-400 peer transition-all shadow-[0_0_15px_rgba(59,130,246,0.1)]" value={formData.studentId} onChange={e => setFormData({ ...formData, studentId: e.target.value })} />
                            <label htmlFor="studentId" className="absolute left-4 top-3 text-blue-400/70 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-blue-400 peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-blue-400 peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1">Student ID Tag (e.g. 23IT047)</label>
                        </div>

                        <button type="submit" className="w-full btn-primary text-white font-bold py-3.5 rounded-xl flex items-center justify-center space-x-2 mt-4 text-lg border border-primary/50 group">
                            <Play className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
                            <span>Secure Start Quiz</span>
                        </button>
                        <p className="text-center text-xs text-gray-500 mt-4 flex items-center justify-center gap-1">
                            <ShieldAlert className="w-3 h-3" /> Clicking start explicitly agrees to proctoring terms.
                        </p>
                    </form>
                </motion.div>
            </div>
        </div>
    );
}
