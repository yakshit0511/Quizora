import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit2, Trash2, Check, X, ShieldAlert } from 'lucide-react';
import ConfirmModal from './ConfirmModal';

export default function QuestionEditor({ question, index, onUpdate, onDelete }) {
    const [isEditing, setIsEditing] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [editState, setEditState] = useState({ ...question });

    const handleSave = () => {
        onUpdate(index, editState);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditState({ ...question });
        setIsEditing(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-[#0a0a0f] p-6 rounded-2xl border border-white/5 shadow-lg relative group transition-all hover:border-white/10"
        >
            <ConfirmModal
                isOpen={showConfirm}
                title="Delete Question"
                message="Are you sure you want to remove this question? This action cannot be undone."
                onConfirm={() => onDelete(index)}
                onCancel={() => setShowConfirm(false)}
                confirmText="Delete"
                danger={true}
            />

            {isEditing ? (
                <div className="space-y-4">
                    <div>
                        <label className="text-gray-400 text-sm mb-1 block">Question Text</label>
                        <textarea
                            value={editState.question}
                            onChange={(e) => setEditState({ ...editState, question: e.target.value })}
                            className="w-full bg-[#13131a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-all resize-none"
                            rows="2"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {editState.options.map((opt, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <span className="w-8 h-8 flex-shrink-0 bg-white/5 rounded-lg flex items-center justify-center font-bold text-gray-400 border border-white/5">
                                    {String.fromCharCode(65 + i)}
                                </span>
                                <input
                                    type="text"
                                    value={opt}
                                    onChange={(e) => {
                                        const newOpts = [...editState.options];
                                        newOpts[i] = e.target.value;
                                        setEditState({ ...editState, options: newOpts });
                                        // Update correct answer if it matched the old option
                                        if (editState.correctAnswer === editState.options[i]) {
                                            setEditState(prev => ({ ...prev, correctAnswer: e.target.value }));
                                        }
                                    }}
                                    className="w-full bg-[#13131a] border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-primary transition-all"
                                />
                            </div>
                        ))}
                    </div>

                    <div>
                        <label className="text-gray-400 text-sm mb-1 block">Select Correct Answer</label>
                        <select
                            value={editState.correctAnswer}
                            onChange={(e) => setEditState({ ...editState, correctAnswer: e.target.value })}
                            className="w-full bg-[#13131a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-green-500 transition-all appearance-none cursor-pointer"
                        >
                            {editState.options.map((opt, i) => (
                                <option key={i} value={opt}>{String.fromCharCode(65 + i)} - {opt}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-white/5 mt-4">
                        <button onClick={handleCancel} className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                            <X className="w-4 h-4" /> Cancel
                        </button>
                        <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors border border-green-500/20 font-medium">
                            <Check className="w-4 h-4" /> Save Changes
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            <span className="bg-primary/20 text-primary-light w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                                {index + 1}
                            </span>
                            <h4 className="text-white font-medium text-lg pr-8">{question.question}</h4>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute top-6 right-6">
                            <button onClick={() => setIsEditing(true)} className="p-2 text-primary-light bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors" title="Edit">
                                <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => setShowConfirm(true)} className="p-2 text-red-400 bg-red-400/10 hover:bg-red-400/20 rounded-lg transition-colors" title="Delete">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-11">
                        {question.options.map((opt, i) => (
                            <div
                                key={i}
                                className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${opt === question.correctAnswer
                                        ? 'bg-green-500/10 border-green-500/30 text-green-400 font-medium shadow-[0_0_15px_rgba(34,197,94,0.1)]'
                                        : 'bg-[#13131a] border-white/5 text-gray-400'
                                    }`}
                            >
                                <div className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${opt === question.correctAnswer ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-gray-500'
                                    }`}>
                                    {String.fromCharCode(65 + i)}
                                </div>
                                {opt}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </motion.div>
    );
}
