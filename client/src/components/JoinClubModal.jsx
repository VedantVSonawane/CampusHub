import React, { useState } from 'react';
import { X, User, BookOpen, GraduationCap, PenTool } from 'lucide-react';

const JoinClubModal = ({ isOpen, onClose, clubName, user, onSubmit }) => {
    const [formData, setFormData] = useState({
        school: 'Engineering',
        classDiv: '',
        skills: ''
    });
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await onSubmit(formData);
            onClose();
        } catch (error) {
            console.error('Submit handle error:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="bg-brand-800 p-8 text-white relative">
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                    <h2 className="text-2xl font-bold mb-1">Join {clubName}</h2>
                    <p className="text-brand-100/80 text-sm">Fill out your details to apply for membership.</p>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    {/* Read-Only Identity Section */}
                    <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center">
                            <User className="w-3 h-3 mr-1" />
                            Applicant Identity
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[11px] text-gray-400 font-medium">Full Name</label>
                                <p className="text-sm font-bold text-gray-800">{user?.profile?.fullName || 'Academic Student'}</p>
                            </div>
                            <div>
                                <label className="text-[11px] text-gray-400 font-medium">Email Address</label>
                                <p className="text-sm font-bold text-gray-800">{user?.email}</p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* School Select */}
                        <div>
                            <label className="flex items-center text-sm font-bold text-gray-700 mb-2">
                                <GraduationCap className="w-4 h-4 mr-2 text-brand-800" />
                                Select Your School
                            </label>
                            <select
                                name="school"
                                value={formData.school}
                                onChange={handleChange}
                                className="w-full bg-white border border-gray-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-800/20 focus:border-brand-800 transition-all font-medium text-gray-700"
                            >
                                <option value="Engineering">School of Engineering</option>
                                <option value="Management">School of Management</option>
                                <option value="Design">School of Design</option>
                                <option value="Media">School of Media</option>
                            </select>
                        </div>

                        {/* Class & Division */}
                        <div>
                            <label className="flex items-center text-sm font-bold text-gray-700 mb-2">
                                <BookOpen className="w-4 h-4 mr-2 text-brand-800" />
                                Class & Division
                            </label>
                            <input
                                type="text"
                                name="classDiv"
                                required
                                value={formData.classDiv}
                                onChange={handleChange}
                                placeholder="e.g. TY-B, FY-CS-A"
                                className="w-full border border-gray-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-800/20 focus:border-brand-800 transition-all font-medium"
                            />
                        </div>

                        {/* Skills / Why Join */}
                        <div>
                            <label className="flex items-center text-sm font-bold text-gray-700 mb-2">
                                <PenTool className="w-4 h-4 mr-2 text-brand-800" />
                                Skills & Motivation
                            </label>
                            <textarea
                                name="skills"
                                required
                                rows="4"
                                value={formData.skills}
                                onChange={handleChange}
                                placeholder="Tell us about your skills and why you want to join this club..."
                                className="w-full border border-gray-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-800/20 focus:border-brand-800 transition-all font-medium resize-none"
                            />
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-6 py-4 rounded-xl bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-[2] px-6 py-4 rounded-xl bg-brand-800 text-white font-bold shadow-lg shadow-brand-800/20 hover:bg-brand-900 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0"
                            >
                                {submitting ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default JoinClubModal;
