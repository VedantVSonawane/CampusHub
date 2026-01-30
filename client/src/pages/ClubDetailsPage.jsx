import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, Calendar, Award, Image as ImageIcon, Layout as LayoutIcon, ChevronLeft, UserPlus, Settings } from 'lucide-react';
import api from '../api';
import Layout from '../components/Layout';
import JoinClubModal from '../components/JoinClubModal';
import ClubAdminPanel from '../components/ClubAdminPanel';
import Toast from '../components/Toast';

const ClubDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [club, setClub] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [isAdminMode, setIsAdminMode] = useState(false);
    const [toast, setToast] = useState(null);

    const fetchClub = async () => {
        try {
            const res = await api.get(`/clubs/${id}`);
            setClub(res.data);
        } catch (error) {
            console.error('Failed to fetch club details', error);
            setToast({ message: 'Failed to load club details', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        setUser(userData);
        fetchClub();
    }, [id]);

    const canManage = user?.role === 'FACULTY' || user?.id === club?.presidentId;
    const isMember = club?.members?.some(m => m.userId === user?.id);

    const handleJoinSubmit = async (formData) => {
        try {
            await api.post(`/clubs/${id}/join`, formData);
            setToast({ message: 'Application submitted successfully!', type: 'success' });
        } catch (error) {
            setToast({ message: error.response?.data?.message || 'Failed to submit application', type: 'error' });
            throw error;
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="animate-spin w-10 h-10 border-4 border-brand-800 border-t-transparent rounded-full"></div>
                </div>
            </Layout>
        );
    }

    if (!club) {
        return (
            <Layout>
                <div className="text-center py-20">
                    <h2 className="text-2xl font-bold text-gray-800">Club not found</h2>
                    <button onClick={() => navigate('/clubs')} className="mt-4 text-brand-800 font-bold hover:underline">
                        Back to Clubs
                    </button>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="max-w-6xl mx-auto">
                {/* Navigation & Actions Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <button
                        onClick={() => navigate('/clubs')}
                        className="flex items-center text-gray-400 hover:text-brand-800 font-bold transition-colors group"
                    >
                        <ChevronLeft className="w-5 h-5 mr-1 group-hover:-translate-x-1 transition-transform" />
                        Back to Communities
                    </button>

                    <div className="flex gap-4">
                        {canManage && (
                            <button
                                onClick={() => setIsAdminMode(!isAdminMode)}
                                className={`flex items-center px-6 py-3 rounded-xl font-bold transition-all shadow-sm ${isAdminMode
                                    ? 'bg-white border-2 border-brand-800 text-brand-800'
                                    : 'bg-brand-800 text-white hover:bg-brand-900'
                                    }`}
                            >
                                {isAdminMode ? <LayoutIcon className="w-4 h-4 mr-2" /> : <Settings className="w-4 h-4 mr-2" />}
                                {isAdminMode ? 'View Public Page' : 'Manage Club'}
                            </button>
                        )}

                        {!canManage && !isMember && (
                            <button
                                onClick={() => setIsJoinModalOpen(true)}
                                className="flex items-center px-8 py-3 bg-brand-800 text-white rounded-xl font-bold hover:bg-brand-900 transition-all shadow-lg shadow-brand-800/20"
                            >
                                <UserPlus className="w-4 h-4 mr-2" />
                                Join Club
                            </button>
                        )}

                        {isMember && !canManage && (
                            <div className="px-6 py-3 bg-green-50 text-green-700 rounded-xl font-bold border border-green-100 flex items-center">
                                <Users className="w-4 h-4 mr-2" />
                                Member
                            </div>
                        )}
                    </div>
                </div>

                {isAdminMode ? (
                    <ClubAdminPanel club={club} onUpdate={fetchClub} user={user} />
                ) : (
                    <div className="space-y-8 animate-fade-in">
                        {/* Club Identity Section */}
                        <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-10 items-center md:items-start text-center md:text-left">
                            <div className="w-40 h-40 rounded-[2.5rem] bg-brand-50 flex items-center justify-center text-brand-800 text-5xl font-black shadow-inner border-4 border-white overflow-hidden">
                                {club.logoUrl ? (
                                    <img src={club.logoUrl} alt={club.name} className="w-full h-full object-cover" />
                                ) : (
                                    club.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                                )}
                            </div>
                            <div className="flex-1">
                                <h1 className="text-4xl font-black text-brand-900 mb-4 tracking-tight">
                                    {club.name}
                                </h1>
                                <p className="text-gray-500 text-lg leading-relaxed max-w-3xl">
                                    {club.description}
                                </p>
                                <div className="flex flex-wrap justify-center md:justify-start gap-6 mt-8">
                                    <div className="flex items-center px-4 py-2 bg-gray-50 rounded-full text-sm font-bold text-gray-600">
                                        <Users className="w-4 h-4 mr-2 text-accent-500" />
                                        {club._count?.members || 0} Members
                                    </div>
                                    <div className="flex items-center px-4 py-2 bg-gray-50 rounded-full text-sm font-bold text-gray-600">
                                        <Calendar className="w-4 h-4 mr-2 text-brand-600" />
                                        {club._count?.events || 0} Events
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Achievements - Left Column */}
                            <div className="lg:col-span-2 space-y-8">
                                <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100">
                                    <h3 className="text-xl font-black text-brand-800 mb-6 flex items-center uppercase tracking-widest">
                                        <Award className="w-6 h-6 mr-3" />
                                        Achievements & Milestones
                                    </h3>
                                    <div className="prose prose-brand max-w-none text-gray-600 font-medium whitespace-pre-line">
                                        {club.achievements || "No achievements listed yet. Stay tuned!"}
                                    </div>
                                </section>

                                {/* Gallery Section */}
                                <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100">
                                    <h3 className="text-xl font-black text-brand-800 mb-6 flex items-center uppercase tracking-widest">
                                        <ImageIcon className="w-6 h-6 mr-3" />
                                        Club Gallery
                                    </h3>
                                    {club.gallery && club.gallery.length > 0 ? (
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {club.gallery.map((img, idx) => (
                                                <div key={idx} className="aspect-square rounded-2xl overflow-hidden shadow-sm group">
                                                    <img src={img.url} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500" alt="Gallery" />
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-12 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                                            <p className="text-gray-400 italic">No photos shared yet.</p>
                                        </div>
                                    )}
                                </section>
                            </div>

                            {/* Sidebar Info - Right Column */}
                            <div className="space-y-8">
                                <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
                                    <h3 className="text-sm font-black text-gray-400 mb-6 uppercase tracking-widest">Club Leadership</h3>
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-accent-50 rounded-xl flex items-center justify-center text-accent-500">
                                            <Users className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase">President</p>
                                            <p className="font-bold text-gray-800">
                                                {club.members?.find(m => m.id === club.presidentId)?.profile?.fullName || 'Club Leader'}
                                            </p>
                                        </div>
                                    </div>
                                </section>

                                <section className="bg-gradient-to-br from-brand-800 to-brand-900 rounded-[2.5rem] p-8 text-white shadow-xl shadow-brand-900/20">
                                    <h3 className="text-sm font-bold text-brand-100 mb-4 uppercase tracking-widest">Upcoming Events</h3>
                                    {club.events && club.events.length > 0 ? (
                                        <div className="space-y-4">
                                            {club.events.slice(0, 3).map(event => (
                                                <div key={event.id} className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                                                    <p className="font-bold text-sm mb-1">{event.title}</p>
                                                    <p className="text-[10px] text-brand-100/70 uppercase font-black">
                                                        {new Date(event.date).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-brand-100/50 text-xs italic">No upcoming events scheduled.</p>
                                    )}
                                </section>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <JoinClubModal
                isOpen={isJoinModalOpen}
                onClose={() => setIsJoinModalOpen(false)}
                clubName={club.name}
                user={user}
                onSubmit={handleJoinSubmit}
            />

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </Layout>
    );
};

export default ClubDetailsPage;
