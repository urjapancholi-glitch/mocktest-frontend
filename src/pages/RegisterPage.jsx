import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';

const API_URL = 'https://mocktest-backend-hgh0.onrender.com';

const RegisterPage = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState('REGISTER'); // REGISTER or VERIFY
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const { data } = await axios.post(`${API_URL}/api/users/register`, { name, email, password });
            setMessage(data.message);
            setStep('VERIFY');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const { data } = await axios.post(`${API_URL}/api/auth/verify-registration`, { email, otp });
            localStorage.setItem('token', data.token);
            localStorage.setItem('role', data.role);
            localStorage.setItem('name', data.name);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
            <Card className="w-full max-w-sm">
                <div className="flex flex-col items-center mb-6">
                    <img src="/logo.png" alt="JAIIB Mocks Logo" className="h-12 w-auto mb-2" />
                    <h1 className="text-xl font-bold text-slate-800">Create Account</h1>
                    <p className="text-xs text-slate-500">JAIIB Mocks by knowwithhits</p>
                </div>

                {step === 'REGISTER' ? (
                    <form onSubmit={handleRegister} className="flex flex-col gap-4">
                        <Input
                            label="Full Name"
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Enter your name"
                            required
                        />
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
                            placeholder="Create a password"
                            required
                        />
                        {error && <p className="text-red-500 text-sm p-2 bg-red-50 rounded">{error}</p>}
                        <Button type="submit" disabled={loading} className="mt-2 text-lg py-3">
                            {loading ? 'Registering...' : 'Sign Up'}
                        </Button>
                        <div className="mt-4 text-center text-sm text-slate-600">
                            Already have an account?{' '}
                            <Link to="/" className="text-primary hover:underline font-medium">
                                Log in
                            </Link>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleVerify} className="flex flex-col gap-4">
                        <div className="p-3 bg-blue-50 text-blue-700 text-sm rounded mb-2">
                            {message || `An OTP was sent to ${email}`}
                        </div>
                        <Input
                            label="6-Digit OTP"
                            type="text"
                            maxLength="6"
                            value={otp}
                            onChange={e => setOtp(e.target.value)}
                            placeholder="123456"
                            required
                            className="text-center tracking-widest text-lg"
                        />
                        {error && <p className="text-red-500 text-sm p-2 bg-red-50 rounded">{error}</p>}
                        <Button type="submit" disabled={loading} className="mt-2 text-lg py-3">
                            {loading ? 'Verifying...' : 'Verify & Login'}
                        </Button>
                        <button
                            type="button"
                            onClick={() => setStep('REGISTER')}
                            className="text-sm text-primary hover:underline mt-4 text-center block w-full"
                        >
                            Change Email
                        </button>
                    </form>
                )}
            </Card>
        </div>
    );
};

export default RegisterPage;
