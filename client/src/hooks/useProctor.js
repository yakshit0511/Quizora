import { useState, useEffect, useRef } from 'react';

export function useProctor() {
    const [warnings, setWarnings] = useState(0);
    const [autoSubmit, setAutoSubmit] = useState(false);
    const warningCount = useRef(0);

    const incrementWarning = () => {
        warningCount.current += 1;
        setWarnings(warningCount.current);

        if (warningCount.current >= 3) {
            setAutoSubmit(true);
        }
    };

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) incrementWarning();
        };

        const handleBlur = () => {
            incrementWarning();
        };

        const handleFullscreenChange = () => {
            if (!document.fullscreenElement) {
                incrementWarning();
            }
        };

        const handleContextMenu = (e) => {
            e.preventDefault();
        };

        const handleKeyDown = (e) => {
            // F12
            if (e.key === 'F12') {
                e.preventDefault();
            }
            // Ctrl+Shift+I / J / C
            if (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) {
                e.preventDefault();
            }
            // Ctrl+U
            if (e.ctrlKey && e.key.toUpperCase() === 'U') {
                e.preventDefault();
            }
            // Ctrl+C, Ctrl+V
            if (e.ctrlKey && ['C', 'V'].includes(e.key.toUpperCase())) {
                e.preventDefault();
            }
            // Alt+Tab
            if (e.altKey && e.key === 'Tab') {
                // Just trigger warning but can't fully block OS-level alt-tab in typical browsers
                incrementWarning();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        window.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            window.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const resetWarnings = () => {
        warningCount.current = 0;
        setWarnings(0);
        setAutoSubmit(false);
    };

    return { warnings, autoSubmit, resetWarnings };
}
