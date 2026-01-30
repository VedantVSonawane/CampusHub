import React, { useState } from 'react';
import { X, Shield, Mail, FileText, Info, Users } from 'lucide-react';
import api from '../api';

const CreateClubModal = ({ isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        facultyEmail: '',
        presidentEmail: '',
        logoUrl: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            await api.post('/clubs', formData);
            onSuccess();
            onClose();
            // Reset form
            setFormData({
                name: '',
                description: '',
                facultyEmail: '',
                presidentEmail: '',
                logoUrl: ''
            });
        } catch (err) {
            console.error('Create Club Error:', err);
            setError(err.response?.data?.message || 'Failed to create club. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border border-white/20">

                {/* Header */}
                <div className="bg-brand-900 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors z-10"
                    >
                        <X className="w-6 h-6" />
                    </button>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md">
                            <Shield className="w-6 h-6" />
                        </div>
                        <h2 className="text-2xl font-black tracking-tight">Register New Club</h2>
                    </div>
                    <p className="text-brand-100/70 text-sm font-medium">Provision a new student community and assign leadership.</p>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-6">
                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl text-sm font-bold flex items-center gap-3 animate-shake">
                            <Info className="w-5 h-5 shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Club Name */}
                        <div>
                            <label className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2.5 ml-1">
                                Club Identity
                            </label>
                            <div className="relative group">
                                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-brand-800 transition-colors" />
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g. AI & Robotics Club"
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-800/10 focus:border-brand-800 transition-all font-bold text-gray-700"
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2.5 ml-1">
                                Mission Statement
                            </label>
                            <div className="relative group">
                                <FileText className="absolute left-4 top-4 w-5 h-5 text-gray-400 group-focus-within:text-brand-800 transition-colors" />
                                <textarea
                                    name="description"
                                    required
                                    rows="3"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Briefly describe the club's purpose and upcoming goals..."
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-800/10 focus:border-brand-800 transition-all font-medium text-gray-700 resize-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Faculty Email */}
                            <div>
                                <label className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2.5 ml-1">
                                    Faculty Supervisor
                                </label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-brand-800 transition-colors" />
                                    <input
                                        type="email"
                                        name="facultyEmail"
                                        required
                                        value={formData.facultyEmail}
                                        onChange={handleChange}
                                        placeholder="faculty@pcu.edu"
                                        className="w-full pl-10 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-800/10 focus:border-brand-800 transition-all font-bold text-sm text-gray-700"
                                    />
                                </div>
                            </div>

                            {/* President Email */}
                            <div>
                                <label className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2.5 ml-1">
                                    Student President
                                </label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-brand-800 transition-colors" />
                                    <input
                                        type="email"
                                        name="presidentEmail"
                                        required
                                        value={formData.presidentEmail}
                                        onChange={handleChange}
                                        placeholder="student@pcu.edu"
                                        className="w-full pl-10 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-800/10 focus:border-brand-800 transition-all font-bold text-sm text-gray-700"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Optional Logo URL */}
                        <div>
                            <label className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2.5 ml-1">
                                Brand Asset (Optional Logo URL)
                            </label>
                            <input
                                type="url"
                                name="logoUrl"
                                value={formData.logoUrl}
                                onChange={handleChange}
                                placeholder="https://example.com/logo.png"
                                className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-800/10 focus:border-brand-800 transition-all font-medium text-sm text-gray-700"
                            />
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-6 py-4 rounded-2xl bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-all"
                            >
                                Dismiss
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-[2] px-6 py-4 rounded-2xl bg-brand-800 text-white font-bold shadow-xl shadow-brand-800/20 hover:bg-brand-900 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:translate-y-0"
                            >
                                {submitting ? 'Creating Club...' : 'Provision Community'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateClubModal;
