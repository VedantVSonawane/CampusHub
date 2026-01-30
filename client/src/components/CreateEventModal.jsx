import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../api';

const CreateEventModal = ({ isOpen, onClose, onEventCreated, eventToEdit = null, clubId = null }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        date: '',
        capacity: '',
        imageUrl: '',
        category: 'General',
        location: '',
        clubId: clubId || null
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (eventToEdit) {
            // Format date for datetime-local input (YYYY-MM-DDTHH:mm)
            const d = new Date(eventToEdit.date);
            const formattedDate = d.toISOString().slice(0, 16);

            setFormData({
                title: eventToEdit.title || '',
                description: eventToEdit.description || '',
                date: formattedDate || '',
                capacity: eventToEdit.capacity || '',
                imageUrl: eventToEdit.imageUrl || '',
                category: eventToEdit.category || 'General',
                location: eventToEdit.location || '',
                clubId: eventToEdit.clubId || clubId || null
            });
        } else {
            setFormData({
                title: '',
                description: '',
                date: '',
                capacity: '',
                imageUrl: '',
                category: 'General',
                location: '',
                clubId: clubId || null
            });
        }
    }, [eventToEdit, isOpen, clubId]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (eventToEdit) {
                await api.put(`/events/${eventToEdit.id}`, formData);
            } else {
                await api.post('/events', formData);
            }
            onEventCreated();
            onClose();
            // Reset form
            setFormData({ title: '', description: '', date: '', capacity: '', imageUrl: '', category: 'General', location: '', clubId: clubId || null });
        } catch (error) {
            alert(`Failed to ${eventToEdit ? 'update' : 'create'} event: ` + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md rounded-xl shadow-xl overflow-hidden animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">
                        {eventToEdit ? 'Edit Event' : 'Create New Event'}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                        <input
                            type="text"
                            name="title"
                            required
                            value={formData.title}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-600 transition"
                            placeholder="Event Title"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Event Banner URL (Unsplash/Imgur)</label>
                        <input
                            type="url"
                            name="imageUrl"
                            value={formData.imageUrl}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-600 transition"
                            placeholder="https://..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            name="description"
                            required
                            value={formData.description}
                            onChange={handleChange}
                            rows="3"
                            className="w-full rounded-lg border border-gray-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-600 transition"
                            placeholder="What is this event about?"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-600 transition bg-white"
                            >
                                <option value="General">General</option>
                                <option value="Academic">Academic</option>
                                <option value="Social">Social</option>
                                <option value="Sports">Sports</option>
                                <option value="Workshop">Workshop</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                            <input
                                type="text"
                                name="location"
                                required
                                value={formData.location}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-600 transition"
                                placeholder="Room 101, Gymsal, etc."
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                            <input
                                type="datetime-local"
                                name="date"
                                required
                                value={formData.date}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-600 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
                            <input
                                type="number"
                                name="capacity"
                                required
                                min="1"
                                value={formData.capacity}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-600 transition"
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end space-x-3 mt-6 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium text-white bg-brand-900 rounded-lg hover:bg-brand-800 transition-colors disabled:opacity-50"
                        >
                            {loading ? (eventToEdit ? 'Saving...' : 'Creating...') : (eventToEdit ? 'Save Changes' : 'Create Event')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateEventModal;
