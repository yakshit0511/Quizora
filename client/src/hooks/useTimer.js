import { useState, useEffect, useRef } from 'react';

export function useTimer(durationInSeconds) {
    const [timeLeft, setTimeLeft] = useState(durationInSeconds);
    const [isExpired, setIsExpired] = useState(false);
    const intervalRef = useRef(null);

    useEffect(() => {
        if (durationInSeconds <= 0) {
            setIsExpired(true);
            return;
        }

        setTimeLeft(durationInSeconds);

        intervalRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(intervalRef.current);
                    setIsExpired(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [durationInSeconds]);

    const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const secs = (timeLeft % 60).toString().padStart(2, '0');
    const formatted = `${mins}:${secs}`;

    return { timeLeft, isExpired, formatted };
}
