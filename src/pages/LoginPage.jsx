import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';

const API_URL = 'https://mocktest-backend-hgh0.onrender.com';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const { data } = await axios.post(`${API_URL}/api/users/login`, { email, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('role', data.role);
            localStorage.setItem('name', data.name);
            if (data.role === 'admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
            <Card className="w-full max-w-sm">
                <div className="flex flex-col items-center mb-6">
                    <img src="/logo.png" alt="JAIIB Mocks Logo" className="h-12 w-auto mb-2" />
                    <h1 className="text-xl font-bold text-slate-800">JAIIB Mocks</h1>
                    <p className="text-xs text-slate-500">by knowwithhits</p>
                </div>

                <form onSubmit={handleLogin} className="flex flex-col gap-4">
                    <Input
                        label="Email Address"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                    />
                    <Input
                        label="Password"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                    />
                    {error && <p className="text-red-500 text-sm p-2 bg-red-50 rounded">{error}</p>}
                    <Button type="submit" disabled={loading} className="mt-2 text-lg py-3">
                        {loading ? 'Logging in...' : 'Login'}
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm text-slate-600">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-primary hover:underline font-medium">
                        Create one
                    </Link>
                </div>
            </Card>
            <button
                onClick={() => navigate('/admin-login')}
                className="fixed bottom-4 right-4 text-xs text-slate-400 hover:text-slate-600"
            >
                Admin Portal
            </button>
        </div>
    );
};

export default LoginPage;
