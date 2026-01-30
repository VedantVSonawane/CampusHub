import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../api';
import Layout from '../components/Layout';
import { WelcomeBanner } from '../components/DashboardWidgets';
import CreateEventModal from '../components/CreateEventModal';
import ProfileWidget from '../components/ProfileWidget';
import CalendarWidget from '../components/CalendarWidget';
import EventFilterBar from '../components/EventFilterBar';
import EventCard from '../components/EventCard';
import EditProfileModal from '../components/EditProfileModal';
import Toast from '../components/Toast';

const DashboardPage = () => {
    const [events, setEvents] = useState([]);
    const [user, setUser] = useState({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [rsvpCount, setRsvpCount] = useState(0);
    const [toast, setToast] = useState(null);
    const [eventToEdit, setEventToEdit] = useState(null);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [profileData, setProfileData] = useState(null);

    // Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedDate, setSelectedDate] = useState(null);

    const fetchEvents = async () => {
        try {
            const eventsRes = await api.get('/events');
            setEvents(eventsRes.data);
        } catch (error) {
            console.error('Failed to fetch events', error);
        }
    };

    const fetchRsvpCount = async () => {
        try {
            const res = await api.get('/events/my-rsvps');
            setRsvpCount(res.data.length);
        } catch (error) {
            console.error('Failed to fetch RSVP count', error);
        }
    };

    const fetchProfile = async () => {
        try {
            const res = await api.get('/users/profile');
            setProfileData(res.data);
        } catch (error) {
            console.error('Failed to fetch profile', error);
        }
    };

    const handleDeleteEvent = async (eventId) => {
        try {
            await api.delete(`/events/${eventId}`);
            // Update local state to remove the deleted event
            setEvents(prev => prev.filter(e => e.id !== eventId));
            // Also refresh rsvp count just in case
            fetchRsvpCount();
            setToast({ message: 'Event successfully deleted!', type: 'success' });
        } catch (error) {
            setToast({ message: 'Failed to delete event: ' + (error.response?.data?.message || error.message), type: 'error' });
        }
    };

    const handleEditEvent = (event) => {
        setEventToEdit(event);
        setIsModalOpen(true);
    };

    const handleProfileUpdate = () => {
        fetchProfile();
        setToast({ message: 'Profile updated successfully!', type: 'success' });
    };

    useEffect(() => {
        const loadData = async () => {
            await fetchEvents();
            await fetchRsvpCount();
            await fetchProfile();
            const userData = JSON.parse(localStorage.getItem('user') || '{}');
            setUser(userData);
        };
        loadData();
    }, []);

    const filteredEvents = events.filter(event => {
        // Search filter
        const matchesSearch =
            event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            event.description.toLowerCase().includes(searchQuery.toLowerCase());

        // Category filter
        const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory;

        // Date filter
        let matchesDate = true;
        if (selectedDate) {
            const eventDate = new Date(event.date);
            const compareDate = new Date(selectedDate);
            // Compare YYYY-MM-DD
            matchesDate = eventDate.setHours(0, 0, 0, 0) >= compareDate.setHours(0, 0, 0, 0);
        }

        return matchesSearch && matchesCategory && matchesDate;
    });

    const isAdmin = user?.role === 'ADMIN';

    return (
        <Layout>
            <div className="max-w-[1400px] mx-auto">
                {/* Header Welcome Section */}
                <div className="mb-10">
                    <WelcomeBanner user={user} rsvpCount={rsvpCount} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Left Column: Event Feed */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-2">
                            <h2 className="text-2xl font-black text-brand-900 tracking-tight flex items-center gap-3">
                                <div className="w-2 h-8 bg-brand-800 rounded-full"></div>
                                Activity Feed
                            </h2>

                            {isAdmin && (
                                <button
                                    onClick={() => {
                                        setEventToEdit(null);
                                        setIsModalOpen(true);
                                    }}
                                    className="flex items-center px-6 py-3 bg-brand-800 text-white rounded-2xl font-black text-sm hover:bg-brand-900 transition-all shadow-xl shadow-brand-800/20 hover:-translate-y-0.5"
                                >
                                    <Plus className="w-5 h-5 mr-1" />
                                    Post Event
                                </button>
                            )}
                        </div>

                        {/* Search & Filter Bar */}
                        <EventFilterBar
                            searchQuery={searchQuery}
                            onSearch={setSearchQuery}
                            selectedCategory={selectedCategory}
                            onCategorySelect={setSelectedCategory}
                        />

                        {/* Event Feed List */}
                        <div className="space-y-6">
                            {filteredEvents.length === 0 ? (
                                <div className="text-center py-20 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-100">
                                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                                        <Plus className="w-10 h-10 text-gray-200" />
                                    </div>
                                    <p className="text-gray-900 font-black text-xl mb-1">Silence on Campus</p>
                                    <p className="text-gray-400 text-sm font-medium">No events match your current discovery filters.</p>
                                    <button
                                        onClick={() => {
                                            setSearchQuery('');
                                            setSelectedCategory('All');
                                            setSelectedDate(null);
                                        }}
                                        className="mt-6 text-brand-800 font-black uppercase text-[10px] tracking-widest hover:underline"
                                    >
                                        Clear All Filters
                                    </button>
                                </div>
                            ) : (
                                filteredEvents.map(event => (
                                    <EventCard
                                        key={event.id}
                                        event={event}
                                        isAdmin={isAdmin}
                                        onDelete={handleDeleteEvent}
                                        onEdit={handleEditEvent}
                                    />
                                ))
                            )}
                        </div>
                    </div>

                    {/* Right Column: Sticky Widget Stack */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-8 space-y-8 h-fit">
                            <ProfileWidget
                                user={user}
                                profile={profileData}
                                onEdit={() => setIsProfileModalOpen(true)}
                            />

                            <CalendarWidget
                                selectedDate={selectedDate}
                                onDateSelect={setSelectedDate}
                                events={events}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Event Modal */}
            <CreateEventModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                eventToEdit={eventToEdit}
                onEventCreated={() => {
                    fetchEvents();
                    setToast({ message: `Event successfully ${eventToEdit ? 'updated' : 'created'}!`, type: 'success' });
                }}
            />

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            <EditProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
                user={{ ...user, profile: profileData }}
                onUpdate={handleProfileUpdate}
            />
        </Layout>
    );
};

export default DashboardPage;
