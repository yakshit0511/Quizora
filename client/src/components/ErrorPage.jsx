import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bot, Lock, AlertOctagon, ArrowLeft } from 'lucide-react';
import ParticleBackground from './ParticleBackground';

export default function ErrorPage({ code = '404', message = 'Page not found', action }) {

    let Icon = Bot;
    let title = "Quiz Not Found";
    let color = "text-primary-light";

    if (code.toString() === '403') {
        Icon = Lock;
        title = "Access Denied";
        color = "text-orange-500";
    } else if (code.toString() === '500') {
        Icon = AlertOctagon;
        title = "Something went wrong";
        color = "text-red-500";
    }

    return (
        <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4 relative z-10 overflow-hidden">
            <ParticleBackground />

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass neon-border p-12 rounded-3xl max-w-lg w-full text-center relative card-3d bg-[#13131a]/80"
            >
                <motion.div
                    animate={{ y: [-10, 10, -10] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="mb-8"
                >
                    <div className="w-24 h-24 mx-auto bg-white/5 rounded-full flex items-center justify-center border border-white/10 shadow-[0_0_30px_rgba(124,58,237,0.2)]">
                        <Icon className={`w-12 h-12 ${color}`} />
                    </div>
                </motion.div>

                <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-light to-blue-500 mb-2 drop-shadow-lg">
                    {code}
                </h1>
                <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
                <p className="text-gray-400 mb-8">{message}</p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link to="/" className="px-6 py-3 rounded-xl font-medium text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center justify-center gap-2">
                        <ArrowLeft className="w-4 h-4" /> Go Home
                    </Link>
                    {action && (
                        <button onClick={action.onClick} className="btn-primary px-6 py-3 rounded-xl font-medium text-white transition-all shadow-lg">
                            {action.label}
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
