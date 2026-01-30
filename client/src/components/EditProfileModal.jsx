import React, { useState, useEffect } from 'react';
import { X, User, Briefcase, FileText, Image as ImageIcon } from 'lucide-react';
import api from '../api';

const EditProfileModal = ({ isOpen, onClose, user, onUpdate }) => {
    const [formData, setFormData] = useState({
        fullName: '',
        major: '',
        bio: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user && user.profile) {
            setFormData({
                fullName: user.profile.fullName || '',
                major: user.profile.major || '',
                bio: user.profile.bio || ''
            });
        }
    }, [user, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put('/users/profile', formData);
            onUpdate();
            onClose();
        } catch (error) {
            alert('Failed to update profile: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-fade-in border border-gray-100">
                {/* Decorative Header */}
                <div className="bg-brand-900 h-20 relative">
                    <div className="absolute -bottom-10 left-6">
                        <div className="w-20 h-20 rounded-2xl bg-white p-1 shadow-lg">
                            <div className="w-full h-full rounded-xl bg-brand-50 flex items-center justify-center overflow-hidden">
                                <User className="w-8 h-8 text-brand-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Close Button */}
                <div className="flex justify-end p-4">
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 pt-2 space-y-4">
                    <div className="mb-2">
                        <h2 className="text-xl font-bold text-gray-900">Edit Profile</h2>
                        <p className="text-sm text-gray-500">Update your personal information</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="flex items-center text-sm font-semibold text-gray-700 mb-1">
                                <User className="w-4 h-4 mr-2 text-brand-600" />
                                Full Name
                            </label>
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="e.g. Alex Johnson"
                                className="w-full rounded-xl border border-gray-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 transition"
                            />
                        </div>

                        <div>
                            <label className="flex items-center text-sm font-semibold text-gray-700 mb-1">
                                <Briefcase className="w-4 h-4 mr-2 text-brand-600" />
                                Major / Specialization
                            </label>
                            <input
                                type="text"
                                name="major"
                                value={formData.major}
                                onChange={handleChange}
                                placeholder="e.g. Computer Science"
                                className="w-full rounded-xl border border-gray-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 transition"
                            />
                        </div>



                        <div>
                            <label className="flex items-center text-sm font-semibold text-gray-700 mb-1">
                                <FileText className="w-4 h-4 mr-2 text-brand-600" />
                                Bio
                            </label>
                            <textarea
                                name="bio"
                                rows="3"
                                value={formData.bio}
                                onChange={handleChange}
                                placeholder="Tell us about yourself..."
                                className="w-full rounded-xl border border-gray-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 transition resize-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3 text-sm font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] px-4 py-3 text-sm font-bold text-white bg-brand-900 rounded-xl hover:bg-brand-800 transition-all shadow-md shadow-brand-900/20 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Profile'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProfileModal;
