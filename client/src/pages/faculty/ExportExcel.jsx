import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ExportExcel() {
    const navigate = useNavigate();
    useEffect(() => {
        // We handle exports directly from the QuizResults page,
        // so this is just a quick redirect fallback to keep UX seamless.
        navigate('/dashboard');
    }, [navigate]);
    return null;
}
