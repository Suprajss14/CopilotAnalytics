import { useState } from 'react';
import { Mail, Lock, ArrowRight, Activity, LineChart, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [forgotStep, setForgotStep] = useState(1);
    const [employeeId, setEmployeeId] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [msg, setMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:8080/api/auth/login', { employeeId, password });
            login(res.data.token, res.data.email, res.data.employeeId, res.data.isAdmin);
            if (res.data.isAdmin) {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyEmployee = async (e) => {
        e.preventDefault();
        setError('');
        setMsg('');
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:8080/api/auth/verify-employee', { employeeId });
            setMsg(res.data.message);
            setForgotStep(2);
        } catch (err) {
            setError(err.response?.data?.error || 'Verification failed');
        } finally {
            setLoading(false);
        }
    };

    const handleForgot = async (e) => {
        e.preventDefault();
        setError('');
        setMsg('');
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:8080/api/auth/forgot-password', { employeeId, email });
            setMsg(res.data.message);
        } catch (err) {
            console.error("FORGOT PASSWORD ERROR:", err);
            if (err.response) {
                setError(err.response.data?.error || err.response.data?.message || `Server error: ${err.response.status}`);
            } else {
                setError(`Network error: ${err.message}. Is the backend running?`);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 w-full flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background design elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-200/40 blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/30 blur-3xl pointer-events-none"></div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="flex justify-center mb-6">
                    <div className="h-16 w-16 bg-gradient-to-br from-primary-600 to-indigo-700 rounded-2xl shadow-lg shadow-primary-500/30 flex items-center justify-center transform hover:scale-105 transition-transform">
                        <LineChart className="h-8 w-8 text-white" />
                    </div>
                </div>
                <h2 className="text-center text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary-900 to-indigo-800 drop-shadow-sm">
                    Copilot Analytics
                </h2>
                <p className="mt-3 text-center text-sm font-semibold text-gray-500 tracking-wide uppercase">
                    Developer Productivity Insights
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="bg-white/80 backdrop-blur-xl py-10 px-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white/50 sm:rounded-3xl sm:px-10 animate-slide-up">
                    <h3 className="text-center text-2xl font-extrabold text-gray-900 mb-8">
                        {isForgotPassword ? 'Reset Your Password' : 'Sign in to your account'}
                    </h3>

                    {error && (
                        <div className="bg-red-50/80 backdrop-blur-sm border-l-4 border-red-500 p-4 rounded-r-lg mb-6">
                            <p className="text-sm font-semibold text-red-800">{error}</p>
                        </div>
                    )}
                    {msg && (
                        <div className="bg-green-50/80 backdrop-blur-sm border-l-4 border-green-500 p-4 rounded-r-lg mb-6">
                            <p className="text-sm font-semibold text-green-800">{msg}</p>
                        </div>
                    )}

                    {!isForgotPassword ? (
                        <form className="space-y-7" onSubmit={handleLogin}>
                            <div>
                                <label htmlFor="employeeId" className="block text-xs font-bold text-gray-600 tracking-wide uppercase mb-2">
                                    Employee ID
                                </label>
                                <div className="mt-1 relative rounded-xl shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Mail className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="employeeId"
                                        name="employeeId"
                                        type="text"
                                        required
                                        className="block w-full pl-11 py-3 border-2 border-gray-100 rounded-xl focus:ring-0 focus:border-primary-500 text-sm bg-gray-50 hover:bg-white focus:bg-white transition-all text-gray-900 font-semibold placeholder-gray-400"
                                        placeholder="e.g. EMP123"
                                        value={employeeId}
                                        onChange={(e) => setEmployeeId(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label htmlFor="password" className="block text-xs font-bold text-gray-600 tracking-wide uppercase">
                                        Password
                                    </label>
                                    <div className="text-sm">
                                        <button
                                            type="button"
                                            onClick={() => { setIsForgotPassword(true); setForgotStep(1); setError(''); setMsg(''); }}
                                            className="font-medium text-primary-600 hover:text-primary-500 transition-colors"
                                        >
                                            Forgot your password?
                                        </button>
                                    </div>
                                </div>
                                <div className="mt-1 relative rounded-xl shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        required
                                        className="block w-full pl-11 py-3 border-2 border-gray-100 rounded-xl focus:ring-0 focus:border-primary-500 text-sm bg-gray-50 hover:bg-white focus:bg-white transition-all text-gray-900 font-semibold placeholder-gray-400"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-gradient-to-r from-primary-600 to-indigo-700 hover:from-primary-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Signing in...' : 'Sign in'}
                                    {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <form className="space-y-7" onSubmit={forgotStep === 1 ? handleVerifyEmployee : handleForgot}>
                            <p className="text-sm text-gray-600 mb-4">
                                {forgotStep === 1
                                    ? "Enter your Employee ID below to verify your account."
                                    : "Employee ID verified! Now enter your associated Corporate Email address to receive the password reset link."}
                            </p>

                            {forgotStep === 1 ? (
                                <div>
                                    <label htmlFor="employeeId" className="block text-xs font-bold text-gray-600 tracking-wide uppercase mb-2">
                                        Employee ID
                                    </label>
                                    <div className="mt-1 relative rounded-xl shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Activity className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            id="employeeId"
                                            name="employeeId"
                                            type="text"
                                            required
                                            className="block w-full pl-11 py-3 border-2 border-gray-100 rounded-xl focus:ring-0 focus:border-primary-500 text-sm bg-gray-50 hover:bg-white focus:bg-white transition-all text-gray-900 font-semibold placeholder-gray-400"
                                            placeholder="e.g. EMP123"
                                            value={employeeId}
                                            onChange={(e) => setEmployeeId(e.target.value)}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <label htmlFor="email" className="block text-xs font-bold text-gray-600 tracking-wide uppercase mb-2">
                                        Corporate Email address
                                    </label>
                                    <div className="mt-1 relative rounded-xl shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            required
                                            className="block w-full pl-11 py-3 border-2 border-gray-100 rounded-xl focus:ring-0 focus:border-primary-500 text-sm bg-gray-50 hover:bg-white focus:bg-white transition-all text-gray-900 font-semibold placeholder-gray-400"
                                            placeholder="you@company.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>
                                </div>
                            )}

                            <div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-gradient-to-r from-primary-600 to-indigo-700 hover:from-primary-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Processing...' : (forgotStep === 1 ? 'Verify Employee ID' : 'Send Reset Link')}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => { setIsForgotPassword(false); setForgotStep(1); setError(''); setMsg(''); }}
                                    className="w-full py-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mt-4"
                                >
                                    &larr; Back to login
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
