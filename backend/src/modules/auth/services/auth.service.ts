import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';
import { db } from '@/db';
import { users } from '@/db/schema-multivendor';

@Injectable()
export class AuthService {
    constructor(private jwtService: JwtService) { }

    /**
     * User login - returns JWT token
     */
    async login(email: string, password: string) {
        // Find user by email
        const userList = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        if (userList.length === 0) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const user = userList[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Check if user is active
        if (user.status !== 'ACTIVE') {
            throw new UnauthorizedException('Account is not active');
        }

        // Generate JWT
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            clinicId: user.clinicId,
        };

        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                clinicId: user.clinicId,
                avatarUrl: user.avatarUrl,
            },
        };
    }

    /**
     * Register new user (Super Admin creates users, not public registration)
     */
    async createUser(data: {
        email: string;
        password: string;
        name: string;
        phone?: string;
        role: 'SUPER_ADMIN' | 'CLINIC_ADMIN' | 'DOCTOR' | 'STAFF' | 'PATIENT';
        clinicId?: number;
    }) {
        // Hash password
        const passwordHash = await bcrypt.hash(data.password, 10);

        // Create user
        const newUser = await db
            .insert(users)
            .values({
                email: data.email,
                passwordHash,
                name: data.name,
                phone: data.phone,
                role: data.role,
                clinicId: data.clinicId,
                status: 'ACTIVE',
            })
            .returning();

        return newUser[0];
    }

    /**
     * Verify JWT token (used by JWT strategy)
     */
    async validateUser(payload: any) {
        const userList = await db
            .select()
            .from(users)
            .where(eq(users.id, payload.sub))
            .limit(1);

        if (userList.length === 0) {
            return null;
        }

        return userList[0];
    }

    /**
     * Change password
     */
    async changePassword(userId: number, oldPassword: string, newPassword: string) {
        const userList = await db
            .select()
            .from(users)
            .where(eq(users.id, userId))
            .limit(1);

        if (userList.length === 0) {
            throw new UnauthorizedException('User not found');
        }

        const user = userList[0];

        // Verify old password
        const isPasswordValid = await bcrypt.compare(oldPassword, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Current password is incorrect');
        }

        // Hash new password
        const passwordHash = await bcrypt.hash(newPassword, 10);

        // Update password
        await db
            .update(users)
            .set({ passwordHash, updatedAt: new Date() })
            .where(eq(users.id, userId));

        return { message: 'Password changed successfully' };
    }
}
