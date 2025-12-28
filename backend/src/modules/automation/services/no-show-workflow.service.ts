import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AppointmentService } from '../../booking/services/appointment.service';
import { WhatsappService } from '../../whatsapp/services/whatsapp.service';
import { InteractionService } from '../../crm-core/services/interaction.service';
import { ContactService } from '../../crm-core/services/contact.service';

@Injectable()
export class NoShowWorkflowService {
    constructor(
        private readonly appointmentService: AppointmentService,
        private readonly whatsappService: WhatsappService,
        private readonly interactionService: InteractionService,
        private readonly contactService: ContactService,
    ) { }

    /**
     * NO-SHOW DETECTION WORKFLOW
     * Runs: Every hour
     * Logic: If appointment time > current time + 1 hour AND status still SCHEDULED:
     *   1. Mark as NO_SHOW
     *   2. Add "missed-appt" tag to contact
     *   3. Send WhatsApp template: "We missed you. Would you like to reschedule?"
     */
    @Cron(CronExpression.EVERY_HOUR)
    async detectAndHandleNoShows() {
        console.log('🔍 Running No-Show Detection Workflow...');

        const noShows = await this.appointmentService.detectNoShows();

        for (const appointment of noShows) {
            try {
                // Step 1: Mark as NO_SHOW
                await this.appointmentService.updateAppointmentStatus(
                    appointment.id,
                    'NO_SHOW',
                );

                // Step 2: Get contact and add "missed-appt" tag
                await this.contactService.addTag(appointment.contactId, 'missed-appt');

                // Step 3: Get contact phone number
                const contact = await this.contactService.getPatientTimeline(
                    appointment.contactId,
                );

                if (contact) {
                    // Send WhatsApp template (you'd need to create this template in WhatsApp Manager)
                    // For now, sending a regular text message
                    const message = `Hi ${contact.name || 'there'}! We missed you at your appointment scheduled for today. Would you like to reschedule? We're here to help! 😊`;

                    await this.whatsappService.sendTextMessage(
                        contact.phoneNumber,
                        message,
                    );

                    // Log outbound interaction
                    await this.interactionService.logInteraction({
                        contactId: contact.id,
                        channel: 'WHATSAPP',
                        direction: 'OUTBOUND',
                        contentPayload: {
                            text: message,
                            metadata: {
                                workflowType: 'NO_SHOW_RECALL',
                                appointmentId: appointment.id,
                            },
                        },
                    });

                    console.log(
                        `✅ No-Show workflow completed for appointment ${appointment.id}`,
                    );
                }
            } catch (error) {
                console.error(
                    `❌ Failed to process no-show for appointment ${appointment.id}:`,
                    error,
                );
            }
        }

        console.log(`✅ No-Show Detection completed. Processed ${noShows.length} appointments.`);
    }

    /**
     * MANUAL TRIGGER (for testing)
     */
    async triggerNoShowDetection() {
        return this.detectAndHandleNoShows();
    }
}
