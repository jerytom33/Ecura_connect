'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Visit {
    id: number;
    visitDate: string;
    patient: { name: string };
    symptoms: string;
    diagnosis: string;
    treatmentPlan: string;
}

export default function VisitsPage() {
    const [visits, setVisits] = useState<Visit[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        fetchVisits();
    }, []);

    const fetchVisits = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/doctor/visits`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setVisits(data);
            }
        } catch (error) {
            console.error('Failed to fetch visits:', error);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">My Visits</h1>
                <Button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-orange-500 hover:bg-orange-600"
                >
                    + Create Visit Record
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Visit Records</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left p-4">Date</th>
                                    <th className="text-left p-4">Patient</th>
                                    <th className="text-left p-4">Symptoms</th>
                                    <th className="text-left p-4">Diagnosis</th>
                                    <th className="text-left p-4">Treatment</th>
                                    <th className="text-left p-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visits.map((visit) => (
                                    <tr key={visit.id} className="border-b hover:bg-gray-50">
                                        <td className="p-4">
                                            {new Date(visit.visitDate).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 font-medium">{visit.patient.name}</td>
                                        <td className="p-4">{visit.symptoms?.substring(0, 50)}...</td>
                                        <td className="p-4">{visit.diagnosis?.substring(0, 40)}...</td>
                                        <td className="p-4">{visit.treatmentPlan?.substring(0, 40)}...</td>
                                        <td className="p-4">
                                            <Button variant="outline" size="sm">View</Button>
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
