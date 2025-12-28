'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Doctor {
    id: number;
    user: {
        name: string;
        email: string;
        phone: string;
    };
    specialization: {
        name: string;
    } | null;
    clinic: {
        name: string;
    };
    consultationFee: string;
    experienceYears: number;
    status: string;
}

export default function DoctorsPage() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/doctors`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setDoctors(data);
            }
        } catch (error) {
            console.error('Failed to fetch doctors:', error);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Doctors Management</h1>
                <Button className="bg-orange-500 hover:bg-orange-600">
                    + Add Doctor
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Doctors</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left p-4">ID</th>
                                    <th className="text-left p-4">Name</th>
                                    <th className="text-left p-4">Email</th>
                                    <th className="text-left p-4">Phone</th>
                                    <th className="text-left p-4">Specialization</th>
                                    <th className="text-left p-4">Clinic</th>
                                    <th className="text-left p-4">Fee</th>
                                    <th className="text-left p-4">Experience</th>
                                    <th className="text-left p-4">Status</th>
                                    <th className="text-left p-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {doctors.map((doctor) => (
                                    <tr key={doctor.id} className="border-b hover:bg-gray-50">
                                        <td className="p-4">{doctor.id}</td>
                                        <td className="p-4 font-medium">{doctor.user.name}</td>
                                        <td className="p-4">{doctor.user.email}</td>
                                        <td className="p-4">{doctor.user.phone}</td>
                                        <td className="p-4">{doctor.specialization?.name || 'N/A'}</td>
                                        <td className="p-4">{doctor.clinic.name}</td>
                                        <td className="p-4">${doctor.consultationFee}</td>
                                        <td className="p-4">{doctor.experienceYears} yrs</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs ${doctor.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {doctor.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <Button variant="outline" size="sm">Manage</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
