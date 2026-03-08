import { useState } from 'react';
import { Lock, CheckCircle2, ArrowRight, Loader2, KeyRound } from 'lucide-react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const rawToken = searchParams.get('token');
    const token = rawToken ? rawToken.trim() : null;
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [msg, setMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (!token) {
            setError('No reset token provided');
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post('http://localhost:8080/api/auth/reset-password', {
                token,
                password
            });
            setMsg(res.data.message);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to complete reset');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 w-full flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-200/40 blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/30 blur-3xl pointer-events-none"></div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="flex justify-center mb-6">
                    <div className="h-16 w-16 bg-gradient-to-br from-primary-600 to-indigo-700 rounded-2xl shadow-lg shadow-primary-500/30 flex items-center justify-center transform hover:scale-105 transition-transform">
                        <KeyRound className="h-8 w-8 text-white" />
                    </div>
                </div>
                <h2 className="text-center text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary-900 to-indigo-800 drop-shadow-sm">
                    Reset Password
                </h2>
                <p className="mt-3 text-center text-sm font-semibold text-gray-500 tracking-wide uppercase">
                    Choose a strong, new password
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="bg-white/80 backdrop-blur-xl py-10 px-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white/50 sm:rounded-3xl sm:px-10 animate-slide-up">
                    <form className="space-y-7" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50/80 backdrop-blur-sm border-l-4 border-red-500 p-4 rounded-r-lg">
                                <p className="text-sm font-semibold text-red-800">{error}</p>
                            </div>
                        )}
                        {msg && (
                            <div className="bg-green-50/80 backdrop-blur-sm border-l-4 border-green-500 p-4 rounded-r-lg">
                                <p className="text-sm font-semibold text-green-800">{msg} Redirecting...</p>
                            </div>
                        )}

                        <div className="space-y-6">
                            <div>
                                <label htmlFor="password" className="block text-xs font-bold text-gray-600 tracking-wide uppercase mb-2">
                                    New Password
                                </label>
                                <div className="mt-1 relative rounded-xl shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="password"
                                        type="password"
                                        required
                                        className="block w-full pl-11 py-3 border-2 border-gray-100 rounded-xl focus:ring-0 focus:border-primary-500 text-sm bg-gray-50 hover:bg-white focus:bg-white transition-all text-gray-900 font-semibold placeholder-gray-400"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        minLength={6}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="block text-xs font-bold text-gray-600 tracking-wide uppercase mb-2">
                                    Confirm New Password
                                </label>
                                <div className="mt-1 relative rounded-xl shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="confirmPassword"
                                        type="password"
                                        required
                                        className="block w-full pl-11 py-3 border-2 border-gray-100 rounded-xl focus:ring-0 focus:border-primary-500 text-sm bg-gray-50 hover:bg-white focus:bg-white transition-all text-gray-900 font-semibold placeholder-gray-400"
                                        placeholder="••••••••"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        minLength={6}
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-[0_4px_14px_0_rgb(79,70,229,0.39)] text-sm font-bold text-white bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 transition-all hover:shadow-[0_6px_20px_rgba(79,70,229,0.23)] hover:-translate-y-[1px]"
                            >
                                {loading && <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />}
                                Reset Password
                            </button>
                        </div>
                    </form>

                    <div className="mt-8 text-center text-sm font-medium text-gray-500 border-t border-gray-100 pt-6">
                        <span className="cursor-pointer font-bold text-primary-600 hover:text-primary-800 transition-colors" onClick={() => navigate('/login')}>
                            Back to sign in
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
