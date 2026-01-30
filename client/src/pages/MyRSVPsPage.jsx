import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import EventCard from '../components/EventCard';
import api from '../api';

const MyRSVPsPage = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMyEvents = async () => {
            try {
                const response = await api.get('/events/my-rsvps');
                setEvents(response.data);
            } catch (error) {
                console.error('Failed to fetch your events', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMyEvents();
    }, []);

    const handleRsvp = async (eventId) => {
        // This is for canceling RSVPs from this page
        try {
            await api.delete(`/events/${eventId}/rsvp`);
            // Refresh the list
            const response = await api.get('/events/my-rsvps');
            setEvents(response.data);
        } catch (error) {
            alert('Failed to cancel RSVP');
        }
    };

    return (
        <Layout>
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">My Schedule</h1>
                    <p className="text-gray-500">Events you've joined</p>
                </div>

                {/* Loading State */}
                {loading ? (
                    <div className="text-center py-12">
                        <p className="text-gray-400">Loading your events...</p>
                    </div>
                ) : (
                    <>
                        {/* Empty State */}
                        {events.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-1">No events yet</h3>
                                <p className="text-gray-500 mb-4">You haven't joined any events yet.</p>
                                <a href="/events" className="inline-block px-4 py-2 bg-brand-900 text-white rounded-lg hover:bg-brand-800 transition">
                                    Browse Events
                                </a>
                            </div>
                        ) : (
                            <>
                                {/* Stats Row */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                                    <div className="bg-white p-4 rounded-xl border border-gray-100">
                                        <p className="text-sm text-gray-500 mb-1">Total Events</p>
                                        <p className="text-2xl font-bold text-brand-900">{events.length}</p>
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border border-gray-100">
                                        <p className="text-sm text-gray-500 mb-1">Confirmed</p>
                                        <p className="text-2xl font-bold text-green-600">
                                            {events.filter(e => e.myRsvpStatus === 'CONFIRMED').length}
                                        </p>
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border border-gray-100">
                                        <p className="text-sm text-gray-500 mb-1">Waitlisted</p>
                                        <p className="text-2xl font-bold text-orange-600">
                                            {events.filter(e => e.myRsvpStatus === 'WAITLIST').length}
                                        </p>
                                    </div>
                                </div>

                                {/* Events Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {events.map((event) => (
                                        <div key={event.id} className="relative">
                                            <EventCard event={event} onRsvp={handleRsvp} />
                                            {event.myRsvpStatus === 'WAITLIST' && (
                                                <div className="absolute top-2 left-2 bg-orange-500 text-white px-2 py-1 rounded-lg text-xs font-semibold">
                                                    Waitlisted
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </>
                )}
            </div>
        </Layout>
    );
};

export default MyRSVPsPage;
