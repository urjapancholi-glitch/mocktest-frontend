import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminLoginPage from './pages/AdminLoginPage';
import UserDashboard from './pages/UserDashboard';
import MockInterface from './pages/MockInterface';
import ResultPage from './pages/ResultPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminMockEditor from './pages/AdminMockEditor';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/admin-login" element={<AdminLoginPage />} />
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/mock/:id" element={<MockInterface />} />
                <Route path="/result" element={<ResultPage />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/mocks/create" element={<AdminMockEditor />} />
                <Route path="/admin/mocks/edit/:id" element={<AdminMockEditor />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
