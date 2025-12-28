'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { MessageSquare, Calendar, Pill, FileText, Phone, Mail } from 'lucide-react';

interface TimelineEvent {
    type: 'interaction' | 'appointment' | 'prescription' | 'clinical_note';
    timestamp: Date;
    data: any;
}

export function PatientTimeline({ patient }: { patient: any }) {
    // Combine all patient activities into a single timeline
    const events: TimelineEvent[] = [];

    // Add interactions
    if (patient.interactions) {
        patient.interactions.forEach((interaction: any) => {
            events.push({
                type: 'interaction',
                timestamp: new Date(interaction.timestamp),
                data: interaction,
            });
        });
    }

    // Add appointments
    if (patient.appointments) {
        patient.appointments.forEach((appointment: any) => {
            events.push({
                type: 'appointment',
                timestamp: new Date(appointment.scheduledAt),
                data: appointment,
            });

            // Add prescriptions from this appointment
            if (appointment.prescriptions) {
                appointment.prescriptions.forEach((prescription: any) => {
                    events.push({
                        type: 'prescription',
                        timestamp: new Date(prescription.createdAt),
                        data: prescription,
                    });
                });
            }

            // Add clinical notes from this appointment
            if (appointment.clinicalNotes) {
                appointment.clinicalNotes.forEach((note: any) => {
                    events.push({
                        type: 'clinical_note',
                        timestamp: new Date(note.createdAt),
                        data: note,
                    });
                });
            }
        });
    }

    // Sort by timestamp (newest first)
    events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    const getEventIcon = (type: string) => {
        switch (type) {
            case 'interaction':
                return MessageSquare;
            case 'appointment':
                return Calendar;
            case 'prescription':
                return Pill;
            case 'clinical_note':
                return FileText;
            default:
                return MessageSquare;
        }
    };

    const getChannelIcon = (channel: string) => {
        switch (channel) {
            case 'WHATSAPP':
                return MessageSquare;
            case 'PHONE':
                return Phone;
            case 'EMAIL':
                return Mail;
            default:
                return MessageSquare;
        }
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Patient Timeline</h3>

            {events.length === 0 ? (
                <Card>
                    <CardContent className="p-6 text-center text-muted-foreground">
                        No interactions or appointments yet
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {events.map((event, index) => {
                        const Icon = getEventIcon(event.type);

                        return (
                            <Card key={index} className="relative">
                                {/* Timeline Line */}
                                {index < events.length - 1 && (
                                    <div className="absolute left-8 top-14 bottom-0 w-0.5 bg-border -translate-x-1/2" />
                                )}

                                <CardHeader className="pb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                            <Icon className="h-4 w-4 text-primary" />
                                        </div>
                                        <div className="flex-1">
                                            <CardTitle className="text-base">
                                                {event.type === 'interaction' && 'WhatsApp Message'}
                                                {event.type === 'appointment' && 'Appointment'}
                                                {event.type === 'prescription' && 'Prescription'}
                                                {event.type === 'clinical_note' && 'Clinical Note'}
                                            </CardTitle>
                                            <p className="text-xs text-muted-foreground">
                                                {format(event.timestamp, 'PPp')}
                                            </p>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="pt-0 pl-14">
                                    {/* Interaction */}
                                    {event.type === 'interaction' && (
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                {(() => {
                                                    const ChannelIcon = getChannelIcon(event.data.channel);
                                                    return <ChannelIcon className="h-3 w-3 text-muted-foreground" />;
                                                })()}
                                                <span className="text-xs text-muted-foreground">
                                                    {event.data.channel} • {event.data.direction}
                                                </span>
                                                {event.data.detectedIntent && (
                                                    <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                                                        {event.data.detectedIntent}
                                                    </span>
                                                )}
                                            </div>

                                            <div className={`p-3 rounded-lg ${event.data.direction === 'INBOUND'
                                                    ? 'bg-muted'
                                                    : 'bg-primary/10'
                                                }`}>
                                                <p className="text-sm">
                                                    {event.data.contentPayload?.text || 'Media message'}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Appointment */}
                                    {event.type === 'appointment' && (
                                        <div>
                                            <div className="grid grid-cols-2 gap-2 text-sm">
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Status</p>
                                                    <p className="font-medium">{event.data.status}</p>
                                                </div>
                                                <div>
                                                    <p className="text-muted-foreground text-xs">Service</p>
                                                    <p className="font-medium">{event.data.serviceType || 'General'}</p>
                                                </div>
                                                {event.data.doctorName && (
                                                    <div>
                                                        <p className="text-muted-foreground text-xs">Doctor</p>
                                                        <p className="font-medium">{event.data.doctorName}</p>
                                                    </div>
                                                )}
                                            </div>
                                            {event.data.notes && (
                                                <div className="mt-2 p-2 bg-muted rounded text-sm">
                                                    {event.data.notes}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Prescription */}
                                    {event.type === 'prescription' && (
                                        <div>
                                            {event.data.medications?.map((med: any, i: number) => (
                                                <div key={i} className="mb-2 last:mb-0">
                                                    <p className="font-medium text-sm">{med.name}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {med.dosage} • {med.frequency} • {med.duration}
                                                    </p>
                                                </div>
                                            ))}
                                            {event.data.instructions && (
                                                <div className="mt-2 p-2 bg-muted rounded text-sm">
                                                    {event.data.instructions}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Clinical Note */}
                                    {event.type === 'clinical_note' && (
                                        <div className="space-y-2">
                                            {event.data.diagnosis && (
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Diagnosis</p>
                                                    <p className="text-sm">{event.data.diagnosis}</p>
                                                </div>
                                            )}
                                            {event.data.symptoms && (
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Symptoms</p>
                                                    <p className="text-sm">{event.data.symptoms}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
