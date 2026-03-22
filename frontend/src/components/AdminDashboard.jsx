import { useState } from 'react';
import { Upload, LogOut, Shield, CheckCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const { token, email, logout } = useAuth();
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError('');
            setMsg('');
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            setError('Please select an Excel file to upload.');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setLoading(true);
        setError('');
        setMsg('');

        try {
            const res = await axios.post('http://localhost:8080/api/admin/upload-users', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            setMsg(res.data.message);
            setFile(null); // Clear file after successful upload
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to upload Excel file.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 w-full flex flex-col justify-center items-center py-6 px-4 sm:px-6 lg:px-8 bg-gray-50/50">
            <div className="w-full max-w-5xl bg-white/85 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-white/60 rounded-3xl lg:rounded-[2.5rem] flex flex-col max-h-[92vh] overflow-hidden">
                <nav className="bg-white/50 border-b border-gray-200/40 sticky top-0 z-50 shrink-0 backdrop-blur-md">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
                        <div className="flex justify-between items-center h-[4.5rem]">
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center">
                                    <Shield className="h-6 w-6 text-indigo-600 mr-2" />
                                    <h1 className="text-xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-800 to-indigo-600 drop-shadow-sm">
                                        Admin Setup
                                    </h1>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <span className="text-sm font-semibold tracking-wide text-gray-600 hidden sm:inline-block">Logged in as: {email}</span>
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

                <main className="flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-12 custom-scrollbar flex justify-center">
                    <div className="w-full max-w-xl">
                        <div className="text-center mb-10">
                            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-3">Upload Employee Database</h2>
                            <p className="text-gray-500 font-medium">Upload an Excel (.xlsx) file containing pre-approved employees. Column A must contain the Employee IDs, and Column B must contain the Employee Names.</p>
                        </div>

                        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-8 animate-slide-up">
                            {error && (
                                <div className="bg-red-50/80 backdrop-blur-sm border-l-4 border-red-500 p-4 rounded-r-lg mb-6">
                                    <p className="text-sm font-semibold text-red-800">{error}</p>
                                </div>
                            )}
                            {msg && (
                                <div className="bg-green-50/80 backdrop-blur-sm border-l-4 border-green-500 p-4 rounded-r-lg mb-6 flex items-center">
                                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 shrink-0" />
                                    <p className="text-sm font-semibold text-green-800">{msg}</p>
                                </div>
                            )}

                            <form onSubmit={handleUpload} className="space-y-6">
                                <div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-2xl transition-colors ${file ? 'border-primary-500 bg-primary-50/30' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'}`}>
                                    <div className="space-y-1 text-center">
                                        <div className="mx-auto h-12 w-12 text-gray-400 mb-4 flex justify-center items-center">
                                            {file ? <CheckCircle className="h-10 w-10 text-primary-500" /> : <Upload className="h-10 w-10" />}
                                        </div>
                                        <div className="flex text-sm text-gray-600 justify-center">
                                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-bold text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500 px-2">
                                                <span>{file ? 'Change file' : 'Upload a file'}</span>
                                                <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".xlsx, .xls" onChange={handleFileChange} />
                                            </label>
                                            {!file && <p className="pl-1 font-medium">or drag and drop</p>}
                                        </div>
                                        <p className="text-xs text-gray-500 font-medium">
                                            {file ? <span className="text-primary-700 font-bold">{file.name}</span> : 'Excel files only (.xlsx, .xls)'}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={!file || loading}
                                    className="w-full flex justify-center items-center py-4 px-8 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-gradient-to-r from-primary-600 to-indigo-700 hover:from-primary-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed hover:shadow-[0_6px_20px_rgba(79,70,229,0.23)] hover:-translate-y-[1px]"
                                >
                                    {loading && <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />}
                                    {loading ? 'Uploading Database...' : 'Upload Database'}
                                </button>
                            </form>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
