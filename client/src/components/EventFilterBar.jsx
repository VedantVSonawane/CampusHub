import React from 'react';
import { Search } from 'lucide-react';

const EventFilterBar = ({
    searchQuery,
    onSearch,
    selectedCategory,
    onCategorySelect
}) => {
    const categories = ["All", "Academic", "Social", "Sports", "Workshop", "Technical", "Cultural"];

    return (
        <div className="space-y-6 mb-8">
            {/* Search Input */}
            <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-brand-800 transition-colors" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearch(e.target.value)}
                    placeholder="Search events, clubs, or tags..."
                    className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-4 focus:ring-brand-800/5 focus:border-brand-800 outline-none transition-all text-sm font-medium"
                />
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none no-scrollbar">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => onCategorySelect(cat)}
                        className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedCategory === cat
                                ? 'bg-brand-800 text-white shadow-lg shadow-brand-800/20 active:scale-95'
                                : 'bg-white text-gray-400 border border-gray-100 hover:border-brand-200 hover:text-brand-800'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default EventFilterBar;
