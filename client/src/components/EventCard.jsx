import React from 'react';
import { Calendar, MapPin, Users, Trash2, Edit2 } from 'lucide-react';

const EventCard = ({ event, onRsvp, isAdmin, onDelete, onEdit }) => {
    const dateObj = new Date(event.date);
    const dateStr = dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric'
    });

    const isFull = (event._count?.rsvps || 0) >= event.capacity;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
            {/* Image Header */}
            <div className="h-48 w-full bg-gray-100 relative">
                {event.imageUrl ? (
                    <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-brand-600 to-brand-900 flex items-center justify-center">
                        <Calendar className="w-12 h-12 text-white/50" />
                    </div>
                )}

                {/* Capacity Badge */}
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-gray-700 shadow-sm flex items-center">
                    <Users className="w-3 h-3 mr-1" />
                    {event._count?.rsvps || 0}/{event.capacity}
                </div>

                {/* Category Badge */}
                {event.category && (
                    <div className="absolute top-4 left-4 bg-brand-900/80 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider">
                        {event.category}
                    </div>
                )}

                {/* Admin Delete Action */}
                {isAdmin && (
                    <div className="absolute bottom-4 right-4 flex gap-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit(event);
                            }}
                            className="bg-white/90 backdrop-blur-sm p-2 rounded-lg text-gray-400 hover:text-blue-600 transition-colors shadow-sm"
                            title="Edit Event"
                        >
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
                                    onDelete(event.id);
                                }
                            }}
                            className="bg-white/90 backdrop-blur-sm p-2 rounded-lg text-gray-400 hover:text-red-600 transition-colors shadow-sm"
                            title="Delete Event"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1 leading-tight group-hover:text-brand-700 transition-colors">
                            {event.title}
                        </h3>
                        <p className="text-sm text-gray-500 font-medium flex items-center">
                            <Calendar className="w-3.5 h-3.5 mr-1.5" />
                            {dateStr}
                        </p>
                        <p className="text-xs text-gray-400 mt-1 flex items-center">
                            <MapPin className="w-3.5 h-3.5 mr-1.5" />
                            {event.location || 'TBD'}
                        </p>
                    </div>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {event.description}
                </p>

                {/* Footer / Action */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex -space-x-2">
                        {/* Placeholder avatars could go here */}
                    </div>

                    <button
                        onClick={() => onRsvp && onRsvp(event.id)}
                        disabled={false} // logic for already joined to come later
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all transform active:scale-95 ${isFull
                            ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                            : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
                            }`}
                    >
                        {isFull ? 'Join Waitlist' : 'RSVP Now'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EventCard;
