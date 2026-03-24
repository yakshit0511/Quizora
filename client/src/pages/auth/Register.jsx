import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, User, GraduationCap, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from '../../api/axios';

export default function Register() {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'student', studentId: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const controls = useAnimation();

    const handleMouseMove = (e) => {
        const card = document.getElementById('register-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        const multiplier = 0.03;
        card.style.transform = `perspective(1000px) rotateX(${-y * multiplier}deg) rotateY(${x * multiplier}deg) scale(1.02)`;
    };

    const handleMouseLeave = () => {
        const card = document.getElementById('register-card');
        if (card) {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
        }
    };

    const getPasswordStrength = () => {
        const p = formData.password;
        if (!p) return 0;
        let score = 0;
        if (p.length > 5) score += 33;
        if (p.length > 8) score += 33;
        if (/[A-Z]/.test(p) && /[0-9]/.test(p)) score += 34;
        return score;
    };

    const strength = getPasswordStrength();
    const strengthColor = strength < 40 ? 'bg-red-500' : strength < 80 ? 'bg-yellow-500' : 'bg-green-500';

    const shakeError = async () => {
        await controls.start({ x: [-10, 10, -10, 10, 0], transition: { duration: 0.4 } });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (formData.role === 'student' && !formData.studentId) {
                toast.error('Student ID is required');
                setLoading(false);
                shakeError();
                return;
            }

            console.log('[Quizora] Registering...');
            const res = await axios.post('/api/auth/register', formData);

            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            if (res.data.user.role === 'faculty') {
                toast.success('Registration successful!');
                navigate('/dashboard');
            } else {
                toast.success('Registered successfully! Use your quiz link to take quizzes.');
                navigate('/login');
            }
        } catch (err) {
            console.error('[Quizora] Registration failed:', err);
            shakeError();
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative z-10 pt-24 pb-12">
            <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-full max-w-[480px]"
            >
                <motion.div
                    id="register-card"
                    animate={controls}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    className="glass neon-border rounded-2xl p-8 card-3d bg-[#13131a]/80"
                >
                    <div className="flex flex-col items-center mb-8">
                        <h1 className="text-3xl font-bold glow-text mb-2 flex items-center gap-2">
                            <UserPlus className="h-8 w-8 text-primary-light" />
                            Join Quizora
                        </h1>
                        <p className="text-gray-400 text-sm">Create your account</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div
                                onClick={() => setFormData({ ...formData, role: 'faculty' })}
                                className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center transition-all duration-300 card-3d ${formData.role === 'faculty' ? 'border-primary bg-primary/10 glow' : 'border-dark-border bg-[#0a0a0f] hover:border-gray-600'}`}
                            >
                                <User className={`h-8 w-8 mb-2 ${formData.role === 'faculty' ? 'text-primary-light' : 'text-gray-400'}`} />
                                <span className={`font-semibold ${formData.role === 'faculty' ? 'text-white' : 'text-gray-400'}`}>Faculty</span>
                                <span className="text-[10px] text-gray-500 text-center mt-1">Create and manage quizzes</span>
                            </div>
                            <div
                                onClick={() => setFormData({ ...formData, role: 'student' })}
                                className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center transition-all duration-300 card-3d ${formData.role === 'student' ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'border-dark-border bg-[#0a0a0f] hover:border-gray-600'}`}
                            >
                                <GraduationCap className={`h-8 w-8 mb-2 ${formData.role === 'student' ? 'text-blue-400' : 'text-gray-400'}`} />
                                <span className={`font-semibold ${formData.role === 'student' ? 'text-white' : 'text-gray-400'}`}>Student</span>
                                <span className="text-[10px] text-gray-500 text-center mt-1">Take quizzes</span>
                            </div>
                        </div>

                        <div className="relative group">
                            <input type="text" id="name" required placeholder=" "
                                className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-light focus:ring-1 focus:ring-primary/50 peer transition-all"
                                value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                            <label htmlFor="name" className="absolute left-4 top-3 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-primary-light peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-primary-light peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1">
                                Full Name
                            </label>
                        </div>

                        <div className="relative group">
                            <input type="email" id="email" required placeholder=" "
                                className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-light focus:ring-1 focus:ring-primary/50 peer transition-all"
                                value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                            <label htmlFor="email" className="absolute left-4 top-3 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-primary-light peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-primary-light peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1">
                                Email Address
                            </label>
                        </div>

                        <div className="relative group">
                            <input type={showPassword ? "text" : "password"} id="password" required placeholder=" "
                                className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-light focus:ring-1 focus:ring-primary/50 peer pr-12 transition-all"
                                value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                            <label htmlFor="password" className="absolute left-4 top-3 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-primary-light peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-primary-light peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1">
                                Password
                            </label>
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3 text-gray-400 hover:text-primary-light transition-colors">
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                            {formData.password && (
                                <div className="h-1 w-full bg-gray-800 rounded-full mt-3 overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${strength}%` }}
                                        className={`h-full ${strengthColor}`}
                                    />
                                </div>
                            )}
                        </div>

                        <AnimatePresence>
                            {formData.role === 'student' && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="relative group overflow-hidden"
                                >
                                    <div className="pt-2">
                                        <input type="text" id="studentId" required placeholder=" "
                                            className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 peer transition-all"
                                            value={formData.studentId} onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} />
                                        <label htmlFor="studentId" className="absolute left-4 top-5 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-8 peer-focus:text-blue-400 peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-8 peer-[:not(:placeholder-shown)]:text-blue-400 peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1">
                                            Student ID (e.g. 23IT047)
                                        </label>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button type="submit" disabled={loading} className="w-full btn-primary text-white font-medium py-3 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-70 mt-6 transition-all">
                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <span>Register Account</span>}
                        </button>
                    </form>

                    <p className="text-center mt-6 text-sm text-gray-400">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-light hover:text-white font-medium transition-colors">
                            Login
                        </Link>
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
}
