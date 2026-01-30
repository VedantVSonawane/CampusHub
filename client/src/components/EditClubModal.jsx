import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import api from '../api';

const EditClubModal = ({ isOpen, onClose, club, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        bannerUrl: '',
        logoUrl: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (club) {
            setFormData({
                name: club.name || '',
                description: club.description || '',
                bannerUrl: club.bannerUrl || '',
                logoUrl: club.logoUrl || ''
            });
        }
    }, [club, isOpen]);

    if (!isOpen || !club) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put(`/clubs/${club.id}`, formData);
            onSuccess();
            onClose();
        } catch (error) {
            alert('Failed to update club: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-fade-in border border-gray-100">
                {/* Header */}
                <div className="flex items-center justify-between p-8 border-b border-gray-50 bg-gray-50/50">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 leading-tight">
                            Edit {club.name}
                        </h2>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Refine Organization Identity</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white rounded-2xl transition-all shadow-sm">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 px-1">Club Entity Name</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full rounded-2xl border border-gray-100 p-4 focus:outline-none focus:ring-4 focus:ring-brand-800/5 focus:border-brand-800 transition-all font-bold text-sm bg-gray-50/30"
                                placeholder="Organization Name"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 px-1">Mission Description</label>
                            <textarea
                                required
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows="4"
                                className="w-full rounded-2xl border border-gray-100 p-4 focus:outline-none focus:ring-4 focus:ring-brand-800/5 focus:border-brand-800 transition-all font-bold text-sm bg-gray-50/30 resize-none"
                                placeholder="What is your club's primary objective?"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 px-1">Identity Logo URL</label>
                                <input
                                    type="url"
                                    value={formData.logoUrl}
                                    onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                                    className="w-full rounded-2xl border border-gray-100 p-4 focus:outline-none focus:ring-4 focus:ring-brand-800/5 focus:border-brand-800 transition-all font-bold text-sm bg-gray-50/30"
                                    placeholder="https://..."
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 px-1">Cover Banner URL</label>
                                <input
                                    type="url"
                                    value={formData.bannerUrl}
                                    onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                                    className="w-full rounded-2xl border border-gray-100 p-4 focus:outline-none focus:ring-4 focus:ring-brand-800/5 focus:border-brand-800 transition-all font-bold text-sm bg-gray-50/30"
                                    placeholder="https://..."
                                />
                            </div>
                        </div>

                        {/* Banner Preview */}
                        {formData.bannerUrl && (
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] px-1">Banner Preview</label>
                                <div className="h-32 w-full rounded-2xl overflow-hidden border border-gray-100 shadow-inner bg-gray-50">
                                    <img
                                        src={formData.bannerUrl}
                                        alt="Banner Preview"
                                        className="w-full h-full object-cover"
                                        onError={(e) => e.target.src = 'https://placehold.co/600x200?text=Invalid+Banner+URL'}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-4 mt-8 pt-6 border-t border-gray-50">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-4 bg-brand-800 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-900 transition-all shadow-xl shadow-brand-800/20 disabled:opacity-50 hover:-translate-y-0.5"
                        >
                            {loading ? 'Synchronizing...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditClubModal;
