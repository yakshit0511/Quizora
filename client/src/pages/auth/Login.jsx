import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion, useAnimation } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from '../../api/axios';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const controls = useAnimation();

    const handleMouseMove = (e) => {
        const card = document.getElementById('login-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        const multiplier = 0.05;
        card.style.transform = `perspective(1000px) rotateX(${-y * multiplier}deg) rotateY(${x * multiplier}deg) scale(1.02)`;
    };

    const handleMouseLeave = () => {
        const card = document.getElementById('login-card');
        if (card) {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
        }
    };

    const shakeError = async () => {
        await controls.start({
            x: [-10, 10, -10, 10, 0],
            transition: { duration: 0.4 }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            console.log('[Quizora] Attempting login...');
            const res = await axios.post('/api/auth/login', { email, password });

            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            toast.success('Welcome back!');

            if (res.data.user.role === 'faculty') {
                navigate('/dashboard');
            } else {
                toast('Students access quizzes via quiz link only.', { icon: 'ℹ️' });
                navigate('/login');
            }
        } catch (err) {
            console.error('[Quizora] Login failed:', err);
            shakeError();
            toast.error(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative z-10 pt-20">
            <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-full max-w-[420px]"
            >
                <motion.div
                    id="login-card"
                    animate={controls}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    className="glass neon-border rounded-2xl p-8 card-3d bg-[#13131a]/80"
                >
                    <div className="flex flex-col items-center mb-8">
                        <div className="h-12 w-12 rounded-xl bg-primary/20 border border-primary/50 flex items-center justify-center mb-4 glow">
                            <Zap className="h-7 w-7 text-primary-light animate-pulse-glow" />
                        </div>
                        <h1 className="text-3xl font-bold glow-text mb-2 text-center">Welcome Back</h1>
                        <p className="text-gray-400 text-sm">Login to your account</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="relative group">
                            <input
                                type="email"
                                id="email"
                                required
                                className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-light focus:ring-1 focus:ring-primary/50 transition-all peer"
                                placeholder=" "
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <label
                                htmlFor="email"
                                className="absolute left-4 top-3 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-primary-light peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-primary-light peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1"
                            >
                                Email Address
                            </label>
                        </div>

                        <div className="relative group">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                required
                                className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary-light focus:ring-1 focus:ring-primary/50 transition-all peer pr-12"
                                placeholder=" "
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <label
                                htmlFor="password"
                                className="absolute left-4 top-3 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-primary-light peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-primary-light peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1"
                            >
                                Password
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-3 text-gray-400 hover:text-primary-light transition-colors"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" className="w-4 h-4 rounded border-dark-border text-primary focus:ring-primary focus:ring-offset-dark bg-[#0a0a0f]" />
                                <span className="text-sm text-gray-400">Remember me</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary text-white font-medium py-3 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <span>Login</span>}
                        </button>
                    </form>

                    <p className="text-center mt-6 text-sm text-gray-400">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary-light hover:text-white font-medium transition-colors">
                            Register
                        </Link>
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
}
