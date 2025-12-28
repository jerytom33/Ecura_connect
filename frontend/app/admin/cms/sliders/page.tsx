'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface CMSSlider {
    id: number;
    title: string;
    subtitle: string;
    imageUrl: string;
    link: string;
    displayOrder: number;
    isActive: boolean;
}

export default function SlidersPage() {
    const [sliders, setSliders] = useState<CMSSlider[]>([]);

    useEffect(() => {
        fetchSliders();
    }, []);

    const fetchSliders = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/cms/sliders`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setSliders(data);
            }
        } catch (error) {
            console.error('Failed to fetch sliders:', error);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Website Sliders</h1>
                <Button className="bg-orange-500 hover:bg-orange-600">+ Add Slider</Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Homepage Sliders</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4">
                        {sliders.map((slider) => (
                            <div key={slider.id} className="flex items-center gap-4 p-4 border rounded-lg">
                                <img
                                    src={slider.imageUrl || '/placeholder.png'}
                                    alt={slider.title}
                                    className="w-32 h-20 object-cover rounded"
                                />
                                <div className="flex-1">
                                    <h3 className="font-semibold">{slider.title}</h3>
                                    <p className="text-sm text-gray-600">{slider.subtitle}</p>
                                    <p className="text-xs text-gray-500 mt-1">Order: {slider.displayOrder}</p>
                                </div>
                                <div>
                                    <span className={`px-2 py-1 rounded-full text-xs ${slider.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {slider.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm">Edit</Button>
                                    <Button variant="outline" size="sm">Delete</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
