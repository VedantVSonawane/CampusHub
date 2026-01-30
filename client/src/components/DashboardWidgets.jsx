import React, { useState } from 'react';
import { Calendar, Users, Trash2 } from 'lucide-react';
import EventCard from './EventCard';

export const WelcomeBanner = ({ user, rsvpCount = 0 }) => {
    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    const firstName = user?.email?.split('@')[0] || 'Student';
    // Capitalize first letter
    const displayName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

    return (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 rounded-2xl shadow-sm border border-blue-100 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 className="text-3xl font-bold text-brand-900 mb-2">
                    Good Morning, {displayName}! 👋
                </h1>
                <p className="text-gray-600 font-medium">
                    You have <span className="text-brand-700 font-bold">{rsvpCount}</span> upcoming events this week.
                </p>
            </div>

            <div className="flex-shrink-0">
                <div className="bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-white/50 shadow-sm text-brand-900 text-sm font-bold flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-brand-600" />
                    {today}
                </div>
            </div>
        </div>
    );
};

export const EventListWidget = ({ events = [], isAdmin, onDelete, onEdit }) => {
    const [selectedCategory, setSelectedCategory] = useState('All');
    const categories = ["All", "Academic", "Social", "Sports", "Workshop"];

    const filteredEvents = selectedCategory === 'All'
        ? events
        : events.filter(e => e.category === selectedCategory);

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-1">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-brand-600" />
                    Upcoming Events
                </h2>

                {/* Filter Row */}
                <div className="flex flex-wrap gap-2">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-1 rounded-full text-sm font-medium transition-all ${selectedCategory === cat
                                ? 'bg-brand-800 text-white shadow-sm'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-4 pr-2">
                {filteredEvents.length === 0 ? (
                    <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <p className="text-gray-400 text-sm">No events found in this category.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {filteredEvents.map((event) => (
                            <EventCard
                                key={event.id}
                                event={event}
                                isAdmin={isAdmin}
                                onDelete={onDelete}
                                onEdit={onEdit}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export const StatsWidget = ({ rsvpCount = 0 }) => {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-full">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">Your Activity</h2>
            <div className="flex items-end">
                <span className="text-4xl font-bold text-brand-800 leading-none">{rsvpCount}</span>
                <span className="text-gray-400 text-sm ml-2 mb-1">Events Joined</span>
            </div>
        </div>
    );
};
