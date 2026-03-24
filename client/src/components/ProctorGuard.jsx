import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { useProctor } from '../hooks/useProctor';

export default function ProctorGuard({ children, onAutoSubmit, onWarning }) {
    const { warnings, autoSubmit, resetWarnings } = useProctor();
    const [showWarning, setShowWarning] = useState(false);

    useEffect(() => {
        // Request fullscreen on mount
        const requestFS = async () => {
            try {
                if (!document.fullscreenElement) {
                    await document.documentElement.requestFullscreen();
                }
            } catch (err) {
                console.warn('Fullscreen request failed or was denied.', err);
            }
        };
        requestFS();
    }, []);

    useEffect(() => {
        if (warnings > 0 && warnings < 3) {
            if (onWarning) onWarning(warnings);
            setShowWarning(true);
            const timer = setTimeout(() => setShowWarning(false), 4000);
            return () => clearTimeout(timer);
        }
    }, [warnings, onWarning]);

    useEffect(() => {
        if (autoSubmit) {
            const timer = setTimeout(() => {
                if (onAutoSubmit) onAutoSubmit();
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [autoSubmit, onAutoSubmit]);

    const getBannerColor = () => {
        return warnings === 1 ? 'border-yellow-500 bg-yellow-500/20 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.3)]'
            : 'border-orange-500 bg-orange-500/20 text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.3)]';
    };

    return (
        <div className="relative min-h-screen bg-[#0a0a0f]">
            {children}

            <AnimatePresence>
                {showWarning && !autoSubmit && (
                    <motion.div
                        initial={{ y: -100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -100, opacity: 0 }}
                        className="fixed top-0 left-0 w-full z-[9999] px-4 pt-4 flex justify-center pointer-events-none"
                    >
                        <div className={`glass border-2 px-6 py-4 rounded-xl flex items-center space-x-3 max-w-lg w-full ${getBannerColor()}`}>
                            <AlertTriangle className="w-6 h-6 shrink-0" />
                            <div>
                                <h4 className="font-bold text-lg">
                                    {warnings === 1 ? '⚠️ Warning 1/2' : '🚨 Warning 2/2 — FINAL WARNING'}
                                </h4>
                                <p className="text-sm opacity-90">
                                    {warnings === 1
                                        ? 'Do not switch tabs or windows. Quiz will auto-submit on 3rd violation.'
                                        : 'Next violation will result in immediate auto-submission.'}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {autoSubmit && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 z-[99999] bg-red-950/90 backdrop-blur-md flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            transition={{ type: 'spring', damping: 20 }}
                            className="text-center"
                        >
                            <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_rgba(220,38,38,0.5)]">
                                <ShieldAlert className="w-12 h-12 text-white" />
                            </div>
                            <h2 className="text-4xl font-bold text-white mb-4 drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]">🚨 Quiz Auto-Submitted</h2>
                            <p className="text-xl text-red-200 mb-2">You violated proctoring rules 3 times.</p>
                            <p className="text-red-300">Your answers have been saved. Redirecting...</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
