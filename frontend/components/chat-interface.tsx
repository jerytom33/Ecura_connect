'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { whatsappApi } from '@/lib/api';
import { Send } from 'lucide-react';

export function ChatInterface({ patient }: { patient: any }) {
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);

    const handleSendMessage = async () => {
        if (!message.trim()) return;

        setSending(true);
        try {
            // Send WhatsApp message directly from dashboard
            await whatsappApi.sendMessage(patient.phoneNumber, message);

            // Clear input
            setMessage('');

            // In a real app, you'd update the timeline here with the sent message
            alert('Message sent successfully!');
        } catch (error) {
            console.error('Failed to send message:', error);
            alert('Failed to send message');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            <CardHeader className="border-b">
                <CardTitle className="text-lg">Send WhatsApp Message</CardTitle>
            </CardHeader>

            <CardContent className="flex-1 p-4">
                <div className="space-y-4">
                    {/* Quick Templates */}
                    <div>
                        <p className="text-xs text-muted-foreground mb-2">Quick Templates</p>
                        <div className="space-y-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full justify-start text-xs"
                                onClick={() => setMessage("Hi! Your appointment is confirmed for tomorrow. Please arrive 10 minutes early. 😊")}
                            >
                                Appointment Reminder
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full justify-start text-xs"
                                onClick={() => setMessage("Your test results are ready. Please call or visit the clinic to discuss. 📋")}
                            >
                                Test Results Ready
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full justify-start text-xs"
                                onClick={() => setMessage("Would you like to schedule a follow-up appointment? We have slots available this week. 📅")}
                            >
                                Follow-up Request
                            </Button>
                        </div>
                    </div>

                    {/* Message Input */}
                    <div>
                        <p className="text-xs text-muted-foreground mb-2">Custom Message</p>
                        <textarea
                            className="w-full min-h-[120px] p-3 text-sm border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="Type your message..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />
                    </div>

                    {/* Send Button */}
                    <Button
                        className="w-full"
                        onClick={handleSendMessage}
                        disabled={sending || !message.trim()}
                    >
                        <Send className="h-4 w-4 mr-2" />
                        {sending ? 'Sending...' : 'Send WhatsApp Message'}
                    </Button>

                    {/* Info */}
                    <div className="text-xs text-muted-foreground p-3 bg-muted rounded">
                        💡 Messages sent here will be logged to the patient's timeline automatically.
                    </div>
                </div>
            </CardContent>
        </div>
    );
}
