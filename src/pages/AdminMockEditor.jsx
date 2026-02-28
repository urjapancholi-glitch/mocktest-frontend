import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';

const API_URL = 'https://mocktest-backend-hgh0.onrender.com';

const emptyQuestion = { text: '', options: ['', '', '', ''], correctOptionIndex: 0 };

const AdminMockEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [mock, setMock] = useState({
        title: '',
        durationMinutes: 60,
        positiveMarks: 4,
        negativeMarks: 1,
        questions: [{ ...emptyQuestion }]
    });

    useEffect(() => {
        const role = localStorage.getItem('role');
        if (role !== 'admin') {
            navigate('/admin-login');
            return;
        }

        if (isEdit) {
            fetchMockData();
        }
    }, [id]);

    const fetchMockData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            // Using the user-facing endpoint is fine since admins can access it, but we need correctOptionIndex.
            // Wait, getMockById removes correctOptionIndex for users. Let's use the Mocks list and find it.
            // Actually, we should add an admin endpoint to get a single mock with answers, but for now we can
            // get all mocks from /mocks/admin and find the one we need.
            const { data } = await axios.get(`${API_URL}/mocks/admin`, { headers: { Authorization: `Bearer ${token}` } });
            const mockData = data.find(m => m._id === id);
            if (mockData) {
                setMock(mockData);
            } else {
                setError('Mock test not found');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load mock data');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        // Basic validation
        if (!mock.title) {
            setError('Title is required');
            setSaving(false);
            return;
        }
        if (mock.questions.length === 0) {
            setError('At least one question is required');
            setSaving(false);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            if (isEdit) {
                await axios.put(`${API_URL}/mocks/${id}`, mock, config);
            } else {
                await axios.post(`${API_URL}/mocks`, mock, config);
            }

            navigate('/admin/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save mock test');
            setSaving(false);
        }
    };

    const addQuestion = () => {
        setMock({ ...mock, questions: [...mock.questions, { ...emptyQuestion, options: ['', '', '', ''] }] });
    };

    const removeQuestion = (qIndex) => {
        const newQs = mock.questions.filter((_, idx) => idx !== qIndex);
        setMock({ ...mock, questions: newQs });
    };

    const updateQuestion = (qIndex, field, value) => {
        const newQs = [...mock.questions];
        newQs[qIndex][field] = value;
        setMock({ ...mock, questions: newQs });
    };

    const updateOption = (qIndex, optIndex, value) => {
        const newQs = [...mock.questions];
        newQs[qIndex].options[optIndex] = value;
        setMock({ ...mock, questions: newQs });
    };

    if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 md:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Button variant="ghost" onClick={() => navigate('/admin/dashboard')} className="p-2 text-slate-500 hover:bg-slate-200">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                    <h1 className="text-2xl font-bold text-slate-800">{isEdit ? 'Edit Mock Test' : 'Create New Mock Test'}</h1>
                </div>

                {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg border border-red-200 mb-6">{error}</div>}

                <form onSubmit={handleSave} className="space-y-8">
                    {/* Basic Settings */}
                    <Card className="shadow-sm border-slate-200">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-100 pb-3">Basic Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input
                                label="Test Title"
                                value={mock.title}
                                onChange={e => setMock({ ...mock, title: e.target.value })}
                                required
                                className="md:col-span-2"
                            />
                            <Input
                                type="number"
                                label="Duration (Minutes)"
                                value={mock.durationMinutes}
                                onChange={e => setMock({ ...mock, durationMinutes: Number(e.target.value) })}
                                required
                                min="1"
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    type="number"
                                    label="Positive Marks"
                                    value={mock.positiveMarks}
                                    onChange={e => setMock({ ...mock, positiveMarks: Number(e.target.value) })}
                                    required
                                    min="0"
                                    step="0.5"
                                />
                                <Input
                                    type="number"
                                    label="Negative Marks"
                                    value={mock.negativeMarks}
                                    onChange={e => setMock({ ...mock, negativeMarks: Number(e.target.value) })}
                                    required
                                    min="0"
                                    step="0.25"
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Questions */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-800">Questions ({mock.questions.length})</h2>
                            <Button type="button" onClick={addQuestion} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700">
                                <Plus className="w-4 h-4" /> Add Question
                            </Button>
                        </div>

                        {mock.questions.map((q, qIndex) => (
                            <Card key={qIndex} className="shadow-sm border-slate-200 relative pt-10">
                                <span className="absolute top-4 left-6 bg-slate-100 text-slate-500 text-xs font-bold px-3 py-1 rounded-full">
                                    Q{qIndex + 1}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => removeQuestion(qIndex)}
                                    className="absolute top-4 right-4 text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded transition-colors"
                                    title="Remove Question"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Question Text</label>
                                        <textarea
                                            value={q.text}
                                            onChange={e => updateQuestion(qIndex, 'text', e.target.value)}
                                            required
                                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors resize-y min-h-[100px]"
                                            placeholder="Enter the question here..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-100 p-4 rounded-lg">
                                        {q.options.map((opt, optIndex) => (
                                            <div key={optIndex} className="flex items-start gap-3">
                                                <div className="pt-2.5">
                                                    <input
                                                        type="radio"
                                                        name={`correct-${qIndex}`}
                                                        checked={q.correctOptionIndex === optIndex}
                                                        onChange={() => updateQuestion(qIndex, 'correctOptionIndex', optIndex)}
                                                        className="w-4 h-4 text-primary focus:ring-primary border-slate-300 transition-all cursor-pointer"
                                                        required
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <Input
                                                        value={opt}
                                                        onChange={e => updateOption(qIndex, optIndex, e.target.value)}
                                                        placeholder={`Option ${optIndex + 1}`}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-xs text-slate-500 italic">Select the radio button next to the correct option.</p>
                                </div>
                            </Card>
                        ))}
                    </div>

                    <div className="sticky bottom-4 bg-white p-4 rounded-xl shadow-[0_0_15px_rgba(0,0,0,0.1)] border border-slate-200 flex justify-end gap-4">
                        <Button type="button" variant="ghost" onClick={() => navigate('/admin/dashboard')} className="px-6">Cancel</Button>
                        <Button type="submit" disabled={saving} className="px-8 flex items-center gap-2">
                            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Mock Test'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminMockEditor;
