import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight } from 'lucide-react';
import api from '../api';

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/register', formData);

            // Auto login on successful registration
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            navigate('/');
        } catch (err) {
            console.error('Registration Error:', err);
            const message = err.response?.data?.message || 'Registration failed. Please try again.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 animate-fade-in">
                {/* Branding Header */}
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-brand-800 rounded-3xl flex items-center justify-center text-white font-black text-3xl mx-auto mb-6 shadow-xl shadow-brand-800/20">
                        C
                    </div>
                    <h1 className="text-3xl font-black text-brand-900 tracking-tight mb-2">Clubs & Events</h1>
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-[0.2em]">Join Your Campus Community</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-bold animate-shake">
                        {error}
                    </div>
                )}

                {/* Registration Form */}
                <form onSubmit={handleRegister} className="space-y-5">
                    <div className="space-y-1">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Academic Name</label>
                        <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-brand-800 transition-colors" />
                            <input
                                name="fullName"
                                type="text"
                                required
                                value={formData.fullName}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-800/5 focus:border-brand-800 transition-all font-bold text-sm"
                                placeholder="John Doe"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">University Email</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-brand-800 transition-colors" />
                            <input
                                name="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-800/5 focus:border-brand-800 transition-all font-bold text-sm"
                                placeholder="student@university.edu"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Secure Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-brand-800 transition-colors" />
                            <input
                                name="password"
                                type="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-800/5 focus:border-brand-800 transition-all font-bold text-sm"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-brand-800 text-white rounded-[1.5rem] py-4 font-black uppercase tracking-[0.2em] text-xs hover:bg-brand-900 transition-all shadow-xl shadow-brand-800/20 flex items-center justify-center gap-2 group/btn disabled:opacity-50 hover:-translate-y-1"
                    >
                        {loading ? 'Creating Account...' : 'Initialize Access'}
                        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-gray-400 text-xs font-bold">
                        Member already?{' '}
                        <Link to="/login" className="text-brand-800 hover:underline">
                            Authorize Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
