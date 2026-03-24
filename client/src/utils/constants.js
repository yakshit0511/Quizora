export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const QUIZ_DURATION_PER_QUESTION = 120; // in seconds
export const MAX_WARNINGS = 3;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard'];
export const MARKS_OPTIONS = [1, 2, 5, 10];
export const ROLES = {
    FACULTY: 'faculty',
    STUDENT: 'student'
};
