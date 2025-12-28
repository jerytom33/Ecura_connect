'use client';

import { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

const navigation = [
    { name: 'Dashboard', href: '/doctor/dashboard', icon: '📊' },
    { name: 'Appointments', href: '/doctor/appointments', icon: '📅' },
    { name: 'Google calendar Integration', href: '/doctor/calendar', icon: '🗓️' },
    { name: 'My Schedule', href: '/doctor/schedule', icon: '⏰' },
    { name: 'Visits', href: '/doctor/visits', icon: '🩺' },
];

export default function DoctorLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-orange-400">Doctor Panel</h1>
                <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-md text-sm font-medium"
                >
                    Logout
                </button>
            </div>

            <div className="flex">
                {/* Sidebar - Simpler than admin */}
                <div className="w-72 min-h-[calc(100vh-64px)] bg-slate-900 text-gray-300 p-6">
                    <div className="space-y-1">
                        {navigation.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-md text-sm hover:bg-slate-800 transition-colors ${pathname === item.href
                                        ? 'bg-orange-500 text-white'
                                        : 'text-gray-300'
                                    }`}
                            >
                                <span className="text-orange-400 text-xl">▶</span>
                                <span>{item.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 p-8">
                    {children}
                </div>
            </div>
        </div>
    );
}
