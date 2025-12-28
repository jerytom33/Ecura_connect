'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Schedule {
    id: number;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotDurationMinutes: number;
    isAvailable: boolean;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function SchedulePage() {
    const [schedules, setSchedules] = useState<Schedule[]>([]);

    useEffect(() => {
        fetchSchedules();
    }, []);

    const fetchSchedules = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/doctor/schedule`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setSchedules(data);
            }
        } catch (error) {
            console.error('Failed to fetch schedules:', error);
        }
    };

    const toggleAvailability = async (scheduleId: number, isAvailable: boolean) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/doctor/schedule/${scheduleId}/toggle`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ isAvailable: !isAvailable }),
            });
            fetchSchedules();
        } catch (error) {
            console.error('Failed to toggle availability:', error);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">My Schedule</h1>
                <Button className="bg-orange-500 hover:bg-orange-600">+ Add Time Slot</Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Weekly Schedule</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {DAYS.map((day, dayIndex) => {
                            const daySchedules = schedules.filter(s => s.dayOfWeek === dayIndex);

                            return (
                                <div key={dayIndex} className="border rounded-lg p-4">
                                    <h3 className="font-semibold text-lg mb-2">{day}</h3>
                                    {daySchedules.length === 0 ? (
                                        <p className="text-gray-500 text-sm">No schedule set</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {daySchedules.map((schedule) => (
                                                <div key={schedule.id} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                                                    <div>
                                                        <span className="font-medium">
                                                            {schedule.startTime} - {schedule.endTime}
                                                        </span>
                                                        <span className="text-sm text-gray-600 ml-4">
                                                            ({schedule.slotDurationMinutes} min slots)
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            variant={schedule.isAvailable ? "default" : "outline"}
                                                            size="sm"
                                                            onClick={() => toggleAvailability(schedule.id, schedule.isAvailable)}
                                                        >
                                                            {schedule.isAvailable ? 'Available' : 'Unavailable'}
                                                        </Button>
                                                        <Button variant="outline" size="sm">Edit</Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
