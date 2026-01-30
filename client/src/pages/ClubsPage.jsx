import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Calendar, ArrowRight, Search, Plus, Trash2, Edit2 } from 'lucide-react';
import api from '../api';
import Layout from '../components/Layout';
import CreateClubModal from '../components/CreateClubModal';
import EditClubModal from '../components/EditClubModal';

const ClubsPage = () => {
    const [clubs, setClubs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingClub, setEditingClub] = useState(null);
    const [user, setUser] = useState(null);

    const fetchClubs = async () => {
        try {
            const res = await api.get('/clubs');
            setClubs(res.data);
        } catch (error) {
            console.error('Failed to fetch clubs', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        setUser(userData);
        fetchClubs();
    }, []);

    const isAuthorized = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN' || user?.role === 'FACULTY';

    const handleDeleteClub = async (e, clubId, clubName) => {
        e.preventDefault();
        e.stopPropagation();

        if (window.confirm(`Are you sure you want to delete "${clubName}"? This will remove all members, events, and requests associated with it.`)) {
            try {
                await api.delete(`/clubs/${clubId}`);
                fetchClubs();
            } catch (error) {
                console.error('Delete Club Error:', error);
                alert(error.response?.data?.message || 'Failed to delete club');
            }
        }
    };

    const handleEditClick = (e, club) => {
        e.preventDefault();
        e.stopPropagation();
        setEditingClub(club);
        setIsEditModalOpen(true);
    };

    const filteredClubs = clubs.filter(club =>
        club.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        club.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Layout>
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div>
                        <h1 className="text-4xl font-extrabold text-brand-800 tracking-tight mb-2">
                            Student Clubs & Communities
                        </h1>
                        <p className="text-gray-500 text-lg font-medium">
                            Discover passions, build skills, and find your tribe at PCU.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                        <div className="relative w-full sm:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search clubs..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 transition-all font-medium"
                            />
                        </div>

                        {isAuthorized && (
                            <button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-brand-800 text-white rounded-2xl font-bold hover:bg-brand-900 transition-all shadow-lg shadow-brand-800/20"
                            >
                                <Plus className="w-5 h-5" />
                                Register Club
                            </button>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="bg-white rounded-3xl h-64 animate-pulse border border-gray-100 shadow-sm" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredClubs.map((club) => (
                            <div key={club.id} className="relative group/card">
                                <Link
                                    to={`/clubs/${club.id}`}
                                    className="block bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden text-left h-full"
                                >
                                    {/* Club Header/Banner */}
                                    <div className="h-32 bg-brand-50 relative overflow-hidden">
                                        {club.bannerUrl ? (
                                            <img src={club.bannerUrl} alt={club.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="absolute inset-0 bg-gradient-to-br from-brand-900/5 to-transparent"></div>
                                        )}
                                        <div className="absolute -bottom-6 left-8">
                                            <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center border-4 border-white overflow-hidden">
                                                {club.logoUrl ? (
                                                    <img src={club.logoUrl} alt={club.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full bg-brand-800 flex items-center justify-center text-white font-black text-2xl">
                                                        {club.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-8 pt-10 flex-1 flex flex-col">
                                        <div className="flex justify-between items-start mb-4">
                                            <h2 className="text-xl font-bold text-brand-800 leading-tight group-hover/card:text-brand-600 transition-colors">
                                                {club.name}
                                            </h2>
                                        </div>

                                        <p className="text-gray-600 text-sm leading-relaxed mb-6 line-clamp-3">
                                            {club.description}
                                        </p>

                                        <div className="mt-auto flex items-center justify-between pt-6 border-t border-gray-50">
                                            <div className="flex gap-4">
                                                <div className="flex items-center text-xs font-bold text-gray-400 uppercase tracking-widest">
                                                    <Users className="w-4 h-4 mr-1.5 text-accent-500" />
                                                    {club._count?.members || 0}
                                                </div>
                                                <div className="flex items-center text-xs font-bold text-gray-400 uppercase tracking-widest">
                                                    <Calendar className="w-4 h-4 mr-1.5 text-brand-600" />
                                                    {club._count?.events || 0}
                                                </div>
                                            </div>

                                            <div className="flex items-center text-sm font-bold text-accent-500 group-hover/card:text-accent-900 transition-colors">
                                                Explore
                                                <ArrowRight className="w-4 h-4 ml-2 group-hover/card:translate-x-1 transition-transform" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>

                                {isAuthorized && (
                                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover/card:opacity-100 transition-all z-10">
                                        <button
                                            onClick={(e) => handleEditClick(e, club)}
                                            className="p-3 bg-white/90 backdrop-blur-sm text-brand-800 rounded-2xl shadow-sm border border-gray-100 hover:bg-brand-800 hover:text-white transition-all"
                                            title="Edit Club"
                                        >
                                            <Edit2 className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={(e) => handleDeleteClub(e, club.id, club.name)}
                                            className="p-3 bg-white/90 backdrop-blur-sm text-red-500 rounded-2xl shadow-sm border border-red-50 hover:bg-red-500 hover:text-white transition-all"
                                            title="Delete Club"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {!loading && filteredClubs.length === 0 && (
                    <div className="text-center py-20 bg-gray-50 rounded-[3rem] border border-dashed border-gray-200">
                        <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No clubs found</h3>
                        <p className="text-gray-500">Try adjusting your search terms.</p>
                    </div>
                )}
            </div>

            <CreateClubModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={() => {
                    fetchClubs();
                    setIsCreateModalOpen(false);
                }}
            />

            <EditClubModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                club={editingClub}
                onSuccess={() => {
                    fetchClubs();
                    setIsEditModalOpen(false);
                }}
            />
        </Layout>
    );
};

export default ClubsPage;
