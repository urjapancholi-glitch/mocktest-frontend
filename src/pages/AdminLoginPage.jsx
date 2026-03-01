import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';

const API_URL = 'https://mocktest-backend-hgh0.onrender.com';

const AdminLoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const { data } = await axios.post(`${API_URL}/api/auth/admin-login`, { email, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('role', data.role || 'admin');
            localStorage.setItem('name', data.name || 'Admin');
            navigate('/admin/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900">
            <Card className="w-full max-w-sm !border-slate-800 !bg-slate-800">
                <div className="flex flex-col items-center mb-6">
                    <img src="/logo.png" alt="JAIIB Mocks Logo" className="h-12 w-auto mb-2" />
                    <h1 className="text-xl font-bold text-white">JAIIB Mocks Admin</h1>
                    <p className="text-xs text-slate-400 mt-1">by knowwithhits</p>
                </div>

                <form onSubmit={handleLogin} className="flex flex-col gap-4">
                    <Input
                        label={<span className="text-slate-300">Admin Email</span>}
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="!text-slate-900"
                        required
                    />
                    <Input
                        label={<span className="text-slate-300">Password</span>}
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="!text-slate-900"
                        required
                    />
                    {error && <p className="text-red-400 text-sm">{error}</p>}
                    <Button type="submit" disabled={loading} className="mt-4 py-3 !bg-white !text-slate-900 hover:!bg-slate-200">
                        {loading ? 'Authenticating...' : 'Enter Console'}
                    </Button>
                </form>
            </Card>
            <button
                onClick={() => navigate('/')}
                className="fixed bottom-4 left-4 text-xs text-slate-500 hover:text-slate-300"
            >
                return user_flow;
            </button>
        </div>
    );
};

export default AdminLoginPage;
