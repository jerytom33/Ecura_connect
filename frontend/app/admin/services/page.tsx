'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Service {
    id: number;
    name: string;
    description: string;
    price: string;
    durationMinutes: number;
    isActive: boolean;
    category: { name: string } | null;
    clinic: { name: string };
}

export default function ServicesPage() {
    const [services, setServices] = useState<Service[]>([]);

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/services`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setServices(data);
            }
        } catch (error) {
            console.error('Failed to fetch services:', error);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Services Management</h1>
                <Button className="bg-orange-500 hover:bg-orange-600">+ Add Service</Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Services</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left p-4">ID</th>
                                    <th className="text-left p-4">Service Name</th>
                                    <th className="text-left p-4">Category</th>
                                    <th className="text-left p-4">Clinic</th>
                                    <th className="text-left p-4">Price</th>
                                    <th className="text-left p-4">Duration</th>
                                    <th className="text-left p-4">Status</th>
                                    <th className="text-left p-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {services.map((service) => (
                                    <tr key={service.id} className="border-b hover:bg-gray-50">
                                        <td className="p-4">{service.id}</td>
                                        <td className="p-4 font-medium">{service.name}</td>
                                        <td className="p-4">{service.category?.name || 'N/A'}</td>
                                        <td className="p-4">{service.clinic.name}</td>
                                        <td className="p-4">${service.price}</td>
                                        <td className="p-4">{service.durationMinutes} min</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs ${service.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {service.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <Button variant="outline" size="sm">Edit</Button>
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
