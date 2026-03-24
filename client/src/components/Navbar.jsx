import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Menu, X, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    let user = null;

    if (userStr) {
        try {
            user = JSON.parse(userStr);
        } catch (e) { }
    }

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="fixed top-0 w-full z-50 bg-[#0a0a0f]/80 backdrop-blur-md border-b border-white/5"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center space-x-2 group">
                        <Zap className="h-6 w-6 text-primary-light animate-pulse-glow" />
                        <span className="text-xl font-bold glow-text tracking-wide">Quizora</span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-4">
                        {user ? (
                            <div className="flex items-center space-x-4">
                                <div className="flex flex-col text-right">
                                    <span className="text-sm font-semibold text-white">{user.name}</span>
                                    <span className={`text-xs px-2 py-0.5 rounded-full inline-block mt-1 ${user.role === 'faculty' ? 'bg-primary/20 text-primary-light border border-primary/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>
                                        {user.role}
                                    </span>
                                </div>
                                <div className="h-10 w-10 flex items-center justify-center rounded-full bg-primary/20 text-primary-light font-bold border border-primary/30 shadow-[0_0_15px_rgba(124,58,237,0.3)]">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors group"
                                >
                                    <LogOut className="h-5 w-5 transform group-hover:scale-110 transition-transform" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
                                    Login
                                </Link>
                                <Link to="/register" className="px-5 py-2 text-sm font-medium text-white btn-primary rounded-lg">
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="text-gray-400 hover:text-white p-2"
                        >
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="md:hidden bg-[#13131a] border-b border-white/5 overflow-hidden"
                    >
                        <div className="px-4 pt-2 pb-4 space-y-3">
                            {user ? (
                                <div className="flex flex-col space-y-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="h-10 w-10 flex items-center justify-center rounded-full bg-primary/20 text-primary-light font-bold">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="text-white font-medium">{user.name}</div>
                                            <div className="text-xs text-primary-light capitalize">{user.role}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center space-x-2 text-red-400 w-full p-2 hover:bg-red-400/10 rounded-lg"
                                    >
                                        <LogOut className="h-5 w-5" />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col space-y-2">
                                    <Link to="/login" onClick={() => setIsOpen(false)} className="w-full text-center px-4 py-2 text-gray-300 hover:bg-white/5 rounded-lg">Login</Link>
                                    <Link to="/register" onClick={() => setIsOpen(false)} className="w-full text-center px-4 py-2 text-white btn-primary rounded-lg">Register</Link>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    );
}
