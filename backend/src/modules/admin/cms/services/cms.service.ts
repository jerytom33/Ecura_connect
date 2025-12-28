import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { cmsSliders, cmsFaqs, cmsTestimonials, cmsPages } from '@/db/schema-multivendor';

@Injectable()
export class CMSService {
    // ========================================
    // SLIDERS
    // ========================================

    async getAllSliders(clinicId?: number) {
        if (clinicId) {
            return db.select().from(cmsSliders).where(eq(cmsSliders.clinicId, clinicId));
        }
        return db.select().from(cmsSliders);
    }

    async createSlider(data: {
        clinicId?: number;
        title: string;
        subtitle?: string;
        imageUrl: string;
        link?: string;
        displayOrder?: number;
    }) {
        const newSlider = await db.insert(cmsSliders).values(data).returning();
        return newSlider[0];
    }

    async updateSlider(id: number, data: any) {
        const updated = await db
            .update(cmsSliders)
            .set(data)
            .where(eq(cmsSliders.id, id))
            .returning();
        return updated[0];
    }

    async deleteSlider(id: number) {
        await db.delete(cmsSliders).where(eq(cmsSliders.id, id));
        return { message: 'Slider deleted' };
    }

    // ========================================
    // FAQs
    // ========================================

    async getAllFaqs(clinicId?: number) {
        if (clinicId) {
            return db.select().from(cmsFaqs).where(eq(cmsFaqs.clinicId, clinicId));
        }
        return db.select().from(cmsFaqs);
    }

    async createFaq(data: {
        clinicId?: number;
        question: string;
        answer: string;
        category?: string;
        displayOrder?: number;
    }) {
        const newFaq = await db.insert(cmsFaqs).values(data).returning();
        return newFaq[0];
    }

    async updateFaq(id: number, data: any) {
        const updated = await db
            .update(cmsFaqs)
            .set(data)
            .where(eq(cmsFaqs.id, id))
            .returning();
        return updated[0];
    }

    async deleteFaq(id: number) {
        await db.delete(cmsFaqs).where(eq(cmsFaqs.id, id));
        return { message: 'FAQ deleted' };
    }

    // ========================================
    // TESTIMONIALS
    // ========================================

    async getAllTestimonials(clinicId?: number) {
        if (clinicId) {
            return db.select().from(cmsTestimonials).where(eq(cmsTestimonials.clinicId, clinicId));
        }
        return db.select().from(cmsTestimonials);
    }

    async createTestimonial(data: {
        clinicId?: number;
        patientName: string;
        content: string;
        rating?: number;
        avatarUrl?: string;
        isFeatured?: boolean;
    }) {
        const newTestimonial = await db.insert(cmsTestimonials).values(data).returning();
        return newTestimonial[0];
    }

    async updateTestimonial(id: number, data: any) {
        const updated = await db
            .update(cmsTestimonials)
            .set(data)
            .where(eq(cmsTestimonials.id, id))
            .returning();
        return updated[0];
    }

    async deleteTestimonial(id: number) {
        await db.delete(cmsTestimonials).where(eq(cmsTestimonials.id, id));
        return { message: 'Testimonial deleted' };
    }

    // ========================================
    // PAGES
    // ========================================

    async getAllPages(clinicId?: number) {
        if (clinicId) {
            return db.select().from(cmsPages).where(eq(cmsPages.clinicId, clinicId));
        }
        return db.select().from(cmsPages);
    }

    async getPageBySlug(slug: string, clinicId?: number) {
        const query = db.select().from(cmsPages).where(eq(cmsPages.slug, slug));

        if (clinicId) {
            return query.where(eq(cmsPages.clinicId, clinicId)).limit(1);
        }

        const result = await query.limit(1);
        return result[0] || null;
    }

    async createPage(data: {
        clinicId?: number;
        slug: string;
        title: string;
        content: string;
        metaTitle?: string;
        metaDescription?: string;
        isPublished?: boolean;
    }) {
        const newPage = await db.insert(cmsPages).values(data).returning();
        return newPage[0];
    }

    async updatePage(id: number, data: any) {
        const updated = await db
            .update(cmsPages)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(cmsPages.id, id))
            .returning();
        return updated[0];
    }

    async deletePage(id: number) {
        await db.delete(cmsPages).where(eq(cmsPages.id, id));
        return { message: 'Page deleted' };
    }
}
