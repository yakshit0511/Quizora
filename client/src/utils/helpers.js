export const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
};

export const formatScore = (score, total) => {
    if (!total) return '0/0 (0%)';
    const percent = Math.round((score / total) * 100);
    return `${score}/${total} (${percent}%)`;
};

export const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
        case 'easy': return 'text-green-400';
        case 'medium': return 'text-yellow-400';
        case 'hard': return 'text-red-400';
        default: return 'text-gray-400';
    }
};

export const getScoreColor = (percentage) => {
    if (percentage >= 70) return 'text-green-400';
    if (percentage >= 40) return 'text-yellow-400';
    return 'text-red-400';
};

export const truncateText = (text, maxLength = 60) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

export const isDeadlinePassed = (deadline) => {
    if (!deadline) return false;
    return new Date(deadline) < new Date();
};

export const timeAgo = (dateParam) => {
    const date = typeof dateParam === 'object' ? dateParam : new Date(dateParam);
    const MathRound = Math.round;
    const minutes = MathRound((new Date() - date) / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes} minutes ago`;
    const hours = MathRound(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;
    const days = MathRound(hours / 24);
    return `${days} days ago`;
};
