import { Controller, Post, Get, Body, Query, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ContactService } from '../../crm-core/services/contact.service';
import { InteractionService } from '../../crm-core/services/interaction.service';
import { WhatsappService } from '../services/whatsapp.service';

@Controller('webhook')
export class WebhookController {
    constructor(
        private readonly configService: ConfigService,
        private readonly contactService: ContactService,
        private readonly interactionService: InteractionService,
        private readonly whatsappService: WhatsappService,
    ) { }

    /**
     * Webhook verification (GET)
     * WhatsApp requires this for initial setup
     */
    @Get()
    verifyWebhook(
        @Query('hub.mode') mode: string,
        @Query('hub.verify_token') token: string,
        @Query('hub.challenge') challenge: string,
    ) {
        const verifyToken = this.configService.get<string>('WHATSAPP_WEBHOOK_VERIFY_TOKEN');

        if (mode === 'subscribe' && token === verifyToken) {
            console.log('✅ Webhook verified');
            return challenge;
        }

        console.log('❌ Webhook verification failed');
        return 'Forbidden';
    }

    /**
     * Webhook receiver (POST)
     * DIRECT INTEGRATION: WhatsApp -> NestJS -> Neon DB
     */
    @Post()
    async handleWebhook(@Body() body: any, @Req() req: any) {
        console.log('📨 Webhook received:', JSON.stringify(body, null, 2));

        try {
            // Extract message data from WhatsApp webhook payload
            const entry = body.entry?.[0];
            const changes = entry?.changes?.[0];
            const value = changes?.value;
            const messages = value?.messages;

            if (!messages || messages.length === 0) {
                // Handle status updates (delivered, read, etc.)
                return { status: 'ok' };
            }

            const message = messages[0];
            const from = message.from; // Phone number
            const messageId = message.id;
            const messageType = message.type;

            // Extract message content
            let messageText = '';
            let mediaUrl = '';
            let mediaType = '';

            if (messageType === 'text') {
                messageText = message.text.body;
            } else if (messageType === 'image') {
                mediaType = 'image';
                mediaUrl = message.image.id; // You'd need to download this using Media API
            }

            // Step 1: Get or create Contact (auto-create as LEAD)
            const contact = await this.contactService.getOrCreateContact(from);

            // Step 2: Log interaction to timeline
            const detectedIntent = this.interactionService.detectBookingIntent(messageText)
                ? 'BOOKING'
                : this.interactionService.detectEmergencyIntent(messageText)
                    ? 'EMERGENCY'
                    : undefined;

            await this.interactionService.logInteraction({
                contactId: contact.id,
                channel: 'WHATSAPP',
                direction: 'INBOUND',
                contentPayload: {
                    text: messageText,
                    mediaUrl,
                    mediaType,
                    metadata: { messageId },
                },
                detectedIntent,
            });

            // Step 3: Update last interaction timestamp
            await this.contactService.updateLastInteraction(contact.id);

            // Step 4: Check for booking intent -> convert Lead to Patient
            if (detectedIntent === 'BOOKING' && contact.type === 'LEAD') {
                await this.contactService.convertLeadToPatient(contact.id);

                // Send auto-response
                await this.whatsappService.sendTextMessage(
                    from,
                    "Great! I'd be happy to help you book an appointment. Let me connect you with our team.",
                );

                // Log outbound response
                await this.interactionService.logInteraction({
                    contactId: contact.id,
                    channel: 'WHATSAPP',
                    direction: 'OUTBOUND',
                    contentPayload: {
                        text: "Great! I'd be happy to help you book an appointment. Let me connect you with our team.",
                    },
                });
            }

            // Step 5: Mark message as read
            await this.whatsappService.markAsRead(messageId);

            return { status: 'ok' };
        } catch (error) {
            console.error('❌ Webhook processing error:', error);
            return { status: 'error', message: error.message };
        }
    }
}
