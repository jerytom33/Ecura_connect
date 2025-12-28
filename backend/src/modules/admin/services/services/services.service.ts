import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { services, serviceCategories } from '@/db/schema-multivendor';

@Injectable()
export class ServicesService {
    // ========================================
    // SERVICE CATEGORIES
    // ========================================

    async getAllCategories(clinicId?: number) {
        if (clinicId) {
            return db.select().from(serviceCategories).where(eq(serviceCategories.clinicId, clinicId));
        }
        return db.select().from(serviceCategories);
    }

    async getCategoryById(id: number) {
        const result = await db
            .select()
            .from(serviceCategories)
            .where(eq(serviceCategories.id, id))
            .limit(1);
        return result[0] || null;
    }

    async createCategory(data: {
        name: string;
        description?: string;
        clinicId?: number;
        icon?: string;
        displayOrder?: number;
    }) {
        const newCategory = await db
            .insert(serviceCategories)
            .values(data)
            .returning();
        return newCategory[0];
    }

    async updateCategory(id: number, data: Partial<{
        name: string;
        description: string;
        icon: string;
        displayOrder: number;
    }>) {
        const updated = await db
            .update(serviceCategories)
            .set(data)
            .where(eq(serviceCategories.id, id))
            .returning();
        return updated[0];
    }

    async deleteCategory(id: number) {
        await db.delete(serviceCategories).where(eq(serviceCategories.id, id));
        return { message: 'Category deleted successfully' };
    }

    // ========================================
    // SERVICES
    // ========================================

    async getAllServices(clinicId?: number, categoryId?: number) {
        const result = await db.query.services.findMany({
            with: {
                category: true,
                clinic: true,
            },
            where: (services, { eq, and }) => {
                const conditions = [];
                if (clinicId) conditions.push(eq(services.clinicId, clinicId));
                if (categoryId) conditions.push(eq(services.categoryId, categoryId));
                return conditions.length > 0 ? and(...conditions) : undefined;
            },
        });
        return result;
    }

    async getServiceById(id: number) {
        const result = await db.query.services.findFirst({
            where: eq(services.id, id),
            with: {
                category: true,
                clinic: true,
            },
        });
        return result;
    }

    async createService(data: {
        name: string;
        description?: string;
        categoryId?: number;
        clinicId: number;
        price?: number;
        durationMinutes?: number;
    }) {
        const newService = await db
            .insert(services)
            .values({
                ...data,
                price: data.price?.toString(),
                isActive: true,
            })
            .returning();
        return newService[0];
    }

    async updateService(id: number, data: Partial<{
        name: string;
        description: string;
        categoryId: number;
        price: number;
        durationMinutes: number;
        isActive: boolean;
    }>) {
        const updated = await db
            .update(services)
            .set({
                ...data,
                price: data.price ? data.price.toString() : undefined,
                updatedAt: new Date(),
            })
            .where(eq(services.id, id))
            .returning();
        return updated[0];
    }

    async deleteService(id: number) {
        await db.delete(services).where(eq(services.id, id));
        return { message: 'Service deleted successfully' };
    }
}
