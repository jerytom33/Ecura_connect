import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class WhatsappService {
    private readonly accessToken: string;
    private readonly phoneNumberId: string;
    private readonly apiUrl: string;

    constructor(private configService: ConfigService) {
        this.accessToken = this.configService.get<string>('WHATSAPP_ACCESS_TOKEN') || '';
        this.phoneNumberId = this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID') || '';
        this.apiUrl = `https://graph.facebook.com/v18.0/${this.phoneNumberId}/messages`;
    }

    /**
     * Send text message via WhatsApp Cloud API
     */
    async sendTextMessage(to: string, text: string) {
        try {
            const response = await axios.post(
                this.apiUrl,
                {
                    messaging_product: 'whatsapp',
                    recipient_type: 'individual',
                    to,
                    type: 'text',
                    text: { body: text },
                },
                {
                    headers: {
                        Authorization: `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                },
            );

            console.log(`✅ WhatsApp message sent to ${to}`);
            return response.data;
        } catch (error) {
            console.error('❌ Failed to send WhatsApp message:', error);
            throw error;
        }
    }

    /**
     * Send template message (pre-approved by WhatsApp)
     * Used for automated workflows (No-Show, Recall, etc.)
     */
    async sendTemplateMessage(
        to: string,
        templateName: string,
        languageCode: string = 'en',
        components?: any[],
    ) {
        try {
            const response = await axios.post(
                this.apiUrl,
                {
                    messaging_product: 'whatsapp',
                    recipient_type: 'individual',
                    to,
                    type: 'template',
                    template: {
                        name: templateName,
                        language: { code: languageCode },
                        components: components || [],
                    },
                },
                {
                    headers: {
                        Authorization: `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                },
            );

            console.log(`✅ WhatsApp template "${templateName}" sent to ${to}`);
            return response.data;
        } catch (error) {
            console.error('❌ Failed to send WhatsApp template:', error);
            throw error;
        }
    }

    /**
     * Mark message as read
     */
    async markAsRead(messageId: string) {
        try {
            await axios.post(
                this.apiUrl,
                {
                    messaging_product: 'whatsapp',
                    status: 'read',
                    message_id: messageId,
                },
                {
                    headers: {
                        Authorization: `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                },
            );
        } catch (error) {
            console.error('❌ Failed to mark message as read:', error);
        }
    }
}
