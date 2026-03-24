import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Users, Target, CheckCircle, Search, AlertTriangle, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from '../../api/axios';

const CountUp = ({ value, isPercent = false }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const end = parseFloat(value);
        if (isNaN(end) || end === 0) {
            setCount(end || 0);
            return;
        }
        const duration = 1000;
        const incrementTime = 30;
        const step = end / (duration / incrementTime);
        const timer = setInterval(() => {
            start += step;
            if (start >= end) { setCount(end); clearInterval(timer); }
            else setCount(start);
        }, incrementTime);
        return () => clearInterval(timer);
    }, [value]);
    return <span>{isPercent ? count.toFixed(1) : Math.floor(count)}{isPercent ? '%' : ''}</span>;
};

export default function QuizResults() {
    const { quizId } = useParams();
    const navigate = useNavigate();
    const [responses, setResponses] = useState([]);
    const [stats, setStats] = useState(null);
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        Promise.all([
            axios.get(`/api/quiz/${quizId}`),
            axios.get(`/api/response/quiz/${quizId}`),
            axios.get(`/api/response/stats/${quizId}`)
        ]).then(([qRes, rRes, sRes]) => {
            setQuiz(qRes.data.quiz);
            setResponses(rRes.data.responses);
            setStats(sRes.data.stats);
            setLoading(false);
        }).catch(err => {
            toast.error('Failed to load data');
            setLoading(false);
        });
    }, [quizId]);

    const handleExport = async () => {
        const loadingToast = toast.loading('Exporting to Excel...');
        try {
            const resp = await axios.get(`/api/export/${quizId}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([resp.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `quiz-results-${quizId}.xlsx`);
            document.body.appendChild(link);
            link.click();
            toast.success('Exported successfully!', { id: loadingToast });
        } catch (e) {
            toast.error('Export failed', { id: loadingToast });
        }
    };

    if (loading) return <div className="min-h-screen pt-24 flex items-center justify-center"><span className="animate-pulse-glow glow-text text-2xl font-bold">Loading Data...</span></div>;

    const filteredResponses = responses.filter(r => r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || r.studentEmail.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 relative z-10">
            <div className="flex items-center justify-between mb-8 bg-[#13131a]/80 p-4 rounded-2xl glass border border-white/5">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/dashboard')} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"><ArrowLeft className="text-gray-300 w-5 h-5" /></button>
                    <h1 className="text-2xl font-bold text-white glow-text hidden sm:block">{quiz?.title || 'Quiz'} Results</h1>
                </div>
                <button onClick={handleExport} className="bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-lg flex items-center font-semibold shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all card-3d">
                    <Download className="w-4 h-4 mr-2" /> Export Excel
                </button>
            </div>

            {stats && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="glass p-6 rounded-xl border border-white/5 bg-[#13131a]/60 card-3d">
                        <Users className="w-6 h-6 text-blue-400 mb-3" />
                        <p className="text-xs text-gray-500 font-medium tracking-wide mb-1">TOTAL ATTEMPTS</p>
                        <h3 className="text-3xl font-bold text-white"><CountUp value={stats.totalAttempts} /></h3>
                    </div>
                    <div className="glass p-6 rounded-xl border border-white/5 bg-[#13131a]/60 card-3d">
                        <Target className="w-6 h-6 text-primary-light mb-3" />
                        <p className="text-xs text-gray-500 font-medium tracking-wide mb-1">AVERAGE SCORE</p>
                        <h3 className="text-3xl font-bold text-white"><CountUp value={stats.averageScore} /> <span className="text-lg text-gray-500">/ {quiz?.totalMarks || 0}</span></h3>
                    </div>
                    <div className="glass p-6 rounded-xl border border-white/5 bg-[#13131a]/60 card-3d">
                        <CheckCircle className="w-6 h-6 text-green-400 mb-3" />
                        <p className="text-xs text-gray-500 font-medium tracking-wide mb-1">HIGHEST SCORE</p>
                        <h3 className="text-3xl font-bold text-white"><CountUp value={stats.highestScore} /></h3>
                    </div>
                    <div className="glass p-6 rounded-xl border border-white/5 bg-[#13131a]/60 card-3d">
                        <BarChart2 className="w-6 h-6 text-yellow-400 mb-3" />
                        <p className="text-xs text-gray-500 font-medium tracking-wide mb-1">PASS RATE (40%+)</p>
                        <h3 className="text-3xl font-bold text-white"><CountUp value={stats.totalAttempts > 0 ? (stats.passCount / stats.totalAttempts) * 100 : 0} isPercent={true} /></h3>
                    </div>
                </div>
            )}

            {stats && stats.totalAttempts > 0 && (
                <div className="mb-8 glass p-6 rounded-2xl bg-[#13131a]/80 border border-white/5 card-3d">
                    <h3 className="font-bold text-white mb-4">Score Distribution</h3>
                    <div className="w-full h-8 flex rounded-xl overflow-hidden bg-[#0a0a0f] relative shadow-inner">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${(stats.failCount / stats.totalAttempts) * 100}%` }} transition={{ duration: 1, ease: "easeOut" }} className="h-full bg-red-500/80" title={`Failed: ${stats.failCount}`}></motion.div>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${(stats.passCount / stats.totalAttempts) * 100}%` }} transition={{ duration: 1, ease: "easeOut", delay: 0.2 }} className="h-full bg-green-500/80" title={`Passed: ${stats.passCount}`}></motion.div>
                    </div>
                    <div className="flex justify-between text-sm text-gray-400 mt-3">
                        <span className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-red-500/80"></div> Failed (<CountUp value={stats.failCount} />)</span>
                        <span className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-green-500/80"></div> Passed (<CountUp value={stats.passCount} />)</span>
                    </div>
                </div>
            )}

            <div className="glass rounded-2xl border border-white/5 bg-[#13131a]/80 overflow-hidden shadow-2xl">
                <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center bg-[#0a0a0f]/50">
                    <h3 className="font-bold text-white">Student Submissions ({filteredResponses.length})</h3>
                    <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" />
                        <input type="text" placeholder="Search students..." className="bg-[#13131a] border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-primary w-full sm:w-64 transition-all" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                </div>

                {filteredResponses.length === 0 ? (
                    <div className="p-12 text-center text-gray-500 italic block">No submissions found.</div>
                ) : (
                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full text-left text-sm text-gray-300 min-w-[700px]">
                            <thead className="bg-[#0a0a0f]/80 text-xs uppercase text-gray-500 border-b border-white/5">
                                <tr>
                                    <th className="px-6 py-4 font-semibold tracking-wider">Name</th>
                                    <th className="px-6 py-4 font-semibold tracking-wider">Email</th>
                                    <th className="px-6 py-4 hidden md:table-cell font-semibold tracking-wider">Reg No.</th>
                                    <th className="px-6 py-4 font-semibold tracking-wider">Score</th>
                                    <th className="px-6 py-4 font-semibold tracking-wider">Progress</th>
                                    <th className="px-6 py-4 text-center font-semibold tracking-wider">Warnings</th>
                                    <th className="px-6 py-4 hidden sm:table-cell text-right font-semibold tracking-wider">Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredResponses.map((r, i) => {
                                    const percent = r.totalMarks > 0 ? (r.score / r.totalMarks) * 100 : 0;
                                    const isPass = percent >= 40;
                                    return (
                                        <motion.tr initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} key={r._id} className="hover:bg-white/5 transition-colors group">
                                            <td className="px-6 py-4 font-medium text-white group-hover:text-primary-light transition-colors">{r.studentName}</td>
                                            <td className="px-6 py-4 text-gray-400">{r.studentEmail}</td>
                                            <td className="px-6 py-4 hidden md:table-cell text-gray-400">{r.studentUserId || '-'}</td>
                                            <td className="px-6 py-4 font-bold text-white">
                                                {r.score} <span className="text-gray-500 text-xs font-normal">/ {r.totalMarks}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="w-24 h-2 bg-[#0a0a0f] rounded-full overflow-hidden inline-[block] mr-2 shadow-inner">
                                                    <motion.div initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 1, delay: 0.2 }} className={`h-full ${isPass ? 'bg-green-500' : 'bg-red-500'}`}></motion.div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {r.warnings > 0 ? <span className="bg-red-500/10 text-red-500 border border-red-500/20 px-2 py-1 rounded text-xs font-bold flex items-center justify-center gap-1 mx-auto w-14"><AlertTriangle className="w-3 h-3" /> {r.warnings}</span> : <span className="text-gray-600">-</span>}
                                            </td>
                                            <td className="px-6 py-4 hidden sm:table-cell text-right text-xs text-gray-500 tracking-wide">
                                                {new Date(r.submittedAt).toLocaleDateString()} {new Date(r.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                        </motion.tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
