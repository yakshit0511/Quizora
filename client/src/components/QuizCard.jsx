import React from 'react';
import { motion } from 'framer-motion';
import { Users, Clock, Copy, Trash2, Edit2, Play } from 'lucide-react';
import { getDifficultyColor, isDeadlinePassed } from '../utils/helpers';

export default function QuizCard({ quiz, onCopyLink, onDelete, onViewResults, delay = 0 }) {
    const isExpired = isDeadlinePassed(quiz.deadline);
    const diffColor = getDifficultyColor(quiz.difficulty);
    const cardId = `quiz-${quiz._id}`;

    const handleMouseMove = (e) => {
        const card = document.getElementById(cardId);
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        card.style.transform = `perspective(1000px) rotateX(${-y * 0.05}deg) rotateY(${x * 0.05}deg) scale(1.02)`;
    };

    const handleMouseLeave = () => {
        const card = document.getElementById(cardId);
        if (card) {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            id={cardId}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="glass neon-border rounded-xl p-6 card-3d relative group flex flex-col bg-[#13131a]/80 hover:bg-[#13131a] h-full"
        >
            <div className="flex justify-between items-start mb-4">
                <div className="flex gap-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-[#0a0a0f] border border-white/5 ${diffColor}`}>
                        {quiz.difficulty}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md border ${isExpired ? 'text-orange-400 bg-orange-400/10 border-orange-400/30' : 'text-green-400 bg-green-400/10 border-green-400/30'}`}>
                        {isExpired ? 'EXPIRED' : 'ACTIVE'}
                    </span>
                </div>
            </div>

            <h3 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-primary-light transition-colors">
                {quiz.title}
            </h3>
            <p className="text-gray-400 text-sm mb-6 line-clamp-2 min-h-[40px]">
                {quiz.description || 'No description provided'}
            </p>

            <div className="flex items-center justify-between text-xs text-gray-500 mb-6 font-medium mt-auto">
                <div className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {quiz.responseCount || 0} Responses</div>
                <div className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {new Date(quiz.deadline).toLocaleDateString()}</div>
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-white/10">
                <button onClick={() => onViewResults(quiz._id)} className="flex-1 bg-primary/20 text-primary-light hover:bg-primary/30 py-2.5 rounded-lg text-sm font-semibold transition-all border border-primary/30">
                    View Results
                </button>
                <button onClick={() => onCopyLink(quiz.linkToken)} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 text-gray-300 transition-colors" title="Copy Link">
                    <Copy className="h-5 w-5" />
                </button>
                <button onClick={() => onDelete(quiz._id)} className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg border border-red-500/20 transition-colors" title="Delete Quiz">
                    <Trash2 className="h-5 w-5" />
                </button>
            </div>
        </motion.div>
    );
}
