import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { LogOut, Calendar, CheckSquare, Send, ChevronDown, CheckCircle, Activity, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const USE_CASE_QUESTIONS = {
    "Business requirement - Story creation": {
        q1: "How many stories did Copilot help you create today?",
        q2: "How many stories did you write manually?"
    },
    "Development - Code generation": {
        q1: "How many lines of code did Copilot generate for you today?",
        q2: "How many lines of code did you write manually?"
    },
    "Development - Unit test case generation": {
        q1: "How many unit tests did Copilot generate?",
        q2: "How many unit tests did you write manually?"
    },
    "Testing - Writing test cases": {
        q1: "How many test cases did Copilot help you write?",
        q2: "How many test cases did you write manually?"
    },
    "Documentation": {
        q1: "How many pages or blocks of documentation did Copilot generate?",
        q2: "How many pages or blocks did you write manually?"
    }
};

const USE_CASES = Object.keys(USE_CASE_QUESTIONS);

const Dashboard = () => {
    const { token, email, isAdmin, logout } = useAuth();
    const [missingDates, setMissingDates] = useState([]);
    const [selectedDate, setSelectedDate] = useState('');
    const [loadingDates, setLoadingDates] = useState(true);
    const navigate = useNavigate();

    // Questions State
    const [q1Leave, setQ1Leave] = useState(''); // "Yes" or "No"
    const [q2License, setQ2License] = useState(''); // "Yes" or "No"
    const [q3Copilot, setQ3Copilot] = useState(''); // "Yes" or "No"

    // Sub states
    const [notUsingReason, setNotUsingReason] = useState('');
    const [subOptions, setSubOptions] = useState([]);
    const [answers, setAnswers] = useState({});

    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        fetchMissingDates();
    }, []);

    const fetchMissingDates = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/reports/missing-dates', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const dates = res.data;
            setMissingDates(dates);
            if (dates.length > 0) {
                setSelectedDate(dates[0]);
            } else {
                setSelectedDate(new Date().toISOString().split('T')[0]);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingDates(false);
        }
    };

    const handleSubOptionToggle = (option) => {
        let newOpts = subOptions.includes(option)
            ? subOptions.filter(o => o !== option)
            : [...subOptions, option];
        setSubOptions(newOpts);
    };

    const handleAnswerChange = (useCase, field, value) => {
        setAnswers(prev => ({
            ...prev,
            [useCase]: {
                ...prev[useCase],
                [field]: value
            }
        }));
    };

    const handleSubmit = async () => {
        if (!selectedDate) {
            alert('Please select a date.');
            return;
        }

        let finalStatus = '';
        // let finalDetails = {}; // Removed as per instruction

        // Validation & Structure
        if (!q1Leave) { alert('Please answer if you were on leave.'); return; }

        let useCaseDetailsArray = []; // Added as per instruction

        if (q1Leave === 'Yes') {
            finalStatus = 'LEAVE';
        } else {
            if (!q2License) { alert('Please answer if you have a Copilot license.'); return; }

            if (q2License === 'No') {
                finalStatus = 'NO_LICENSE';
            } else {
                if (!q3Copilot) { alert('Please answer if you are using Copilot.'); return; }

                if (q3Copilot === 'No') {
                    if (!notUsingReason) { alert('Please provide a reason for not using Copilot.'); return; }
                    finalStatus = 'NOT_USING';
                    // finalDetails = { reason: notUsingReason }; // Removed as per instruction
                } else {
                    if (subOptions.length === 0) { alert('Please select at least one use case.'); return; }

                    // Option to strictly validate that all number fields are filled here..
                    finalStatus = 'ACTIVE';
                    // finalDetails = { useCases: subOptions, answers: answers }; // Removed as per instruction
                    useCaseDetailsArray = subOptions.map(uc => ({ // Added as per instruction
                        useCaseName: uc,
                        q1Answer: parseInt(answers[uc]?.q1Input) || null,
                        q2Answer: parseInt(answers[uc]?.q2Input) || null
                    }));
                }
            }
        }

        setSubmitting(true);
        setSuccessMessage('');
        try {
            const payload = {
                reportDate: selectedDate,
                status: finalStatus,
                q1Leave: q1Leave === 'Yes', // Added as per instruction
                q2License: q2License === 'Yes', // Added as per instruction
                q3Copilot: q3Copilot === 'Yes', // Added as per instruction
                notUsingReason: notUsingReason || null, // Added as per instruction
                useCaseDetails: useCaseDetailsArray // Added as per instruction
            };

            await axios.post('http://localhost:8080/api/reports', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setSuccessMessage('Report submitted successfully!');

            // Reset Form State completely
            setQ1Leave('');
            setQ2License('');
            setQ3Copilot('');
            setNotUsingReason('');
            setSubOptions([]);
            setAnswers({});

            setTimeout(() => {
                setSuccessMessage('');
                setLoadingDates(true);
                fetchMissingDates();
            }, 4000);

        } catch (err) {
            alert(err.response?.data?.error || 'Failed to submit report');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex-1 w-full flex flex-col justify-center items-center py-6 px-4 sm:px-6 lg:px-8">
            <div className="w-full max-w-7xl bg-white/85 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-white/60 rounded-3xl lg:rounded-[2.5rem] flex flex-col max-h-[92vh] overflow-hidden">
                <nav className="bg-white/50 border-b border-gray-200/40 sticky top-0 z-50 shrink-0 backdrop-blur-md">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
                        <div className="flex justify-between h-[4.5rem]">
                            <div className="flex items-center">
                                <Activity className="h-6 w-6 text-primary-600 mr-2" />
                                <h1 className="text-2xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary-800 to-indigo-600 drop-shadow-sm">
                                    Copilot Analytics
                                </h1>
                            </div>
                            <div className="flex items-center space-x-4">
                                <span className="text-sm font-semibold tracking-wide text-gray-600 hidden sm:inline-block">{email}</span>
                                {isAdmin && (
                                    <button
                                        onClick={() => navigate('/admin')}
                                        className="inline-flex items-center px-4 py-2 border-2 border-transparent text-sm font-bold rounded-xl text-primary-700 bg-primary-50 hover:bg-primary-100 transition-all shadow-sm"
                                    >
                                        <Shield className="h-4 w-4 mr-2" />
                                        Admin Panel
                                    </button>
                                )}
                                <button
                                    onClick={logout}
                                    className="inline-flex items-center px-4 py-2 border-2 border-transparent text-sm font-bold rounded-xl text-gray-600 bg-gray-100/50 hover:bg-red-50 hover:text-red-700 hover:border-red-100 transition-all shadow-sm"
                                >
                                    <LogOut className="h-4 w-4 mr-2" />
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    </div>
                </nav>

                <main className="flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-8 custom-scrollbar">

                    {successMessage ? (
                        <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-green-100 flex flex-col items-center justify-center p-16 animate-slide-up text-center mt-8">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
                                <CheckCircle className="h-10 w-10 text-green-600 animate-pulse-slow" />
                            </div>
                            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 tracking-tight mb-4">
                                Thank You!
                            </h2>
                            <p className="text-lg font-medium text-gray-600 max-w-md">
                                Your Copilot usage report for <span className="font-bold text-gray-800">{selectedDate}</span> has been submitted successfully.
                            </p>
                            <p className="text-sm font-semibold text-gray-400 mt-8 animate-pulse">
                                Loading next pending date...
                            </p>
                        </div>
                    ) : !loadingDates && missingDates.length === 0 ? (
                        <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-indigo-100 flex flex-col items-center justify-center p-16 animate-slide-up text-center mt-8">
                            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                                <CheckSquare className="h-10 w-10 text-primary-600" />
                            </div>
                            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-700 to-indigo-600 tracking-tight mb-4">
                                All Caught Up!
                            </h2>
                            <p className="text-lg font-medium text-gray-600 max-w-md">
                                You have filled out all required Copilot usage reports. There are no pending dates right now.
                            </p>
                            <p className="text-sm font-semibold text-gray-400 mt-8">
                                Check back tomorrow for the next report.
                            </p>
                        </div>
                    ) : (
                        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50 overflow-hidden mb-8 animate-slide-up">
                            <div className="p-8 border-b border-gray-100 bg-gradient-to-b from-gray-50/50 to-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                                <div>
                                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Daily Usage Questionnaire</h2>
                                    <p className="text-sm font-medium text-gray-500 mt-1.5">Please fill in your Copilot activity progressively.</p>
                                </div>

                                <div className="relative min-w-[200px]">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Calendar className="h-4 w-4 text-gray-400" />
                                    </div>
                                    <select
                                        className="block w-full pl-10 pr-10 py-3 text-sm font-medium border-gray-200 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 bg-white/50 hover:bg-white cursor-pointer appearance-none shadow-sm transition-all text-gray-700"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        disabled={loadingDates || missingDates.length === 0}
                                    >
                                        {loadingDates && <option>Loading dates...</option>}
                                        {!loadingDates && missingDates.map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                        <ChevronDown className="h-4 w-4 text-gray-400" />
                                    </div>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="flex flex-col lg:flex-row gap-8">
                                    {/* Left Column: Progressive Core Flow */}
                                    <div className="w-full lg:w-1/3 space-y-8 flex-shrink-0">

                                        {/* Question 1 */}
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-900 mb-3 ml-1 tracking-wide uppercase">1. Were/Are you on leave?</h3>
                                            <div className="flex gap-3">
                                                <button onClick={() => { setQ1Leave('Yes'); setQ2License(''); setQ3Copilot(''); }} className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold transition-all duration-300 ${q1Leave === 'Yes' ? 'bg-primary-900 text-white border-primary-900 shadow-md shadow-primary-900/20 translate-y-[-2px]' : 'bg-white text-gray-600 border-gray-100 hover:border-gray-300 hover:bg-gray-50'}`}>Yes</button>
                                                <button onClick={() => { setQ1Leave('No'); }} className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold transition-all duration-300 ${q1Leave === 'No' ? 'bg-primary-900 text-white border-primary-900 shadow-md shadow-primary-900/20 translate-y-[-2px]' : 'bg-white text-gray-600 border-gray-100 hover:border-gray-300 hover:bg-gray-50'}`}>No</button>
                                            </div>
                                        </div>

                                        {/* Question 2 */}
                                        {q1Leave === 'No' && (
                                            <div className="animate-fade-in-down">
                                                <h3 className="text-sm font-bold text-gray-900 mb-3 ml-1 tracking-wide uppercase">2. Are you having Copilot license?</h3>
                                                <div className="flex gap-3">
                                                    <button onClick={() => { setQ2License('Yes'); }} className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold transition-all duration-300 ${q2License === 'Yes' ? 'bg-primary-900 text-white border-primary-900 shadow-md shadow-primary-900/20 translate-y-[-2px]' : 'bg-white text-gray-600 border-gray-100 hover:border-gray-300 hover:bg-gray-50'}`}>Yes</button>
                                                    <button onClick={() => { setQ2License('No'); setQ3Copilot(''); }} className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold transition-all duration-300 ${q2License === 'No' ? 'bg-primary-900 text-white border-primary-900 shadow-md shadow-primary-900/20 translate-y-[-2px]' : 'bg-white text-gray-600 border-gray-100 hover:border-gray-300 hover:bg-gray-50'}`}>No</button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Question 3 */}
                                        {q1Leave === 'No' && q2License === 'Yes' && (
                                            <div className="animate-fade-in-down">
                                                <h3 className="text-sm font-bold text-gray-900 mb-3 ml-1 tracking-wide uppercase">3. Are you using Copilot?</h3>
                                                <div className="flex gap-3">
                                                    <button onClick={() => { setQ3Copilot('Yes'); setNotUsingReason(''); }} className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold transition-all duration-300 ${q3Copilot === 'Yes' ? 'bg-primary-900 text-white border-primary-900 shadow-md shadow-primary-900/20 translate-y-[-2px]' : 'bg-white text-gray-600 border-gray-100 hover:border-gray-300 hover:bg-gray-50'}`}>Yes</button>
                                                    <button onClick={() => { setQ3Copilot('No'); setSubOptions([]); }} className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold transition-all duration-300 ${q3Copilot === 'No' ? 'bg-primary-900 text-white border-primary-900 shadow-md shadow-primary-900/20 translate-y-[-2px]' : 'bg-white text-gray-600 border-gray-100 hover:border-gray-300 hover:bg-gray-50'}`}>No</button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Submit Button on Left Side for simpler exits */}
                                        {(q1Leave === 'Yes' || q2License === 'No' || (q3Copilot === 'No' && notUsingReason)) && (
                                            <div className="pt-8 animate-fade-in">
                                                <button onClick={handleSubmit} disabled={submitting} className="w-full flex justify-center items-center py-4 px-8 rounded-xl text-white bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 font-bold shadow-[0_4px_14px_0_rgb(79,70,229,0.39)] transition-all hover:shadow-[0_6px_20px_rgba(79,70,229,0.23)] hover:-translate-y-[1px]">
                                                    {submitting ? 'Authenticating & Submitting...' : 'Submit Final Report'} {!submitting && <Send className="ml-2 h-4 w-4" />}
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Right Column: Dynamic Form Flow */}
                                    <div className="w-full lg:w-2/3">
                                        {/* Case A: Not using Copilot Reasons */}
                                        {q3Copilot === 'No' && (
                                            <div className="animate-fade-in space-y-6 lg:border-l lg:border-t-0 border-t lg:pl-8 lg:pt-0 pt-6 border-gray-100 min-h-[300px]">
                                                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Reason for not using Copilot</h3>

                                                <label className={`relative flex cursor-pointer rounded-2xl border-2 p-5 shadow-sm transition-all duration-300 mb-4 group ${notUsingReason === 'DontKnow' ? 'border-primary-600 bg-primary-50/30 shadow-primary-600/10' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50 hover:shadow-md'}`}>
                                                    <input type="radio" className="sr-only" checked={notUsingReason === 'DontKnow'} onChange={() => setNotUsingReason('DontKnow')} />
                                                    <div className={`text-sm font-semibold mt-0.5 ${notUsingReason === 'DontKnow' ? 'text-primary-900' : 'text-gray-600 group-hover:text-gray-900'}`}>1. I don't know how to use it.</div>
                                                    {notUsingReason === 'DontKnow' && <CheckCircle className="h-6 w-6 text-primary-600 ml-auto animate-fade-in shrink-0" />}
                                                </label>

                                                <label className={`relative flex cursor-pointer rounded-2xl border-2 p-5 shadow-sm transition-all duration-300 group ${notUsingReason === 'NoRelevantWork' ? 'border-primary-600 bg-primary-50/30 shadow-primary-600/10' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50 hover:shadow-md'}`}>
                                                    <input type="radio" className="sr-only" checked={notUsingReason === 'NoRelevantWork'} onChange={() => setNotUsingReason('NoRelevantWork')} />
                                                    <div className={`text-sm font-semibold mt-0.5 leading-relaxed ${notUsingReason === 'NoRelevantWork' ? 'text-primary-900' : 'text-gray-600 group-hover:text-gray-900'}`}>2. My work doesn't have anything which can be worked upon using Copilot.</div>
                                                    {notUsingReason === 'NoRelevantWork' && <CheckCircle className="h-6 w-6 text-primary-600 ml-auto animate-fade-in shrink-0" />}
                                                </label>
                                            </div>
                                        )}

                                        {/* Case B: Using Copilot -> Multi Options */}
                                        {q3Copilot === 'Yes' && (
                                            <div className="animate-fade-in space-y-6 lg:border-l lg:border-t-0 border-t lg:pl-8 lg:pt-0 pt-6 border-gray-100 min-h-[300px]">
                                                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Specific Use Cases</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                                                    {USE_CASES.map((uc) => (
                                                        <label key={uc} className={`flex items-start p-4 border-2 rounded-2xl cursor-pointer transition-all duration-300 group ${subOptions.includes(uc) ? 'bg-primary-50/50 border-primary-500 shadow-sm shadow-primary-500/10 -translate-y-[1px]' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50 hover:shadow-sm'}`}>
                                                            <input
                                                                type="checkbox"
                                                                className="mt-1 w-4 h-4 text-primary-600 bg-white border-gray-300 rounded focus:ring-primary-500 shrink-0 transition-colors"
                                                                checked={subOptions.includes(uc)}
                                                                onChange={() => handleSubOptionToggle(uc)}
                                                            />
                                                            <span className={`ml-3 text-sm font-semibold leading-relaxed transition-colors tracking-tight ${subOptions.includes(uc) ? 'text-primary-900' : 'text-gray-600 group-hover:text-gray-900'}`}>{uc}</span>
                                                        </label>
                                                    ))}
                                                </div>

                                                {/* Dynamic Detailed Quantitative Questions */}
                                                {subOptions.length > 0 && (
                                                    <div className="space-y-6 mt-6">
                                                        {subOptions.map(uc => {
                                                            const qs = USE_CASE_QUESTIONS[uc];
                                                            return (
                                                                <div key={uc} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-[0_2px_10px_rgb(0,0,0,0.02)] animate-slide-up">
                                                                    <h4 className="text-sm tracking-wide font-extrabold text-primary-900 mb-5 flex items-center bg-primary-50 inline-flex px-3 py-1 rounded-lg">
                                                                        <CheckSquare className="w-4 h-4 mr-2 text-primary-600" />
                                                                        {uc}
                                                                    </h4>
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                                        <div className="group">
                                                                            <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide group-hover:text-primary-600 transition-colors">{qs.q1}</label>
                                                                            <input
                                                                                type="number"
                                                                                min="0"
                                                                                className="w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:ring-0 focus:border-primary-500 text-sm bg-gray-50 hover:bg-white focus:bg-white transition-all text-gray-800 font-semibold placeholder-gray-300"
                                                                                placeholder="e.g. 50"
                                                                                value={answers[uc]?.q1Input || ''}
                                                                                onChange={(e) => handleAnswerChange(uc, 'q1Input', e.target.value)}
                                                                            />
                                                                        </div>
                                                                        <div className="group">
                                                                            <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide group-hover:text-primary-600 transition-colors">{qs.q2}</label>
                                                                            <input
                                                                                type="number"
                                                                                min="0"
                                                                                className="w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:ring-0 focus:border-primary-500 text-sm bg-gray-50 hover:bg-white focus:bg-white transition-all text-gray-800 font-semibold placeholder-gray-300"
                                                                                placeholder="e.g. 150"
                                                                                value={answers[uc]?.q2Input || ''}
                                                                                onChange={(e) => handleAnswerChange(uc, 'q2Input', e.target.value)}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })}

                                                        {/* Submit Button for Active Workflow */}
                                                        <div className="pt-8 animate-fade-in-down">
                                                            <button onClick={handleSubmit} disabled={submitting} className="w-full sm:w-auto flex justify-center items-center py-4 px-12 rounded-xl text-white bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 font-bold shadow-[0_4px_14px_0_rgb(79,70,229,0.39)] transition-all hover:shadow-[0_6px_20px_rgba(79,70,229,0.23)] hover:-translate-y-[1px]">
                                                                {submitting ? 'Authenticating & Submitting...' : 'Submit Final Report'} {!submitting && <Send className="ml-2 h-4 w-4" />}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Default Empty State */}
                                        {!q3Copilot && (
                                            <div className="hidden lg:flex w-full h-full items-center justify-center border-l border-gray-100 pl-8 min-h-[300px]">
                                                <div className="text-center text-gray-400">
                                                    <Activity className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                                    <p className="text-sm">Proceed through the questions to view details</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
