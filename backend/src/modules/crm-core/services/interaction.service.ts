import { Injectable } from '@nestjs/common';
import { db } from '@/db';
import { interactions } from '@/db/schema';

type InteractionPayload = {
    text?: string;
    mediaUrl?: string;
    mediaType?: string;
    templateName?: string;
    metadata?: Record<string, any>;
};

@Injectable()
export class InteractionService {
    /**
     * Log interaction for timeline view
     * Every message, call, email gets logged here
     */
    async logInteraction(params: {
        contactId: number;
        channel: 'WHATSAPP' | 'PHONE' | 'EMAIL' | 'IN_PERSON';
        direction: 'INBOUND' | 'OUTBOUND';
        contentPayload: InteractionPayload;
        detectedIntent?: string;
    }) {
        const interaction = await db
            .insert(interactions)
            .values({
                contactId: params.contactId,
                channel: params.channel,
                direction: params.direction,
                contentPayload: params.contentPayload as any,
                detectedIntent: params.detectedIntent,
            })
            .returning();

        console.log(
            `📝 Interaction logged: ${params.channel} ${params.direction} for contact ${params.contactId}`,
        );

        return interaction[0];
    }

    /**
     * Simple NLP intent detection
     * Checks message for booking keywords
     */
    detectBookingIntent(messageText: string): boolean {
        const bookingKeywords = [
            'book',
            'appointment',
            'schedule',
            'visit',
            'consultation',
            'doctor',
            'meet',
        ];

        const lowerMessage = messageText.toLowerCase();
        return bookingKeywords.some((keyword) => lowerMessage.includes(keyword));
    }

    /**
     * Detect emergency keywords for "Urgent Attention" list
     */
    detectEmergencyIntent(messageText: string): boolean {
        const emergencyKeywords = [
            'emergency',
            'urgent',
            'help',
            'pain',
            'bleeding',
            'severe',
        ];

        const lowerMessage = messageText.toLowerCase();
        return emergencyKeywords.some((keyword) => lowerMessage.includes(keyword));
    }
}
