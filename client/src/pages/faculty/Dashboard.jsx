import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, LayoutGrid, Activity, Clock, Search, Filter, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import CountUp from 'react-countup';
import toast from 'react-hot-toast';
import axios from '../../api/axios';
import { isDeadlinePassed, API_BASE_URL } from '../../utils/helpers';
import QuizCard from '../../components/QuizCard';
import ConfirmModal from '../../components/ConfirmModal';
import LoadingSkeleton from '../../components/LoadingSkeleton';

export default function Dashboard() {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Filtering & Sorting State
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all'); // 'all', 'active', 'expired'
    const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'responses'

    const [deleteModalContent, setDeleteModalContent] = useState({ isOpen: false, id: null });

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const res = await axios.get('/api/quiz/my');
            setQuizzes(res.data.quizzes || []);
        } catch (err) {
            toast.error('Failed to fetch quizzes');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteModalContent.id) return;
        try {
            await axios.delete(`/api/quiz/${deleteModalContent.id}`);
            setQuizzes(prev => prev.filter(q => q._id !== deleteModalContent.id));
            toast.success('Quiz deleted successfully');
        } catch (err) {
            toast.error('Failed to delete quiz');
        } finally {
            setDeleteModalContent({ isOpen: false, id: null });
        }
    };

    const copyLink = (token) => {
        const link = `${window.location.origin}/quiz/${token}`;
        navigator.clipboard.writeText(link);
        toast.success('Student Link copied to clipboard!');
    };

    // Stats
    const totalQuizzes = quizzes.length;
    const activeQuizzes = quizzes.filter(q => !isDeadlinePassed(q.deadline)).length;
    const expiredQuizzes = totalQuizzes - activeQuizzes;
    const totalResponses = quizzes.reduce((sum, q) => sum + (q.responseCount || 0), 0);

    // Filter & Sort Logic
    const filteredQuizzes = quizzes
        .filter(q => q.title.toLowerCase().includes(searchQuery.toLowerCase()))
        .filter(q => {
            if (filterType === 'active') return !isDeadlinePassed(q.deadline);
            if (filterType === 'expired') return isDeadlinePassed(q.deadline);
            return true;
        })
        .sort((a, b) => {
            if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
            if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
            if (sortBy === 'responses') return (b.responseCount || 0) - (a.responseCount || 0);
            return 0;
        });

    return (
        <div className="min-h-screen bg-[#0a0a0f] p-4 sm:p-8 pt-24 relative z-10 w-full overflow-x-hidden">
            <ConfirmModal
                isOpen={deleteModalContent.isOpen}
                title="Delete Quiz"
                message="Are you sure you want to delete this quiz? All associated questions and student responses will be permanently lost."
                confirmText="Delete Quiz"
                danger={true}
                onConfirm={handleDelete}
                onCancel={() => setDeleteModalContent({ isOpen: false, id: null })}
            />

            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 tracking-tight">Faculty Dashboard</h1>
                        <p className="text-gray-400">Manage your quizzes and track student performance.</p>
                    </div>
                    <Link to="/create-quiz" className="btn-primary px-6 py-3 rounded-xl font-bold text-white flex items-center space-x-2 w-full sm:w-auto justify-center shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:shadow-[0_0_30px_rgba(124,58,237,0.6)]">
                        <Plus className="w-5 h-5" /> <span>Create New Quiz</span>
                    </Link>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    {[
                        { label: 'Total Quizzes', value: totalQuizzes, icon: <LayoutGrid className="text-blue-400" />, color: 'shadow-blue-500/20' },
                        { label: 'Total Responses', value: totalResponses, icon: <Users className="text-green-400" />, color: 'shadow-green-500/20' },
                        { label: 'Active Quizzes', value: activeQuizzes, icon: <Activity className="text-primary-light" />, color: 'shadow-primary/20' },
                        { label: 'Expired', value: expiredQuizzes, icon: <Clock className="text-orange-400" />, color: 'shadow-orange-500/20' }
                    ].map((stat, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className={`glass neon-border p-6 rounded-2xl bg-[#13131a]/60 shadow-lg ${stat.color}`}>
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-white/5 rounded-xl border border-white/5">{stat.icon}</div>
                            </div>
                            <h3 className="text-4xl font-black text-white mb-1 tracking-tight">
                                <CountUp end={stat.value} duration={2} />
                            </h3>
                            <p className="text-gray-400 font-medium">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Filters & Search Row */}
                <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center mb-8 gap-4 bg-[#13131a]/80 p-4 rounded-2xl border border-white/5">

                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search quizzes by title..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#0a0a0f] border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:border-primary focus:outline-none transition-all"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex bg-[#0a0a0f] rounded-xl p-1 border border-white/10">
                            {['all', 'active', 'expired'].map(t => (
                                <button
                                    key={t}
                                    onClick={() => setFilterType(t)}
                                    className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${filterType === t ? 'bg-primary text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center shrink-0">
                            <Filter className="w-4 h-4 text-gray-400 mr-2" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="bg-[#0a0a0f] border border-white/10 text-white text-sm rounded-xl px-4 py-2.5 outline-none focus:border-primary appearance-none cursor-pointer pr-8"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="responses">Most Responses</option>
                            </select>
                        </div>
                    </div>

                </div>

                {/* Quiz Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map(i => <LoadingSkeleton key={i} type="card" />)}
                    </div>
                ) : filteredQuizzes.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                        {filteredQuizzes.map((quiz, i) => (
                            <QuizCard
                                key={quiz._id}
                                quiz={quiz}
                                delay={i * 0.1}
                                onCopyLink={copyLink}
                                onDelete={(id) => setDeleteModalContent({ isOpen: true, id })}
                                onViewResults={(id) => navigate(`/quiz/results/${id}`)}
                            />
                        ))}
                    </div>
                ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass neon-border rounded-2xl p-16 text-center max-w-2xl mx-auto mt-12 bg-[#13131a]/60 flex flex-col items-center">
                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 border border-primary/20 shadow-[0_0_30px_rgba(124,58,237,0.2)]">
                            <Search className="w-10 h-10 text-primary-light" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">{searchQuery ? 'No matching quizzes found' : 'No quizzes created yet'}</h3>
                        <p className="text-gray-400 mb-8 max-w-md mx-auto">{searchQuery ? 'Try adjusting your search terms or filters.' : 'Get started by creating your very first AI-powered proctored quiz.'}</p>
                        {!searchQuery && (
                            <Link to="/create-quiz" className="btn-primary px-8 py-4 rounded-xl font-bold text-white flex items-center shadow-[0_0_20px_rgba(124,58,237,0.4)]">
                                <Plus className="w-5 h-5 mr-2" /> Create First Quiz
                            </Link>
                        )}
                        {searchQuery && (
                            <button onClick={() => { setSearchQuery(''); setFilterType('all'); }} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors border border-white/10">Clear Search</button>
                        )}
                    </motion.div>
                )}
            </div>
        </div>
    );
}
