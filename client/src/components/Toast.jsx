import React, { useEffect } from 'react';
import { CheckCircle, X } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    const styles = {
        success: 'bg-green-50 border-green-200 text-green-800',
        error: 'bg-red-50 border-red-200 text-red-800',
    };

    const icons = {
        success: <CheckCircle className="w-5 h-5 text-green-500" />,
        error: <X className="w-5 h-5 text-red-500" />,
    };

    return (
        <div className={`fixed bottom-6 right-6 z-[100] flex items-center p-4 rounded-xl border shadow-lg animate-slide-in-up ${styles[type]}`}>
            <div className="flex-shrink-0 mr-3">
                {icons[type]}
            </div>
            <div className="text-sm font-semibold mr-8">
                {message}
            </div>
            <button
                onClick={onClose}
                className="ml-auto p-1 hover:bg-black/5 rounded-lg transition-colors"
            >
                <X className="w-4 h-4 opacity-50" />
            </button>
        </div>
    );
};

export default Toast;
