'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { appointmentsApi, contactsApi } from '@/lib/api';
import { PatientTimeline } from '@/components/patient-timeline';
import { ChatInterface } from '@/components/chat-interface';
import { Calendar, Users, AlertCircle, MessageSquare } from 'lucide-react';

export default function DashboardPage() {
    const [todaysAppointments, setTodaysAppointments] = useState<any[]>([]);
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [urgentAttention, setUrgentAttention] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            // Load today's appointments
            const appointmentsRes = await appointmentsApi.getTodaysAppointments();
            setTodaysAppointments(appointmentsRes.data);

            // Load all patients (we'd filter for urgent in a real implementation)
            const contactsRes = await contactsApi.getAll('PATIENT');
            // For demo, simulate urgent attention list (patients with emergency interactions)
            setUrgentAttention([]);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const selectPatient = async (contactId: number) => {
        try {
            const res = await contactsApi.getById(contactId);
            setSelectedPatient(res.data);
        } catch (error) {
            console.error('Failed to load patient:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <p className="text-muted-foreground">Loading Doctor's Cockpit...</p>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-background">
            {/* LEFT PANEL - Appointments & Urgent List */}
            <div className="w-80 border-r bg-card p-4 overflow-y-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold mb-2">Doctor's Cockpit</h1>
                    <p className="text-sm text-muted-foreground">
                        {format(new Date(), 'EEEE, MMMM d, yyyy')}
                    </p>
                </div>

                {/* Today's Appointments */}
                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                        <Calendar className="h-5 w-5 text-primary" />
                        <h2 className="text-lg font-semibold">Today's Appointments</h2>
                    </div>

                    {todaysAppointments.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No appointments today</p>
                    ) : (
                        <div className="space-y-2">
                            {todaysAppointments.map((apt) => (
                                <Card
                                    key={apt.id}
                                    className="cursor-pointer hover:bg-accent transition-colors"
                                    onClick={() => selectPatient(apt.contactId)}
                                >
                                    <CardContent className="p-3">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium text-sm">
                                                    {format(new Date(apt.scheduledAt), 'h:mm a')}
                                                </p>
                                                <p className="text-xs text-muted-foreground">{apt.serviceType}</p>
                                            </div>
                                            <span
                                                className={`text-xs px-2 py-1 rounded ${apt.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-700' :
                                                        apt.status === 'CHECKED_IN' ? 'bg-green-100 text-green-700' :
                                                            apt.status === 'NO_SHOW' ? 'bg-red-100 text-red-700' :
                                                                'bg-gray-100 text-gray-700'
                                                    }`}
                                            >
                                                {apt.status}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* Urgent Attention */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <AlertCircle className="h-5 w-5 text-destructive" />
                        <h2 className="text-lg font-semibold">Urgent Attention</h2>
                    </div>

                    {urgentAttention.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No urgent messages</p>
                    ) : (
                        <div className="space-y-2">
                            {urgentAttention.map((patient) => (
                                <Card
                                    key={patient.id}
                                    className="cursor-pointer hover:bg-accent border-destructive/50"
                                    onClick={() => selectPatient(patient.id)}
                                >
                                    <CardContent className="p-3">
                                        <p className="font-medium text-sm">{patient.name}</p>
                                        <p className="text-xs text-muted-foreground">{patient.phoneNumber}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* CENTER PANEL - Active Patient Card */}
            <div className="flex-1 flex flex-col">
                {selectedPatient ? (
                    <>
                        {/* Patient Header */}
                        <div className="border-b p-4 bg-card">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold">{selectedPatient.name || 'Unknown'}</h2>
                                    <div className="flex items-center gap-4 mt-1">
                                        <p className="text-sm text-muted-foreground">{selectedPatient.phoneNumber}</p>
                                        {selectedPatient.tags && selectedPatient.tags.length > 0 && (
                                            <div className="flex gap-1">
                                                {selectedPatient.tags.map((tag: string) => (
                                                    <span
                                                        key={tag}
                                                        className="text-xs px-2 py-1 rounded bg-purple-100 text-purple-700"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <span
                                        className={`px-3 py-1 rounded-full text-sm font-medium ${selectedPatient.type === 'PATIENT'
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-yellow-100 text-yellow-700'
                                            }`}
                                    >
                                        {selectedPatient.type}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Patient Content - Timeline & Chat */}
                        <div className="flex-1 overflow-hidden flex">
                            {/* Timeline */}
                            <div className="flex-1 overflow-y-auto p-4">
                                <PatientTimeline patient={selectedPatient} />
                            </div>

                            {/* Chat Interface */}
                            <div className="w-96 border-l">
                                <ChatInterface patient={selectedPatient} />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                            <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">No Patient Selected</h3>
                            <p className="text-muted-foreground">
                                Select a patient from today's appointments or urgent list
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
