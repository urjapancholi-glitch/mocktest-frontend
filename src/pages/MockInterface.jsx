import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Button from '../components/Button';
import { Clock, Flag, ChevronLeft, ChevronRight, Check } from 'lucide-react';

const API_URL = 'https://mocktest-backend-hgh0.onrender.com';

const MockInterface = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [mock, setMock] = useState(null);
    const [answers, setAnswers] = useState([]);
    const [currentQIndex, setCurrentQIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = 'auto'; };
    }, []);

    useEffect(() => {
        const fetchMock = async () => {
            try {
                const token = localStorage.getItem('token');
                const { data } = await axios.get(`${API_URL}/mocks/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMock(data);
                setTimeLeft(data.durationMinutes * 60);

                const initialAnswers = data.questions.map((_, idx) => ({
                    questionIndex: idx,
                    selectedOptionIndex: null,
                    status: idx === 0 ? 'visited' : 'unvisited'
                }));
                setAnswers(initialAnswers);
            } catch (err) {
                console.error('Fetch mock error', err);
                navigate('/dashboard');
            }
        };
        fetchMock();
    }, [id, navigate]);

    useEffect(() => {
        if (!timeLeft || timeLeft <= 0) {
            if (mock && !submitting) handleSubmit();
            return;
        }
        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft, mock]);

    const handleOptionSelect = (optIndex) => {
        setAnswers(prev => prev.map((ans, idx) =>
            idx === currentQIndex ? { ...ans, selectedOptionIndex: optIndex, status: 'answered' } : ans
        ));
    };

    const handleMarkReview = () => {
        setAnswers(prev => prev.map((ans, idx) =>
            idx === currentQIndex ? { ...ans, status: 'review' } : ans
        ));
    };

    const goToQuestion = (index) => {
        setAnswers(prev => prev.map((ans, idx) => {
            if (idx === index && ans.status === 'unvisited') {
                return { ...ans, status: 'visited' };
            }
            return ans;
        }));
        setCurrentQIndex(index);
    };

    const handleNext = () => {
        if (currentQIndex < mock.questions.length - 1) {
            goToQuestion(currentQIndex + 1);
        }
    };

    const handlePrev = () => {
        if (currentQIndex > 0) {
            goToQuestion(currentQIndex - 1);
        }
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const payload = {
                mockId: mock._id,
                answers: answers.map(a => ({ questionIndex: a.questionIndex, selectedOptionIndex: a.selectedOptionIndex }))
            };
            const { data } = await axios.post(`${API_URL}/submit/submit`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate(`/result`, { state: { result: data.result, mock: data.mock } });
        } catch (err) {
            console.error(err);
            alert('Failed to submit. Please try again.');
            setSubmitting(false);
        }
    };

    if (!mock) return <div className="h-screen flex items-center justify-center">Loading interface...</div>;

    const currentQ = mock.questions[currentQIndex];
    const currentAns = answers[currentQIndex];

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const getPaletteColor = (status, idx) => {
        if (idx === currentQIndex) return 'bg-primary text-white border-primary';
        switch (status) {
            case 'answered': return 'bg-green-500 text-white border-green-500';
            case 'review': return 'bg-yellow-400 text-white border-yellow-400';
            case 'visited': return 'bg-slate-100 text-slate-800 border-slate-300';
            default: return 'bg-white text-slate-500 border-slate-200'; // unvisited
        }
    };

    return (
        <div className="flex flex-col h-screen bg-white">
            <header className="h-16 border-b border-slate-200 px-6 flex items-center justify-between shrink-0 sticky top-0 bg-white z-10 w-full">
                <div className="flex items-center gap-3">
                    <img src="/logo.png" alt="JAIIB Mocks Logo" className="h-6 w-auto" />
                    <h1 className="text-lg font-bold text-slate-800">{mock.title} <span className="text-xs text-slate-400 font-normal ml-2">JAIIB Mocks by knowwithhits</span></h1>
                </div>
                <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-lg text-slate-700 font-mono text-lg font-medium">
                    <Clock className="w-5 h-5 text-primary" />
                    {formatTime(timeLeft)}
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden w-full">
                <div className="w-3/4 flex flex-col h-full border-r border-slate-200 bg-white">
                    <div className="flex-1 overflow-y-auto p-8 relative">
                        <div className="mb-8">
                            <span className="text-sm font-semibold text-primary uppercase tracking-wider">Question {currentQIndex + 1} of {mock.questions.length}</span>
                            <p className="text-2xl text-slate-900 mt-4 leading-relaxed font-medium">
                                {currentQ.text}
                            </p>
                        </div>

                        <div className="flex flex-col gap-4">
                            {currentQ.options.map((opt, idx) => {
                                const isSelected = currentAns?.selectedOptionIndex === idx;
                                return (
                                    <label
                                        key={idx}
                                        className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${isSelected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-slate-200 hover:bg-slate-50 hover:border-slate-300'}`}
                                    >
                                        <input
                                            type="radio"
                                            name={`question-${currentQIndex}`}
                                            className="w-5 h-5 text-primary border-slate-300 focus:ring-primary"
                                            checked={isSelected}
                                            onChange={() => handleOptionSelect(idx)}
                                        />
                                        <span className="ml-4 text-lg text-slate-700 break-words">{opt}</span>
                                    </label>
                                )
                            })}
                        </div>
                    </div>

                    <div className="h-20 border-t border-slate-200 px-8 flex items-center justify-between bg-slate-50 shrink-0 w-full relative z-20">
                        <Button variant="secondary" onClick={handlePrev} disabled={currentQIndex === 0} className="flex items-center gap-2">
                            <ChevronLeft className="w-4 h-4" /> Previous
                        </Button>

                        <Button variant="ghost" onClick={handleMarkReview} className="flex items-center gap-2 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50">
                            <Flag className="w-4 h-4" /> Mark for Review
                        </Button>

                        {currentQIndex === mock.questions.length - 1 ? (
                            <Button variant="primary" onClick={handleSubmit} disabled={submitting} className="flex items-center gap-2 px-8">
                                <Check className="w-4 h-4" /> Final Submit
                            </Button>
                        ) : (
                            <Button variant="primary" onClick={handleNext} className="flex items-center gap-2">
                                Next <ChevronRight className="w-4 h-4" />
                            </Button>
                        )}
                    </div>
                </div>

                <div className="w-1/4 bg-slate-50 flex flex-col h-full overflow-hidden relative z-20">
                    <div className="p-6 border-b border-slate-200 overflow-y-auto">
                        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-4">Question Palette</h2>
                        <div className="grid grid-cols-5 gap-3">
                            {answers.map((ans, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => goToQuestion(idx)}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium border shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/40 ${getPaletteColor(ans.status, idx)}`}
                                >
                                    {idx + 1}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="p-6 flex flex-col gap-3 text-sm text-slate-600 mt-auto border-t border-slate-200 bg-white">
                        <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-full bg-green-500"></div> Answered</div>
                        <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-full bg-yellow-400"></div> Marked Review</div>
                        <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-full border border-slate-300 bg-slate-100"></div> Visited</div>
                        <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-full border border-slate-200 bg-white"></div> Unvisited</div>
                        <Button variant="primary" onClick={handleSubmit} disabled={submitting} className="mt-4 w-full h-12">
                            Submit Mock Test
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MockInterface;
