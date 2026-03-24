import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, UploadCloud, Edit3, Check, ChevronRight, Loader2, ArrowLeft, Trash2, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from '../../api/axios';
import QuestionEditor from '../../components/QuestionEditor';

const steps = ['Quiz Details', 'Add Questions', 'Review', 'Done'];
const DRAFT_KEY = 'quizora_draft';

export default function CreateQuiz() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [quizDetails, setQuizDetails] = useState({ title: '', description: '', deadline: '', difficulty: 'medium', marksPerQuestion: 1, numQuestions: 10 });
    const [questions, setQuestions] = useState([]);
    const [source, setSource] = useState(null); // 'ai', 'upload', 'manual'
    const [file, setFile] = useState(null);
    const [finalLinkParams, setFinalLinkParams] = useState({ linkToken: '', id: '' });

    // Draft Management
    useEffect(() => {
        const draft = localStorage.getItem(DRAFT_KEY);
        if (draft) {
            try {
                const parsed = JSON.parse(draft);
                if (parsed.currentStep < 3) {
                    toast((t) => (
                        <div className="flex items-center gap-3">
                            <div>
                                <p className="font-bold">Unsaved Draft Found</p>
                                <p className="text-sm">Would you like to resume?</p>
                            </div>
                            <div className="flex gap-2 ml-4">
                                <button onClick={() => { localStorage.removeItem(DRAFT_KEY); toast.dismiss(t.id); }} className="px-3 py-1.5 bg-gray-800 rounded text-xs text-white">Discard</button>
                                <button onClick={() => {
                                    setQuizDetails(parsed.quizDetails);
                                    setQuestions(parsed.questions || []);
                                    setCurrentStep(parsed.currentStep || 0);
                                    toast.dismiss(t.id);
                                }} className="px-3 py-1.5 bg-primary rounded text-xs text-white font-bold">Resume</button>
                            </div>
                        </div>
                    ), { duration: 8000 });
                }
            } catch (e) { }
        }
    }, []);

    useEffect(() => {
        if (currentStep < 3 && (quizDetails.title || questions.length > 0)) {
            localStorage.setItem(DRAFT_KEY, JSON.stringify({ quizDetails, questions, currentStep }));
        }
    }, [quizDetails, questions, currentStep]);


    const handleMouseMove = (e, id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `perspective(1000px) rotateX(${-y * 0.05}deg) rotateY(${x * 0.05}deg) scale(1.02)`;
    };

    const handleMouseLeave = (id) => {
        const el = document.getElementById(id);
        if (el) el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
    };

    const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 3));
    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

    const handleSaveQuiz = async () => {
        if (questions.length === 0) return toast.error("Please add at least 1 question");
        if (questions.length < quizDetails.numQuestions) {
            toast.success(`Note: Saving with ${questions.length} questions (requested ${quizDetails.numQuestions})`);
        }

        setLoading(true);
        try {
            const qRes = await axios.post('/api/quiz', {
                ...quizDetails,
                numQuestions: questions.length,
                marksPerQuestion: parseInt(quizDetails.marksPerQuestion)
            });
            const quizId = qRes.data.quiz._id;
            const token = qRes.data.quiz.linkToken;
            await axios.post('/api/question/bulk', { quizId, questions });

            setFinalLinkParams({ linkToken: token, id: quizId });
            localStorage.removeItem(DRAFT_KEY);
            nextStep();
            toast.success("Quiz generated successfully! 🎉");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to save quiz");
        } finally {
            setLoading(false);
        }
    };

    const generateAI = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post('/api/ai/generate', {
                topic: quizDetails.title,
                numQuestions: quizDetails.numQuestions,
                difficulty: quizDetails.difficulty,
                marksPerQuestion: parseInt(quizDetails.marksPerQuestion)
            });
            setQuestions(res.data.questions);
            toast.success(`Generated ${res.data.questions.length} questions!`);
        } catch (e) {
            toast.error("AI Generation failed. The topic might be too broad.");
        }
        setLoading(false);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return toast.error("Select a file first");
        if (file.size > 10 * 1024 * 1024) return toast.error("File exceeds 10MB limit");

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await axios.post('/api/parser/upload', formData);
            setQuestions(res.data.questions);
            toast.success(`Extracted ${res.data.questions.length} questions from file!`);
        } catch (e) {
            toast.error("File parsing failed. Please check file format.");
        }
        setLoading(false);
    };

    const renderStepIcon = (index) => {
        if (index < currentStep) return <Check className="w-4 h-4 text-white" />;
        return <span className="text-sm font-semibold">{index + 1}</span>;
    };

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 z-10 relative">
            <div className="mb-8 flex justify-center">
                <div className="flex items-center space-x-2 md:space-x-4">
                    {steps.map((label, index) => (
                        <React.Fragment key={index}>
                            <div className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${index <= currentStep ? 'bg-primary text-white glow' : 'bg-dark-border text-gray-500 border border-white/10'}`}>
                                    {renderStepIcon(index)}
                                </div>
                                <span className={`text-[10px] md:text-xs mt-2 font-medium hidden md:block ${index <= currentStep ? 'text-primary-light' : 'text-gray-500'}`}>{label}</span>
                            </div>
                            {index < steps.length - 1 && (
                                <div className={`h-[2px] w-8 md:w-16 transition-all duration-300 ${index < currentStep ? 'bg-primary' : 'bg-dark-border'}`}></div>
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                <motion.div key={currentStep} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} transition={{ duration: 0.3 }} className="w-full">

                    {/* STEP 1 */}
                    {currentStep === 0 && (
                        <div id="step-1" onMouseMove={(e) => handleMouseMove(e, 'step-1')} onMouseLeave={() => handleMouseLeave('step-1')} className="glass neon-border p-8 rounded-2xl card-3d bg-[#13131a]/80 mx-auto max-w-2xl w-full">
                            <h2 className="text-2xl font-bold glow-text mb-6">Quiz Details</h2>
                            <form onSubmit={(e) => { e.preventDefault(); nextStep(); }} className="space-y-5">
                                <div className="relative group">
                                    <input type="text" id="title" required placeholder=" " className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary peer transition-all" value={quizDetails.title} onChange={e => setQuizDetails({ ...quizDetails, title: e.target.value })} />
                                    <label htmlFor="title" className="absolute left-4 top-3 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-primary peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-primary peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1">Quiz Title</label>
                                </div>
                                <div className="relative group">
                                    <textarea id="desc" placeholder=" " rows="3" className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary peer transition-all" value={quizDetails.description} onChange={e => setQuizDetails({ ...quizDetails, description: e.target.value })}></textarea>
                                    <label htmlFor="desc" className="absolute left-4 top-3 text-gray-400 text-sm transition-all pointer-events-none peer-focus:-translate-y-6 peer-focus:text-primary peer-focus:text-xs peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-primary peer-[:not(:placeholder-shown)]:text-xs bg-[#0a0a0f] px-1">Description (Optional)</label>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 ml-1 mb-1 block">Deadline</label>
                                    <input type="datetime-local" required className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:border-primary appearance-none" value={quizDetails.deadline} onChange={e => setQuizDetails({ ...quizDetails, deadline: e.target.value })} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs text-gray-400 ml-1 mb-1 block">Difficulty</label>
                                        <select className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:border-primary appearance-none" value={quizDetails.difficulty} onChange={e => setQuizDetails({ ...quizDetails, difficulty: e.target.value })}>
                                            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 ml-1 mb-1 block">Marks per Q</label>
                                        <select className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:border-primary appearance-none" value={quizDetails.marksPerQuestion} onChange={e => setQuizDetails({ ...quizDetails, marksPerQuestion: e.target.value })}>
                                            <option value="1">1 Mark</option><option value="2">2 Marks</option><option value="5">5 Marks</option><option value="10">10 Marks</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 ml-1 mb-1 block">Target Questions Count</label>
                                    <input type="number" min="1" max="50" required className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-white focus:border-primary" value={quizDetails.numQuestions} onChange={e => setQuizDetails({ ...quizDetails, numQuestions: parseInt(e.target.value) })} />
                                </div>
                                <div className="flex justify-end pt-4">
                                    <button type="submit" className="btn-primary px-6 py-2.5 rounded-lg flex items-center font-medium gap-2">Next Step <ChevronRight className="w-4 h-4" /></button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* STEP 2 */}
                    {currentStep === 1 && (
                        <div className="space-y-6 w-full">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                                <div id="src-ai" onMouseMove={(e) => handleMouseMove(e, 'src-ai')} onMouseLeave={() => handleMouseLeave('src-ai')} onClick={() => setSource('ai')} className={`glass p-6 rounded-2xl cursor-pointer card-3d flex flex-col items-center justify-center text-center border-[1.5px] transition-all w-full ${source === 'ai' ? 'border-primary bg-primary/10 glow' : 'border-dark-border hover:border-gray-600 bg-[#13131a]/50'}`}>
                                    <Bot className={`w-12 h-12 mb-3 ${source === 'ai' ? 'text-primary-light animate-pulse-glow' : 'text-gray-400'}`} />
                                    <h3 className="font-bold text-lg text-white mb-1">Generate with AI</h3>
                                    <p className="text-xs text-gray-400">Instantly build from prompt</p>
                                </div>
                                <div id="src-up" onMouseMove={(e) => handleMouseMove(e, 'src-up')} onMouseLeave={() => handleMouseLeave('src-up')} onClick={() => setSource('upload')} className={`glass p-6 rounded-2xl cursor-pointer card-3d flex flex-col items-center justify-center text-center border-[1.5px] transition-all w-full ${source === 'upload' ? 'border-primary bg-primary/10 glow' : 'border-dark-border hover:border-gray-600 bg-[#13131a]/50'}`}>
                                    <UploadCloud className={`w-12 h-12 mb-3 ${source === 'upload' ? 'text-primary-light animate-bounce' : 'text-gray-400'}`} />
                                    <h3 className="font-bold text-lg text-white mb-1">Upload File</h3>
                                    <p className="text-xs text-gray-400">PDF/DOCX Extractor (Max 10MB)</p>
                                </div>
                                <div id="src-man" onMouseMove={(e) => handleMouseMove(e, 'src-man')} onMouseLeave={() => handleMouseLeave('src-man')} onClick={() => setSource('manual')} className={`glass p-6 rounded-2xl cursor-pointer card-3d flex flex-col items-center justify-center text-center border-[1.5px] transition-all w-full ${source === 'manual' ? 'border-primary bg-primary/10 glow' : 'border-dark-border hover:border-gray-600 bg-[#13131a]/50'}`}>
                                    <Edit3 className={`w-12 h-12 mb-3 ${source === 'manual' ? 'text-primary-light' : 'text-gray-400'}`} />
                                    <h3 className="font-bold text-lg text-white mb-1">Add Manually</h3>
                                    <p className="text-xs text-gray-400">Write custom questions</p>
                                </div>
                            </div>

                            <div className="glass neon-border p-6 rounded-2xl bg-[#13131a]/80 min-h-[300px]">
                                {source === 'ai' && (
                                    <form onSubmit={generateAI} className="space-y-4 max-w-xl mx-auto py-8">
                                        <div className="text-center mb-6">
                                            <h3 className="text-xl font-bold text-white">AI Generator Ready</h3>
                                            <p className="text-sm text-gray-400">We will use your quiz title to craft questions</p>
                                        </div>
                                        <input type="text" readOnly value={quizDetails.title} className="w-full bg-[#0a0a0f] border border-dark-border rounded-lg px-4 py-3 text-gray-400 cursor-not-allowed" />
                                        <button type="submit" disabled={loading} className="w-full btn-primary py-3 rounded-lg flex items-center justify-center font-bold">
                                            {loading ? <><Loader2 className="animate-spin w-5 h-5 mr-2" /> Generating...</> : <><Bot className="w-5 h-5 mr-2" /> Generate {quizDetails.numQuestions} Questions</>}
                                        </button>
                                    </form>
                                )}
                                {source === 'upload' && (
                                    <form onSubmit={handleUpload} className="space-y-4 max-w-xl mx-auto py-8">
                                        <div className="border-2 border-dashed border-primary/50 rounded-xl p-12 text-center bg-primary/5 hover:bg-primary/10 transition-colors group">
                                            <UploadCloud className="w-12 h-12 text-primary-light mx-auto mb-4 group-hover:scale-110 transition-transform" />
                                            <input type="file" required accept=".pdf,.doc,.docx,application/pdf" className="hidden" id="file" onChange={e => setFile(e.target.files[0])} />
                                            <label htmlFor="file" className="cursor-pointer">
                                                <span className="font-bold text-primary-light hover:underline block mb-2">Browse files to upload</span>
                                                <span className="text-sm text-gray-400 block">{file ? file.name : 'PDF or DOCX max 10MB'}</span>
                                            </label>
                                        </div>
                                        <button type="submit" disabled={loading || !file} className="w-full btn-primary py-3 rounded-lg flex items-center justify-center font-bold">
                                            {loading ? <><Loader2 className="animate-spin w-5 h-5 mr-2" /> Extracting...</> : <><UploadCloud className="w-5 h-5 mr-2" /> Parse & Extract</>}
                                        </button>
                                    </form>
                                )}
                                {source === 'manual' && (
                                    <div className="text-center py-10"><p className="text-gray-400 italic">Advanced Manual Form Coming Soon. Please use AI or Upload for now.</p></div>
                                )}
                                {questions.length > 0 && (
                                    <div className="mt-8 p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 flex flex-col sm:flex-row items-center justify-between gap-4">
                                        <div className="flex items-center"><Check className="w-5 h-5 mr-2 shrink-0" /> Successfully loaded {questions.length} questions!</div>
                                        <button onClick={nextStep} className="bg-green-500 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-green-600 transition-colors whitespace-nowrap">Review →</button>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-between">
                                <button onClick={prevStep} className="px-6 py-2.5 rounded-lg font-medium text-gray-300 hover:bg-white/5 flex items-center"><ArrowLeft className="w-4 h-4 mr-2" /> Back</button>
                                <button onClick={nextStep} disabled={questions.length === 0} className="btn-primary px-6 py-2.5 rounded-lg flex items-center font-medium disabled:opacity-50">Next Step <ChevronRight className="w-4 h-4 ml-2" /></button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3 - REVIEW USING NEW COMPONENT */}
                    {currentStep === 2 && (
                        <div className="space-y-6 w-full">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#13131a]/80 p-5 rounded-xl border border-white/5 gap-4">
                                <div>
                                    <h3 className="text-lg font-bold text-white mb-1">Review & Edit Questions</h3>
                                    <p className="text-sm text-gray-400">Make final adjustments below. All changes auto-save as drafts.</p>
                                </div>
                                <span className="text-primary-light font-bold bg-primary/10 px-4 py-2 rounded-lg border border-primary/30 shrink-0">
                                    {questions.length} / {quizDetails.numQuestions} Target
                                </span>
                            </div>

                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                {questions.length === 0 ? (
                                    <p className="text-red-400 text-center py-8 bg-red-500/10 rounded-xl border border-red-500/20">No questions found. Please go back and generate them.</p>
                                ) : (
                                    questions.map((q, i) => (
                                        <QuestionEditor
                                            key={i}
                                            index={i}
                                            question={q}
                                            onUpdate={(idx, updatedQ) => {
                                                const newQ = [...questions];
                                                newQ[idx] = updatedQ;
                                                setQuestions(newQ);
                                            }}
                                            onDelete={(idx) => setQuestions(questions.filter((_, j) => j !== idx))}
                                        />
                                    ))
                                )}
                            </div>
                            <div className="flex flex-col sm:flex-row justify-between pt-4 border-t border-white/10 gap-4">
                                <button onClick={prevStep} className="px-6 py-3 rounded-xl font-medium text-gray-300 hover:bg-white/5 flex items-center justify-center bg-[#0a0a0f] border border-white/5"><ArrowLeft className="w-4 h-4 mr-2" /> Back</button>
                                <button onClick={handleSaveQuiz} disabled={loading || questions.length === 0} className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-xl flex items-center justify-center font-bold tracking-wide shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all">
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />} Save & Publish Quiz
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 4 */}
                    {currentStep === 3 && (
                        <div className="glass neon-border p-6 sm:p-10 rounded-2xl bg-[#13131a]/90 text-center max-w-xl mx-auto card-3d w-full">
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1, rotate: 360 }} transition={{ type: "spring", damping: 15 }} className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.5)]">
                                <Check className="w-12 h-12 text-white stroke-[3]" />
                            </motion.div>
                            <h2 className="text-3xl font-bold text-white mb-2">Quiz Created! 🎉</h2>
                            <p className="text-gray-400 mb-8 px-4">Your students can now access the full proctored quiz session using the link below.</p>

                            <div className="bg-[#0a0a0f] border border-white/10 p-4 rounded-xl flex items-center justify-between mb-8 group mx-4 overflow-hidden">
                                <span className="text-primary-light font-mono text-sm truncate mr-4">{window.location.origin}/quiz/{finalLinkParams.linkToken}</span>
                                <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/quiz/${finalLinkParams.linkToken}`); toast.success("Copied!"); }} className="bg-primary/20 text-primary-light p-2.5 rounded-lg hover:bg-primary hover:text-white transition-colors shrink-0"><Copy className="w-5 h-5" /></button>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center px-4">
                                <button onClick={() => navigate('/dashboard')} className="w-full sm:w-auto px-6 py-3 rounded-xl font-medium text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors">Go to Dashboard</button>
                                <button onClick={() => { setCurrentStep(0); setQuestions([]); setQuizDetails({ title: '', description: '', deadline: '', difficulty: 'medium', marksPerQuestion: 1, numQuestions: 10 }) }} className="w-full sm:w-auto btn-primary px-6 py-3 rounded-xl font-bold text-white transition-all">Create Another</button>
                            </div>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
