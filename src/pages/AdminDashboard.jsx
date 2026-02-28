import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Users, FileText, Settings, LogOut, Plus, Trash2, Save } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';

const API_URL = 'https://mocktest-backend-hgh0.onrender.com';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('mocks');
    const [mocks, setMocks] = useState([]);
    const [envVars, setEnvVars] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const role = localStorage.getItem('role');
        if (role !== 'admin') {
            navigate('/admin-login');
            return;
        }
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        try {
            if (activeTab === 'mocks') {
                const { data } = await (`${API_URL}/mocks/admin`, { headers: { Authorization: `Bearer ${token}` } });
                setMocks(data);
            } else if (activeTab === 'settings') {
                const { data } = await axios.get(`${API_URL}/env`, { headers: { Authorization: `Bearer ${token}` } });
                setEnvVars(data);
            } else if (activeTab === 'users') {
                const { data } = await axios.get(`${API_URL}/users/admin`, { headers: { Authorization: `Bearer ${token}` } });
                setUsers(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/admin-login');
    };

    const handleEnvChange = (index, value) => {
        const newVars = [...envVars];
        newVars[index].value = value;
        setEnvVars(newVars);
    };

    const saveEnv = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/env`, envVars, { headers: { Authorization: `Bearer ${token}` } });
            alert('Saved successfully. Please restart server for changes to take effect.');
        } catch (err) {
            alert('Failed to save settings.');
        }
    };

    const deleteMock = async (id) => {
        if (!window.confirm('Are you sure you want to delete this mock test?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_URL}/mocks/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col hidden md:flex">
                <div className="p-6 flex flex-col items-center border-b border-slate-800">
                    <img src="/logo.png" alt="JAIIB Mocks Logo" className="h-10 w-auto mb-3" />
                    <h2 className="text-lg font-bold text-white tracking-wide">JAIIB Mocks</h2>
                    <span className="text-xs text-slate-400 font-medium mt-1">Admin Panel • knowwithhits</span>
                </div>
                <nav className="flex-1 mt-6">
                    <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-6 py-3 hover:bg-slate-800 transition-colors ${activeTab === 'users' ? 'bg-slate-800 text-white border-l-4 border-primary' : 'border-l-4 border-transparent'}`}>
                        <Users className="w-5 h-5" /> Users
                    </button>
                    <button onClick={() => setActiveTab('mocks')} className={`w-full flex items-center gap-3 px-6 py-3 hover:bg-slate-800 transition-colors ${activeTab === 'mocks' ? 'bg-slate-800 text-white border-l-4 border-primary' : 'border-l-4 border-transparent'}`}>
                        <FileText className="w-5 h-5" /> Mocks
                    </button>
                    <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 px-6 py-3 hover:bg-slate-800 transition-colors ${activeTab === 'settings' ? 'bg-slate-800 text-white border-l-4 border-primary' : 'border-l-4 border-transparent'}`}>
                        <Settings className="w-5 h-5" /> System Settings
                    </button>
                </nav>
                <div className="p-6 mt-auto">
                    <button onClick={handleLogout} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto w-full">
                <header className="bg-white px-8 py-5 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-2xl font-semibold text-slate-800 capitalize">{activeTab} Management</h2>
                    {activeTab === 'mocks' && <Button onClick={() => navigate('/admin/mocks/create')} className="flex items-center gap-2 shadow-sm"><Plus className="w-4 h-4" /> Create Mock</Button>}
                </header>

                <div className="p-8">
                    {loading ? <div className="text-center py-10 text-slate-500">Loading data...</div> : (
                        <>
                            {activeTab === 'mocks' && (
                                <Card className="overflow-hidden p-0 border-slate-200">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-500 uppercase tracking-wider">
                                                    <th className="p-5">Title</th>
                                                    <th className="p-5">Duration</th>
                                                    <th className="p-5">Marking</th>
                                                    <th className="p-5 text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {mocks.length === 0 ? (
                                                    <tr><td colSpan="4" className="p-8 text-center text-slate-500">No mocks found.</td></tr>
                                                ) : mocks.map(m => (
                                                    <tr key={m._id} className="hover:bg-slate-50 transition-colors">
                                                        <td className="p-5 font-medium text-slate-800">{m.title}</td>
                                                        <td className="p-5 text-slate-600">{m.durationMinutes} min</td>
                                                        <td className="p-5 text-slate-600">+{m.positiveMarks} / -{m.negativeMarks}</td>
                                                        <td className="p-5 flex gap-2 justify-end">
                                                            <Button variant="ghost" onClick={() => navigate(`/admin/mocks/edit/${m._id}`)} className="text-primary px-3 py-1 text-sm bg-primary/5 hover:bg-primary/10">Edit</Button>
                                                            <Button variant="ghost" onClick={() => deleteMock(m._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 shrink-0"><Trash2 className="w-4 h-4" /></Button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </Card>
                            )}

                            {activeTab === 'users' && (
                                <Card className="overflow-hidden p-0 border-slate-200">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-500 uppercase tracking-wider">
                                                    <th className="p-5">Name</th>
                                                    <th className="p-5">Email</th>
                                                    <th className="p-5">Verification</th>
                                                    <th className="p-5 text-right">Mocks Attempted / Results</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {users.length === 0 ? (
                                                    <tr><td colSpan="4" className="p-8 text-center text-slate-500">No users found.</td></tr>
                                                ) : users.map(user => (
                                                    <tr key={user._id} className="hover:bg-slate-50 transition-colors">
                                                        <td className="p-5 font-medium text-slate-800">{user.name}</td>
                                                        <td className="p-5 text-slate-600">{user.email}</td>
                                                        <td className="p-5">
                                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.isVerified ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                                {user.isVerified ? 'Verified' : 'Unverified'}
                                                            </span>
                                                        </td>
                                                        <td className="p-5 text-right flex flex-col items-end gap-1">
                                                            <span className="text-sm font-semibold text-slate-700">{user.results?.length || 0} Attempted</span>
                                                            {user.results && user.results.length > 0 && (
                                                                <div className="text-xs text-slate-500 flex flex-col items-end">
                                                                    {user.results.map((r, i) => (
                                                                        <span key={i} className="whitespace-nowrap">
                                                                            {r.mockId?.title || 'Unknown Mock'}: <strong className={r.finalScore >= 0 ? 'text-green-600' : 'text-red-600'}>{r.finalScore} marks</strong>
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </Card>
                            )}

                            {activeTab === 'settings' && (
                                <Card className="max-w-2xl mx-auto shadow-sm">
                                    <h3 className="text-xl font-semibold text-slate-800 mb-6">Environment Variables Manager</h3>
                                    <div className="flex flex-col gap-5">
                                        {envVars.length === 0 ? <p className="text-slate-500 text-sm">No valid keys found or unable to read file.</p> : null}
                                        {envVars.map((env, idx) => (
                                            <div key={idx} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                                                <div className="w-full sm:w-1/3 text-sm font-mono text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                                                    {env.key}
                                                </div>
                                                <Input
                                                    className="w-full sm:w-2/3 flex-1"
                                                    value={env.value}
                                                    onChange={(e) => handleEnvChange(idx, e.target.value)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="pt-8 mt-6 border-t border-slate-100">
                                        <Button onClick={saveEnv} className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3">
                                            <Save className="w-5 h-5" /> Save Changes
                                        </Button>
                                    </div>
                                </Card>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
