import React from 'react';

const StatusTracker = ({ statuses, currentStatus, theme = 'blue' }) => {
    const currentIndex = statuses.indexOf(currentStatus);

    const getThemeColors = () => {
        switch (theme) {
            case 'green':
                return {
                    active: 'bg-green-600',
                    inactive: 'bg-gray-200',
                    textActive: 'text-green-700',
                    textInactive: 'text-gray-400',
                    lineActive: 'bg-green-600',
                };
            case 'purple':
                return {
                    active: 'bg-purple-600',
                    inactive: 'bg-gray-200',
                    textActive: 'text-purple-700',
                    textInactive: 'text-gray-400',
                    lineActive: 'bg-purple-600',
                };
            case 'blue':
            default:
                return {
                    active: 'bg-indigo-600',
                    inactive: 'bg-gray-200',
                    textActive: 'text-indigo-700',
                    textInactive: 'text-gray-400',
                    lineActive: 'bg-indigo-600',
                };
        }
    };

    const colors = getThemeColors();

    return (
        <div className="w-full py-4">
            <div className="flex items-center justify-between relative">
                {/* Connection Lines */}
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -translate-y-1/2 z-0"></div>
                <div
                    className={`absolute top-1/2 left-0 h-0.5 ${colors.lineActive} -translate-y-1/2 z-0 transition-all duration-500`}
                    style={{ width: `${(currentIndex / (statuses.length - 1)) * 100}%` }}
                ></div>

                {/* Status Points */}
                {statuses.map((status, index) => {
                    const isActive = index <= currentIndex;
                    const isCurrent = index === currentIndex;

                    return (
                        <div key={status} className="flex flex-col items-center relative z-10">
                            <div
                                className={`w-4 h-4 rounded-full transition-all duration-300 ${isActive ? colors.active : colors.inactive
                                    } ${isCurrent ? 'ring-4 ring-opacity-30 ring-indigo-400 scale-125' : ''}`}
                            ></div>
                            <span
                                className={`text-[10px] md:text-xs font-medium mt-2 absolute -bottom-6 whitespace-nowrap ${isActive ? 'text-gray-900 font-bold' : 'text-gray-400'
                                    }`}
                            >
                                {status}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default StatusTracker;
