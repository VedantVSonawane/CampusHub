import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, UserPlus, Users, Save, Check, X, Info, Edit2, Trash2, Plus, Image as ImageIcon, Calendar as CalendarIcon, MapPin, Crown, AlertTriangle } from 'lucide-react';
import api from '../api';
import CreateEventModal from './CreateEventModal';

const ClubAdminPanel = ({ club, onUpdate, user }) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('details');

    // Debug logging
    console.log('ClubAdminPanel - Current User Role:', user?.role, 'User ID:', user?.id);
    const [requests, setRequests] = useState([]);
    const [clubEvents, setClubEvents] = useState([]);
    const [loadingRequests, setLoadingRequests] = useState(false);
    const [loadingEvents, setLoadingEvents] = useState(false);

    // Form States
    const [formData, setFormData] = useState({
        name: club?.name || '',
        description: club?.description || '',
        logoUrl: club?.logoUrl || '',
        bannerUrl: club?.bannerUrl || '',
        galleryUrls: club?.gallery?.map(img => img.url) || []
    });

    const [newPresidentEmail, setNewPresidentEmail] = useState('');
    const [editingMemberId, setEditingMemberId] = useState(null);
    const [tempMemberRole, setTempMemberRole] = useState('');
    const [saving, setSaving] = useState(false);

    // Event Modal State
    const [isEventModalOpen, setIsEventModalOpen] = useState(false);
    const [eventToEdit, setEventToEdit] = useState(null);

    useEffect(() => {
        if (activeTab === 'requests') {
            fetchRequests();
        } else if (activeTab === 'events') {
            fetchClubEvents();
        }
    }, [activeTab]);

    const fetchRequests = async () => {
        setLoadingRequests(true);
        try {
            const res = await api.get(`/clubs/${club.id}/requests`);
            setRequests(res.data);
        } catch (error) {
            console.error('Failed to fetch requests', error);
        } finally {
            setLoadingRequests(false);
        }
    };

    const fetchClubEvents = async () => {
        setLoadingEvents(true);
        try {
            const res = await api.get(`/events?clubId=${club.id}`);
            setClubEvents(res.data);
        } catch (error) {
            console.error('Failed to fetch events', error);
        } finally {
            setLoadingEvents(false);
        }
    };

    const handleUpdateDetails = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put(`/clubs/${club.id}/assets`, formData);
            if (onUpdate) onUpdate();
            alert('Club details updated successfully!');
        } catch (error) {
            console.error('Failed to update club', error);
            alert('Failed to update club details.');
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateRole = async (userId) => {
        try {
            await api.put(`/clubs/${club.id}/members/${userId}`, { role: tempMemberRole });
            setEditingMemberId(null);
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Failed to update role', error);
            alert('Failed to update role.');
        }
    };

    const handleRemoveMember = async (userId, userEmail) => {
        if (window.confirm(`Are you sure you want to remove ${userEmail} from the club?`)) {
            try {
                await api.delete(`/clubs/${club.id}/members/${userId}`);
                if (onUpdate) onUpdate();
            } catch (error) {
                console.error('Failed to remove member', error);
                alert('Failed to remove member.');
            }
        }
    };

    const handleAssignPresident = async () => {
        if (!newPresidentEmail) return;
        setSaving(true);
        try {
            const res = await api.put(`/clubs/${club.id}/assign-president`, { studentEmail: newPresidentEmail });
            alert(res.data.message);
            setNewPresidentEmail('');
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Failed to assign president', error);
            alert(error.response?.data?.message || 'Failed to assign president.');
        } finally {
            setSaving(false);
        }
    };

    const handleRemovePresident = async () => {
        if (window.confirm("Are you sure you want to remove this student from the President position?")) {
            setSaving(true);
            try {
                await api.put(`/clubs/${club.id}/president/remove`);
                if (onUpdate) onUpdate();
                alert("President removed successfully.");
            } catch (error) {
                console.error('Remove President Error:', error);
                alert(error.response?.data?.message || 'Failed to remove president.');
            } finally {
                setSaving(false);
            }
        }
    };

    const handlePromoteToPresident = async (memberUserId, memberName) => {
        if (window.confirm(`Are you sure you want to make ${memberName || 'this member'} the President of this club? This will demote the current president to a regular member.`)) {
            setSaving(true);
            try {
                await api.put(`/clubs/${club.id}/promote`, { userId: memberUserId });
                if (onUpdate) onUpdate();
                alert(`${memberName} has been promoted to President successfully.`);
            } catch (error) {
                console.error('Promotion Error:', error);
                alert(error.response?.data?.message || 'Failed to promote member to president.');
            } finally {
                setSaving(false);
            }
        }
    };

    const handleResign = async () => {
        if (window.confirm("Are you sure you want to resign as President? This will remove your admin access immediately.")) {
            if (window.confirm("FINAL CONFIRMATION: Are you absolutely sure you want to step down?")) {
                setSaving(true);
                try {
                    await api.post(`/clubs/${club.id}/resign`);
                    alert("You have successfully resigned. Redirecting to clubs page...");
                    navigate('/clubs');
                } catch (error) {
                    console.error('Resignation Error:', error);
                    alert(error.response?.data?.message || 'Failed to process resignation.');
                } finally {
                    setSaving(false);
                }
            }
        }
    };

    const handleRequest = async (requestId, status) => {
        try {
            await api.put(`/clubs/requests/${requestId}`, { requestId, status });
            setRequests(prev => prev.filter(r => r.id !== requestId));
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Failed to handle request', error);
            alert('Failed to process request.');
        }
    };

    const handleDeleteEvent = async (eventId) => {
        if (window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
            try {
                await api.delete(`/events/${eventId}`);
                fetchClubEvents();
            } catch (error) {
                console.error('Failed to delete event', error);
                alert('Failed to delete event.');
            }
        }
    };

    // Gallery Helpers
    const addGalleryUrl = () => {
        setFormData(prev => ({ ...prev, galleryUrls: [...prev.galleryUrls, ''] }));
    };

    const updateGalleryUrl = (index, value) => {
        const newUrls = [...formData.galleryUrls];
        newUrls[index] = value;
        setFormData(prev => ({ ...prev, galleryUrls: newUrls }));
    };

    const removeGalleryUrl = (index) => {
        setFormData(prev => ({
            ...prev,
            galleryUrls: prev.galleryUrls.filter((_, i) => i !== index)
        }));
    };

    const tabs = [
        { id: 'details', name: 'Edit Profile', icon: Settings },
        { id: 'requests', name: 'Requests', icon: UserPlus, count: requests.length },
        { id: 'members', name: 'Members', icon: Users },
        { id: 'events', name: 'My Events', icon: CalendarIcon }
    ];

    return (
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col">
            {/* Header Tabs */}
            <div className="flex border-b border-gray-100 bg-gray-50/50">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 flex items-center justify-center py-5 px-4 text-sm font-bold transition-all relative ${activeTab === tab.id
                            ? 'text-brand-800 bg-white'
                            : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100/50'
                            }`}
                    >
                        <tab.icon className={`w-4 h-4 mr-2 ${activeTab === tab.id ? 'text-brand-800' : 'text-gray-400'}`} />
                        {tab.name}
                        {tab.count > 0 && tab.id === 'requests' && (
                            <span className="ml-2 bg-brand-800 text-white text-[10px] px-2 py-0.5 rounded-full">
                                {tab.count}
                            </span>
                        )}
                        {activeTab === tab.id && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-800"></div>
                        )}
                    </button>
                ))}
            </div>

            <div className="p-10 flex-1 overflow-y-auto">
                {/* Tab 1: Edit Profile */}
                {activeTab === 'details' && (
                    <form onSubmit={handleUpdateDetails} className="space-y-8 animate-fade-in max-w-4xl">

                        {/* Branding & Visuals */}
                        <div className="space-y-6 bg-gray-50/50 p-8 rounded-[2.5rem] border border-gray-100">
                            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6">Branding & Visuals</h3>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Club Name (Read Only) */}
                                <div className="lg:col-span-2">
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Club Entity Name (Read Only)</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        readOnly
                                        className="w-full border border-gray-100 bg-white/50 rounded-xl p-3.5 text-sm font-bold text-gray-400 cursor-not-allowed"
                                    />
                                </div>

                                {/* Logo Management */}
                                <div className="space-y-4">
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Club Identity (Logo)</label>
                                    <div className="flex gap-4 items-center">
                                        <div className="w-20 h-20 rounded-2xl bg-white border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center shadow-sm">
                                            {formData.logoUrl ? (
                                                <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                                            ) : (
                                                <ImageIcon className="w-6 h-6 text-gray-200" />
                                            )}
                                        </div>
                                        <input
                                            type="url"
                                            value={formData.logoUrl}
                                            onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                                            className="flex-1 border border-gray-100 bg-white rounded-xl p-3.5 focus:ring-2 focus:ring-brand-800/10 focus:border-brand-800 transition-all text-sm font-bold"
                                            placeholder="Paste Logo Image URL..."
                                        />
                                    </div>
                                </div>

                                {/* Banner Management */}
                                <div className="space-y-4">
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Cover Banner</label>
                                    <div className="flex gap-4 items-center">
                                        <div className="w-32 h-20 rounded-2xl bg-white border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center shadow-sm">
                                            {formData.bannerUrl ? (
                                                <img src={formData.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
                                            ) : (
                                                <ImageIcon className="w-6 h-6 text-gray-200" />
                                            )}
                                        </div>
                                        <input
                                            type="url"
                                            value={formData.bannerUrl}
                                            onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                                            className="flex-1 border border-gray-100 bg-white rounded-xl p-3.5 focus:ring-2 focus:ring-brand-800/10 focus:border-brand-800 transition-all text-sm font-bold"
                                            placeholder="Paste Banner Image URL..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Metadata & Narrative */}
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Club Narrative / Mission Statement</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows="4"
                                    className="w-full border border-gray-100 bg-gray-50 rounded-2xl p-4 focus:ring-2 focus:ring-brand-800/10 focus:border-brand-800 transition-all text-sm font-medium resize-none shadow-inner"
                                    placeholder="Describe your club's purpose and impact..."
                                />
                            </div>
                        </div>

                        {/* Gallery Section */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">Club Gallery</label>
                                    <p className="text-[10px] text-gray-400 font-bold mt-1">Showcase your events and milestones through photos.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={addGalleryUrl}
                                    className="flex items-center text-[10px] font-black bg-brand-800 text-white px-4 py-2 rounded-lg hover:bg-brand-900 transition-all uppercase tracking-widest shadow-lg shadow-brand-800/10"
                                >
                                    <Plus className="w-3 h-3 mr-1" /> Add Image
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {formData.galleryUrls.map((url, idx) => (
                                    <div key={idx} className="flex gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-100 group/item">
                                        <div className="w-16 h-16 rounded-xl bg-white border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center shadow-sm">
                                            {url ? (
                                                <img src={url} alt="Gallery Preview" className="w-full h-full object-cover" onError={(e) => e.target.src = 'https://placehold.co/100x100?text=Invalid'} />
                                            ) : (
                                                <ImageIcon className="w-5 h-5 text-gray-200" />
                                            )}
                                        </div>
                                        <div className="flex-1 flex flex-col gap-2">
                                            <input
                                                type="url"
                                                value={url}
                                                onChange={(e) => updateGalleryUrl(idx, e.target.value)}
                                                className="w-full py-2 bg-transparent text-xs font-bold focus:outline-none placeholder:text-gray-300 border-b border-transparent focus:border-brand-800/20 transition-all"
                                                placeholder="Enter image URL..."
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeGalleryUrl(idx)}
                                                className="text-[9px] font-black text-red-400 hover:text-red-500 uppercase tracking-widest text-left mt-auto"
                                            >
                                                Remove Asset
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end pt-8 border-t border-gray-100">
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center px-12 py-4 bg-brand-800 text-white rounded-2xl font-black text-sm hover:bg-brand-900 transition-all shadow-xl shadow-brand-800/20 disabled:opacity-50 hover:-translate-y-0.5"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                {saving ? 'Syncing...' : 'Save All Changes'}
                            </button>
                        </div>

                        {/* Leadership Management (Faculty Only) */}
                        {user?.role === 'FACULTY' && (
                            <div className="pt-8 mt-8 border-t border-gray-100 animate-fade-in">
                                <div className="bg-brand-50/50 rounded-[2.5rem] p-8 border border-brand-100">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 bg-brand-800 rounded-xl flex items-center justify-center text-white">
                                            <Users className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black text-brand-900">Leadership Transfer</h3>
                                            <p className="text-xs text-brand-600 font-bold uppercase tracking-widest">Mentor Authority Required</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                                        {/* Current President Info */}
                                        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-brand-100/50 shadow-sm">
                                            <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center text-brand-800 font-black text-xl">
                                                {club.members?.find(m => m.userId === club.presidentId)?.user?.profile?.fullName?.[0] || '?'}
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Current President</p>
                                                <p className="font-black text-gray-800">
                                                    {club.members?.find(m => m.userId === club.presidentId)?.user?.profile?.fullName || 'No President Assigned'}
                                                </p>
                                            </div>
                                            {club.presidentId && (
                                                <button
                                                    type="button"
                                                    onClick={handleRemovePresident}
                                                    className="p-3 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                    title="Demote President"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>

                                        {/* Transfer Action */}
                                        <div className="space-y-3">
                                            <div className="relative">
                                                <input
                                                    type="email"
                                                    value={newPresidentEmail}
                                                    onChange={(e) => setNewPresidentEmail(e.target.value)}
                                                    className="w-full border border-brand-100 bg-white rounded-xl p-3.5 focus:ring-2 focus:ring-brand-800/10 focus:border-brand-800 transition-all text-sm font-bold pr-32"
                                                    placeholder="Enter student email..."
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleAssignPresident}
                                                    disabled={saving || !newPresidentEmail}
                                                    className="absolute right-2 top-2 bottom-2 px-4 bg-brand-800 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-brand-900 transition-all disabled:opacity-50"
                                                >
                                                    Appoint
                                                </button>
                                            </div>
                                            <p className="text-[10px] text-brand-400 font-bold italic px-2 flex items-center gap-1">
                                                <Info className="w-3 h-3" /> Note: This student will be promoted to Club Admin.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Danger Zone (President Only) */}
                        {user.id === club.presidentId && (
                            <div className="pt-8 mt-12 border-t border-red-100 animate-fade-in">
                                <div className="bg-red-50 border border-red-100 rounded-[2.5rem] p-8">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-12 h-12 bg-red-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-500/20">
                                            <AlertTriangle className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-red-900">Danger Zone</h3>
                                            <p className="text-xs text-red-600 font-bold uppercase tracking-widest">Irreversible Actions</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/50 p-6 rounded-3xl border border-red-100/50">
                                        <div>
                                            <p className="text-sm font-black text-gray-800 mb-1">Resign from Leadership Position</p>
                                            <p className="text-xs text-gray-500 font-medium">Stepping down will remove your administrative access to this club immediately. A Faculty member or the new President will need to re-appoint you if this was a mistake.</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleResign}
                                            disabled={saving}
                                            className="px-8 py-4 bg-red-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 transition-all shadow-xl shadow-red-500/20 whitespace-nowrap disabled:opacity-50"
                                        >
                                            Resign as President
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </form>
                )}

                {/* Tab 2: Join Requests */}
                {activeTab === 'requests' && (
                    <div className="space-y-4 animate-fade-in max-w-4xl">
                        {loadingRequests ? (
                            <div className="text-center py-20">
                                <div className="animate-spin w-10 h-10 border-4 border-brand-800 border-t-transparent rounded-full mx-auto mb-4"></div>
                                <p className="text-gray-400 font-bold text-sm tracking-widest uppercase">Fetching Talent...</p>
                            </div>
                        ) : requests.length === 0 ? (
                            <div className="text-center py-20 bg-gray-50 rounded-[3rem] border border-dashed border-gray-200">
                                <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                                    <UserPlus className="w-10 h-10 text-gray-200" />
                                </div>
                                <p className="text-gray-900 font-black text-xl mb-1">Inbox Zero</p>
                                <p className="text-gray-400 text-sm font-medium">No pending membership applications found.</p>
                            </div>
                        ) : (
                            requests.map(request => (
                                <div key={request.id} className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm flex flex-col lg:flex-row justify-between gap-8 hover:shadow-md transition-all">
                                    <div className="flex gap-6 flex-1">
                                        <div className="w-20 h-20 bg-brand-50 rounded-[1.5rem] flex items-center justify-center text-brand-800 font-black text-3xl shadow-inner">
                                            {request.user.profile?.fullName?.[0] || request.user.email[0].toUpperCase()}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-1">
                                                <h4 className="font-black text-xl text-brand-900">
                                                    {request.user.profile?.fullName || 'Academic Prospect'}
                                                </h4>
                                                <span className="text-[10px] bg-brand-50 text-brand-700 font-black px-3 py-1 rounded-full uppercase tracking-widest ring-1 ring-brand-100">
                                                    {request.classDiv}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-400 mb-4 font-bold flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-brand-400"></span>
                                                {request.school}
                                            </p>
                                            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 relative group">
                                                <div className="absolute top-4 left-4 text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1 group-hover:text-brand-300 transition-colors">Resume & Motivation</div>
                                                <div className="pt-4 text-sm text-gray-600 font-medium leading-relaxed">
                                                    {request.skills}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-row lg:flex-col gap-3 justify-center">
                                        <button
                                            onClick={() => handleRequest(request.id, 'APPROVED')}
                                            className="flex-1 lg:flex-none flex items-center justify-center px-8 py-4 bg-brand-800 text-white rounded-2xl text-sm font-black hover:bg-brand-900 transition-all shadow-lg shadow-brand-800/20"
                                        >
                                            <Check className="w-4 h-4 mr-2" /> Accept
                                        </button>
                                        <button
                                            onClick={() => handleRequest(request.id, 'REJECTED')}
                                            className="flex-1 lg:flex-none flex items-center justify-center px-8 py-4 bg-white text-gray-400 border border-gray-200 rounded-2xl text-sm font-black hover:bg-gray-50 hover:text-red-500 hover:border-red-100 transition-all"
                                        >
                                            <X className="w-4 h-4 mr-2" /> Decline
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Tab 3: Member Management */}
                {activeTab === 'members' && (
                    <div className="animate-fade-in max-w-5xl">
                        {/* Permission Logic */}
                        {(() => {
                            const isAdmin = user?.role === 'ADMIN' || user?.role === 'FACULTY' || user?.role === 'SUPER_ADMIN';
                            const isPresident = user?.id === club?.presidentId;

                            console.log('Members Tab - Is Admin:', isAdmin, 'Is President:', isPresident);

                            return (
                                <>
                                    {/* Remove Current President Button (Admin Only) */}
                                    {isAdmin && club?.presidentId && (
                                        <div className="mb-6 flex justify-end">
                                            <button
                                                onClick={handleRemovePresident}
                                                className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 border border-red-200 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-red-100 transition-all"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                Remove Current President from Position
                                            </button>
                                        </div>
                                    )}

                                    <div className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="bg-gray-50/50 text-[10px] uppercase font-black tracking-[0.2em] text-gray-400 border-b border-gray-100">
                                                    <th className="px-8 py-6">Member Identity</th>
                                                    <th className="px-8 py-6">Operational Role</th>
                                                    <th className="px-8 py-6 text-right">Administrative Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {(club?.members || []).map(memberEntry => {
                                                    const isMemberPresident = memberEntry.role === 'President';
                                                    const isMemberFaculty = memberEntry.role === 'Faculty Advisor';
                                                    const isCurrentUser = memberEntry.userId === user?.id;

                                                    // Crown: Admin can promote non-Presidents
                                                    const canPromote = isAdmin && !isMemberPresident;

                                                    // Trash: Faculty can remove anyone (except themselves), President can remove regular members
                                                    const canRemove = !isCurrentUser && (
                                                        isAdmin ||
                                                        (isPresident && !isMemberFaculty && !isMemberPresident)
                                                    );

                                                    return (
                                                        <tr key={memberEntry.id} className="group hover:bg-gray-50/30 transition-colors">
                                                            <td className="px-8 py-6">
                                                                <div className="flex items-center gap-4">
                                                                    <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-800 text-lg font-black shadow-inner">
                                                                        {memberEntry.user.profile?.fullName?.[0] || memberEntry.user.email[0].toUpperCase()}
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className="flex items-center gap-2">
                                                                            <p className="text-base font-black text-gray-800">
                                                                                {memberEntry.user.profile?.fullName || 'Member'}
                                                                            </p>
                                                                            {/* Current President Badge */}
                                                                            {memberEntry.userId === club?.presidentId && (
                                                                                <span className="flex items-center gap-1 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-amber-100 text-amber-700 ring-1 ring-amber-200">
                                                                                    <Crown className="w-3 h-3" />
                                                                                    Current
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        <p className="text-xs text-gray-400 font-medium">{memberEntry.user.email}</p>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-8 py-6">
                                                                {editingMemberId === memberEntry.userId ? (
                                                                    <div className="flex items-center gap-2">
                                                                        <input
                                                                            autoFocus
                                                                            value={tempMemberRole}
                                                                            onChange={(e) => setTempMemberRole(e.target.value)}
                                                                            onKeyDown={(e) => {
                                                                                if (e.key === 'Enter') handleUpdateRole(memberEntry.userId);
                                                                                if (e.key === 'Escape') setEditingMemberId(null);
                                                                            }}
                                                                            className="bg-white border border-brand-200 rounded-lg px-3 py-1.5 text-xs font-bold outline-none ring-2 ring-brand-800/10"
                                                                            placeholder="Member, VP, etc."
                                                                        />
                                                                        <button onClick={() => handleUpdateRole(memberEntry.userId)} className="p-1.5 bg-brand-800 text-white rounded-lg"><Check className="w-3 h-3" /></button>
                                                                        <button onClick={() => setEditingMemberId(null)} className="p-1.5 bg-gray-100 text-gray-400 rounded-lg"><X className="w-3 h-3" /></button>
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex items-center gap-2 group/role">
                                                                        <span className={`text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${memberEntry.role === 'President' || memberEntry.role === 'Faculty Advisor'
                                                                            ? 'bg-brand-900 text-white'
                                                                            : 'bg-gray-100 text-gray-500'
                                                                            }`}>
                                                                            {memberEntry.role || 'Member'}
                                                                        </span>
                                                                        <button
                                                                            onClick={() => {
                                                                                setEditingMemberId(memberEntry.userId);
                                                                                setTempMemberRole(memberEntry.role || 'Member');
                                                                            }}
                                                                            className="p-1 opacity-0 group-hover/role:opacity-100 transition-opacity text-brand-800 hover:bg-brand-50 rounded-md"
                                                                        >
                                                                            <Edit2 className="w-3 h-3" />
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td className="px-8 py-6 text-right">
                                                                <div className="flex items-center justify-end gap-2">
                                                                    {/* Crown Icon - Promote to President */}
                                                                    {canPromote && (
                                                                        <button
                                                                            onClick={() => handlePromoteToPresident(memberEntry.userId, memberEntry.user.profile?.fullName)}
                                                                            className="p-3 text-amber-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                                                            title="Promote to President"
                                                                        >
                                                                            <Crown className="w-5 h-5" />
                                                                        </button>
                                                                    )}

                                                                    {/* Trash Icon - Remove Member */}
                                                                    {canRemove && (
                                                                        <button
                                                                            onClick={() => handleRemoveMember(memberEntry.userId, memberEntry.user.email)}
                                                                            className="p-3 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                                                            title="Remove Member"
                                                                        >
                                                                            <Trash2 className="w-5 h-5" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                                {(club?.members?.length === 0 || !club?.members) && (
                                                    <tr>
                                                        <td colSpan="3" className="px-8 py-20 text-center">
                                                            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                                                <Users className="w-8 h-8 text-gray-200" />
                                                            </div>
                                                            <p className="text-gray-400 font-bold tracking-widest uppercase text-xs italic">No active personnel found.</p>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            );
                        })()}
                    </div>
                )}

                {/* Tab 4: My Events */}
                {activeTab === 'events' && (
                    <div className="animate-fade-in space-y-8">
                        <div className="flex justify-between items-center bg-brand-50/50 p-8 rounded-[2.5rem] border border-brand-100">
                            <div>
                                <h3 className="text-2xl font-black text-brand-900">Club Schedule</h3>
                                <p className="text-sm text-brand-600 font-bold uppercase tracking-widest mt-1">Manage & Orchestrate Activities</p>
                            </div>
                            <button
                                onClick={() => {
                                    setEventToEdit(null);
                                    setIsEventModalOpen(true);
                                }}
                                className="flex items-center gap-2 px-8 py-4 bg-brand-800 text-white rounded-2xl font-black text-sm hover:bg-brand-900 transition-all shadow-xl shadow-brand-800/20 hover:-translate-y-0.5"
                            >
                                <Plus className="w-5 h-5" />
                                Post New Event
                            </button>
                        </div>

                        {loadingEvents ? (
                            <div className="text-center py-20">
                                <div className="animate-spin w-10 h-10 border-4 border-brand-800 border-t-transparent rounded-full mx-auto mb-4"></div>
                                <p className="text-gray-400 font-bold text-sm tracking-widest uppercase text-xs">Syncing Calendar...</p>
                            </div>
                        ) : clubEvents.length === 0 ? (
                            <div className="text-center py-20 bg-gray-50 rounded-[3rem] border border-dashed border-gray-200">
                                <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                                    <CalendarIcon className="w-10 h-10 text-gray-200" />
                                </div>
                                <p className="text-gray-900 font-black text-xl mb-1">No Events Scheduled</p>
                                <p className="text-gray-400 text-sm font-medium">Your club's timeline is currently empty. Start by posting an event!</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {clubEvents.map(event => {
                                    const isPast = new Date(event.date) < new Date();
                                    return (
                                        <div key={event.id} className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center gap-6 group hover:shadow-md transition-all">
                                            <div className="w-20 h-20 rounded-2xl bg-gray-50 overflow-hidden shrink-0 border border-gray-50">
                                                {event.imageUrl ? (
                                                    <img src={event.imageUrl} className="w-full h-full object-cover" alt="" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                        <ImageIcon className="w-8 h-8" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h4 className="font-black text-lg text-brand-900 truncate">{event.title}</h4>
                                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest ${isPast ? 'bg-gray-100 text-gray-400' : 'bg-green-100 text-green-600'}`}>
                                                        {isPast ? 'Concluded' : 'Upcoming'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest gap-4">
                                                    <div className="flex items-center gap-1.5 text-brand-600">
                                                        <CalendarIcon className="w-3 h-3" />
                                                        {new Date(event.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <MapPin className="w-3 h-3" />
                                                        {event.location}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => {
                                                        setEventToEdit(event);
                                                        setIsEventModalOpen(true);
                                                    }}
                                                    className="p-3 bg-brand-50 text-brand-800 rounded-xl hover:bg-brand-800 hover:text-white transition-all"
                                                    title="Edit Event"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteEvent(event.id)}
                                                    className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                                                    title="Delete Event"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <CreateEventModal
                isOpen={isEventModalOpen}
                onClose={() => {
                    setIsEventModalOpen(false);
                    setEventToEdit(null);
                }}
                onEventCreated={fetchClubEvents}
                eventToEdit={eventToEdit}
                clubId={club.id}
            />
        </div>
    );
};

export default ClubAdminPanel;
