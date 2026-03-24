import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import ParticleBackground from '../components/ParticleBackground';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4 relative z-10 overflow-hidden">
            <ParticleBackground />

            {/* Distant stars/glows */}
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="text-center relative z-20">
                <motion.div
                    animate={{ y: [-20, 20, -20], rotate: [0, 5, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                    className="relative inline-block mb-8"
                >
                    {/* Simple Astronaut CSS Graphic */}
                    <div className="w-32 h-40 relative mx-auto drop-shadow-[0_0_30px_rgba(124,58,237,0.4)]">
                        <div className="w-24 h-24 bg-white rounded-full absolute top-0 left-4 border-4 border-gray-300 shadow-inner overflow-hidden">
                            <div className="w-20 h-12 bg-[#13131a] rounded-t-full rounded-b-xl absolute top-6 left-1 border-2 border-primary/50 flex">
                                <div className="w-2 h-4 bg-white/30 rounded-full mt-2 ml-2 transform rotate-45"></div>
                            </div>
                        </div>
                        <div className="w-28 h-20 bg-gray-200 rounded-3xl absolute bottom-0 left-2 border-4 border-gray-300"></div>
                        <div className="w-12 h-16 bg-gray-200 rounded-full absolute bottom-4 -left-2 transform -rotate-12 border-4 border-gray-300"></div>
                        <div className="w-12 h-16 bg-gray-200 rounded-full absolute bottom-4 -right-2 transform rotate-12 border-4 border-gray-300"></div>
                    </div>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-8xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-br from-primary-light via-primary to-blue-600 mb-4 drop-shadow-xl tracking-tighter"
                >
                    404
                </motion.h1>

                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-2xl md:text-3xl font-bold text-white mb-6"
                >
                    Lost in Space
                </motion.h2>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-gray-400 text-lg mb-10 max-w-md mx-auto"
                >
                    The page you are looking for has drifted out of orbit or never existed.
                </motion.p>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                    <Link to="/" className="inline-flex items-center gap-3 btn-primary px-8 py-4 rounded-xl font-bold text-white shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:scale-105 transition-transform">
                        <Home className="w-5 h-5" /> Return to Base
                    </Link>
                </motion.div>
            </div>
        </div>
    );
}
