import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Card from '../components/Card';
import Button from '../components/Button';
import { LogOut, BookOpen } from 'lucide-react';

const API_URL = 'https://mocktest-backend-hgh0.onrender.com';

const UserDashboard = () => {
    const [mocks, setMocks] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMocks = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return navigate('/');
                const { data } = await axios.get(`${API_URL}/mocks`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMocks(data);
            } catch (err) {
                console.error('Failed to fetch mocks', err);
            } finally {
                setLoading(false);
            }
        };
        fetchMocks();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src="/logo.png" alt="JAIIB Mocks Logo" className="h-8 w-auto" />
                        <div className="flex flex-col">
                            <h1 className="text-xl font-bold text-slate-800 leading-tight">JAIIB Mocks</h1>
                            <span className="text-xs text-slate-500 font-medium tracking-wide">by knowwithhits</span>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="text-slate-500 hover:text-slate-800 flex items-center gap-1.5 text-sm font-medium">
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 py-8">
                {loading ? (
                    <p className="text-slate-500 text-center py-10">Loading tests...</p>
                ) : mocks.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-lg border border-slate-200">
                        <h2 className="text-xl text-slate-700 font-medium">No tests available right now</h2>
                        <p className="text-slate-500 mt-2">Please check back later.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {mocks.map(mock => (
                            <Card key={mock._id} className="flex flex-col h-full hover:shadow-md transition-shadow">
                                <h3 className="text-lg font-semibold text-slate-800 mb-2">{mock.title}</h3>
                                <div className="flex items-center gap-4 text-sm text-slate-500 mb-6">
                                    <span>{mock.durationMinutes} Minutes</span>
                                    <span>{mock.questions?.length || 0} Questions</span>
                                </div>
                                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                                    <span className="text-sm font-medium text-slate-700">+{mock.positiveMarks} / -{mock.negativeMarks} marks</span>
                                    <Button onClick={() => navigate(`/mock/${mock._id}`)}>
                                        Start Test
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default UserDashboard;
