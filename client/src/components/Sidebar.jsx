import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, LogOut } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';
import api from '../api';

const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        setUser(storedUser);

        const fetchProfile = async () => {
            try {
                const res = await api.get('/users/profile');
                setProfile(res.data);
            } catch (err) {
                console.error("Sidebar profile fetch error", err);
            }
        };
        fetchProfile();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const menuItems = [
        { name: 'Events', icon: LayoutDashboard, path: '/' },
        { name: 'Clubs', icon: Users, path: '/clubs' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <aside className="w-64 bg-white border-r border-gray-100 min-h-screen flex flex-col sticky top-0 h-screen">
            {/* Logo */}
            <div className="p-8 border-b border-gray-50 flex items-center gap-4">
                <div className="w-10 h-10 bg-brand-800 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-brand-800/20">
                    C
                </div>
                <h1 className="text-xl font-black text-brand-900 tracking-tighter">Clubs & Events</h1>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-6 space-y-2">
                <div className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-4 px-2">
                    Campus Menu
                </div>
                {menuItems.map((item) => (
                    <Link
                        key={item.name}
                        to={item.path}
                        className={`flex items-center px-4 py-3.5 text-xs font-black rounded-2xl transition-all uppercase tracking-widest ${isActive(item.path)
                            ? 'bg-brand-50 text-brand-800 shadow-sm'
                            : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                    >
                        <item.icon className={`w-4 h-4 mr-3 ${isActive(item.path) ? 'text-brand-800' : 'text-gray-300'}`} />
                        {item.name}
                    </Link>
                ))}
            </nav>

            {/* User Profile Section */}
            <div className="p-4 bg-gray-50/50 border-t border-gray-100">
                <div className="bg-white p-3 rounded-[1.5rem] border border-gray-100 shadow-sm flex items-center gap-3 mb-3">
                    <img
                        src={getAvatarUrl(user, profile)}
                        alt="User"
                        className="w-10 h-10 rounded-xl object-cover ring-2 ring-gray-100"
                    />
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-gray-900 truncate leading-tight">
                            {profile?.fullName || 'Academic Pro'}
                        </p>
                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest truncate">
                            {user?.role?.toLowerCase() || 'scholar'}
                        </p>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-3 text-[10px] font-black uppercase tracking-widest text-red-500 rounded-xl hover:bg-red-50 transition-all group"
                >
                    <LogOut className="w-4 h-4 mr-3 group-hover:-translate-x-1 transition-transform" />
                    Sign Out
                </button>
            </div>
        </aside >
    );
};

export default Sidebar;
