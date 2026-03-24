import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, AlertCircle } from 'lucide-react';

export default function ConfirmModal({
    isOpen,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    danger = false
}) {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={onCancel}
                    />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="glass neon-border bg-[#13131a]/95 p-8 rounded-3xl max-w-sm w-full relative z-10"
                    >
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${danger ? 'bg-red-500/10 text-red-500' : 'bg-primary/10 text-primary-light'}`}>
                            {danger ? <AlertTriangle className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
                        </div>

                        <h3 className="text-2xl font-bold text-white text-center mb-2">{title}</h3>
                        <p className="text-gray-400 text-center mb-8">{message}</p>

                        <div className="flex gap-4">
                            <button
                                onClick={onCancel}
                                className="flex-1 bg-[#0a0a0f] hover:bg-white/5 text-white font-semibold py-3 rounded-xl transition-colors border border-white/5"
                            >
                                {cancelText}
                            </button>
                            <button
                                onClick={onConfirm}
                                className={`flex-1 font-bold py-3 rounded-xl transition-all shadow-lg flex justify-center items-center ${danger
                                        ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20'
                                        : 'bg-primary hover:bg-primary-light text-white shadow-primary/20'
                                    }`}
                            >
                                {confirmText}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
