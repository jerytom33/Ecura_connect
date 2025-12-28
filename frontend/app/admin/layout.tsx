'use client';

import { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

const navigation = [
    // Left column
    [
        { name: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
        { name: 'Staffs', href: '/admin/staff', icon: '👥' },
        { name: 'Doctors', href: '/admin/doctors', icon: '👨‍⚕️' },
        { name: 'Doctor Schedules', href: '/admin/schedules', icon: '📅' },
        { name: 'Patients', href: '/admin/patients', icon: '🏥' },
        { name: 'Appointments', href: '/admin/appointments', icon: '📋' },
        { name: 'Visits', href: '/admin/visits', icon: '🩺' },
        { name: 'Services', href: '/admin/services', icon: '⚕️' },
        { name: 'Service Categories', href: '/admin/service-categories', icon: '📂' },
        { name: 'Specializations', href: '/admin/specializations', icon: '🎓' },
        { name: 'Enquiries', href: '/admin/enquiries', icon: '💬' },
        { name: 'Subscribers', href: '/admin/subscribers', icon: '📧' },
        { name: 'Front CMS', href: '/admin/cms', icon: '🌐' },
    ],
    // Right column
    [
        { name: 'CMS', href: '/admin/cms', icon: '📄' },
        { name: 'Sliders', href: '/admin/cms/sliders', icon: '🖼️' },
        { name: 'Front Services', href: '/admin/cms/front-services', icon: '🔧' },
        { name: 'FAQs', href: '/admin/cms/faqs', icon: '❓' },
        { name: 'Front Patient Testimonials', href: '/admin/cms/testimonials', icon: '⭐' },
        { name: 'Settings', href: '/admin/settings', icon: '⚙️' },
        { name: 'Clinic Schedules', href: '/admin/clinic-schedules', icon: '🕐' },
        { name: 'Roles', href: '/admin/roles', icon: '🔐' },
        { name: 'Currencies', href: '/admin/currencies', icon: '💰' },
        { name: 'Countries', href: '/admin/countries', icon: '🌍' },
        { name: 'States', href: '/admin/states', icon: '🗺️' },
        { name: 'Cities', href: '/admin/cities', icon: '🏙️' },
    ],
];

export default function AdminLayout({ children }: { children: ReactNode }) {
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
                <h1 className="text-2xl font-bold text-orange-400">Admin Panel</h1>
                <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-md text-sm font-medium"
                >
                    Logout
                </button>
            </div>

            <div className="flex">
                {/* Sidebar */}
                <div className="w-80 min-h-[calc(100vh-64px)] bg-slate-900 text-gray-300 p-6">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-1">
                        {/* Left Column */}
                        <div className="space-y-1">
                            {navigation[0].map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-slate-800 transition-colors ${pathname === item.href
                                            ? 'bg-orange-500 text-white'
                                            : 'text-gray-300'
                                        }`}
                                >
                                    <span className="text-orange-400">▶</span>
                                    <span>{item.name}</span>
                                </Link>
                            ))}
                        </div>

                        {/* Right Column */}
                        <div className="space-y-1">
                            {navigation[1].map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-slate-800 transition-colors ${pathname === item.href
                                            ? 'bg-orange-500 text-white'
                                            : 'text-gray-300'
                                        }`}
                                >
                                    <span className="text-orange-400">▶</span>
                                    <span>{item.name}</span>
                                </Link>
                            ))}
                        </div>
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
