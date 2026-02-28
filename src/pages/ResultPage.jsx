import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import Card from '../components/Card';
import Button from '../components/Button';
import { CheckCircle2, XCircle, MinusCircle, Trophy, ArrowRight } from 'lucide-react';

const ResultPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { result, mock } = location.state || {};

    if (!result || !mock) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <h2 className="text-xl font-medium text-slate-800 mb-4">No result data found.</h2>
                <Button onClick={() => navigate('/dashboard')}>Return to Dashboard</Button>
            </div>
        );
    }

    const data = [
        { name: 'Correct', value: result.correctCount, color: '#22c55e' },
        { name: 'Incorrect', value: result.incorrectCount, color: '#ef4444' },
        { name: 'Unattempted', value: result.unattemptedCount, color: '#94a3b8' }
    ].filter(item => item.value > 0);

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Result Summary</h1>
                        <p className="text-slate-500 mt-1 cursor-default">{mock.title}</p>
                    </div>
                    <Button variant="secondary" onClick={() => navigate('/dashboard')} className="flex items-center gap-2">
                        Back to Dashboard <ArrowRight className="w-4 h-4" />
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="flex flex-col items-center justify-center py-8 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                        <Trophy className="w-12 h-12 text-primary mb-4" />
                        <p className="text-sm font-medium text-slate-600 uppercase tracking-wide">Final Score</p>
                        <p className="text-5xl font-bold text-primary mt-2">{result.finalScore}</p>
                    </Card>

                    <Card className="md:col-span-2 flex items-center justify-center h-[300px]">
                        {data.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {data.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="text-slate-500">No chart data</p>
                        )}
                    </Card>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <Card className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 text-green-600 rounded-xl"><CheckCircle2 className="w-6 h-6" /></div>
                        <div>
                            <p className="text-2xl font-semibold text-slate-900">{result.correctCount}</p>
                            <p className="text-sm text-slate-500 font-medium">Correct Answers</p>
                        </div>
                    </Card>
                    <Card className="flex items-center gap-4">
                        <div className="p-3 bg-red-100 text-red-600 rounded-xl"><XCircle className="w-6 h-6" /></div>
                        <div>
                            <p className="text-2xl font-semibold text-slate-900">{result.incorrectCount}</p>
                            <p className="text-sm text-slate-500 font-medium">Incorrect Answers</p>
                        </div>
                    </Card>
                    <Card className="flex items-center gap-4">
                        <div className="p-3 bg-slate-100 text-slate-600 rounded-xl"><MinusCircle className="w-6 h-6" /></div>
                        <div>
                            <p className="text-2xl font-semibold text-slate-900">{result.unattemptedCount}</p>
                            <p className="text-sm text-slate-500 font-medium">Unattempted</p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ResultPage;
