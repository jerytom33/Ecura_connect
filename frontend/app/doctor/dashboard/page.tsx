'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DoctorDashboard() {
    const [stats, setStats] = useState({
        todayAppointments: 0,
        pendingVisits: 0,
        totalPatients: 0,
        totalVisits: 0,
    });

    const [todayAppointments, setTodayAppointments] = useState<any[]>([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');

            // Fetch stats
            const statsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/doctor/dashboard/stats`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (statsRes.ok) {
                const data = await statsRes.json();
                setStats(data);
            }

            // Fetch today's appointments
            const apptsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/doctor/dashboard/today-appointments`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (apptsRes.ok) {
                const data = await apptsRes.json();
                setTodayAppointments(data);
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">My Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.todayAppointments}</div>
                        <p className="text-xs text-gray-600">Scheduled for today</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Pending Visits</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.pendingVisits}</div>
                        <p className="text-xs text-gray-600">Need to create visit records</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalPatients}</div>
                        <p className="text-xs text-gray-600">Under my care</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalVisits}</div>
                        <p className="text-xs text-gray-600">Completed consultations</p>
                    </CardContent>
                </Card>
            </div>

            {/* Today's Appointments */}
            <Card>
                <CardHeader>
                    <CardTitle>Today's Appointments</CardTitle>
                </CardHeader>
                <CardContent>
                    {todayAppointments.length === 0 ? (
                        <p className="text-gray-500">No appointments scheduled for today</p>
                    ) : (
                        <div className="space-y-4">
                            {todayAppointments.map((appt) => (
                                <div key={appt.id} className="flex items-center justify-between p-4 border rounded-lg">
                                    <div>
                                        <p className="font-medium">{appt.contact?.name || 'Unknown Patient'}</p>
                                        <p className="text-sm text-gray-600">
                                            {new Date(appt.scheduledAt).toLocaleTimeString()} - {appt.serviceType}
                                        </p>
                                    </div>
                                    <div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${appt.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-800' :
                                                appt.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                    'bg-gray-100 text-gray-800'
                                            }`}>
                                            {appt.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
