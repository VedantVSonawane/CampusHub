import React from 'react';
import { Edit2 } from 'lucide-react';
import { getAvatarUrl } from '../utils/avatar';

const ProfileWidget = ({ user, profile, onEdit }) => {
    const formatRole = (role) => {
        if (!role) return 'Student';
        return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase().replace('_', ' ');
    };

    const isLoading = !profile && !user?.email;

    if (isLoading) {
        return (
            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden animate-pulse sticky top-10">
                <div className="h-24 bg-gray-100"></div>
                <div className="px-6 pb-6 flex flex-col items-center relative pt-14">
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 h-20 w-20 bg-gray-200 rounded-full border-4 border-white z-10 shadow-sm"></div>
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden sticky top-10">
            {/* ID Card Banner */}
            <div className="h-24 bg-gradient-to-r from-red-800 to-red-600 relative z-0">
                <div className="absolute inset-0 bg-white/5 opacity-10"></div>
            </div>

            {/* Profile Detail Stack */}
            <div className="px-6 pb-8 flex flex-col items-center text-center relative pt-14">
                {/* Avatar Positioning (Half-on/Half-off) */}
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-10">
                    <div className="h-20 w-20 rounded-full border-4 border-white shadow-md overflow-hidden bg-white">
                        <img
                            src={getAvatarUrl(user, profile)}
                            alt="Profile"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

                {/* Identity Information */}
                <div className="space-y-1">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight">
                        {profile?.fullName || 'Academic Prospect'}
                    </h3>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest text-[10px]">
                        {formatRole(user?.role)} • {profile?.major || 'General Engineering'}
                    </p>
                </div>

                {/* Action Row */}
                <div className="mt-6 flex justify-center">
                    <button
                        onClick={onEdit}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-400 hover:text-brand-800 hover:bg-brand-50 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all group/btn outline-none"
                    >
                        <Edit2 className="w-3 h-3 group-hover/btn:scale-110 transition-transform" />
                        Edit Credential
                    </button>
                </div>
            </div>

            {/* Subtle Card Accent */}
            <div className="h-1 w-full bg-gradient-to-r from-red-800 to-red-600 opacity-20"></div>
        </div>
    );
};

export default ProfileWidget;
