import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from '../services/auth.service';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() body: { email: string; password: string }) {
        return this.authService.login(body.email, body.password);
    }

    @Post('register')
    async register(
        @Body()
        body: {
            email: string;
            password: string;
            name: string;
            phone?: string;
            role: 'SUPER_ADMIN' | 'CLINIC_ADMIN' | 'DOCTOR' | 'STAFF' | 'PATIENT';
            clinicId?: number;
        },
    ) {
        const user = await this.authService.createUser(body);
        return { message: 'User created successfully', userId: user.id };
    }

    @Post('change-password')
    async changePassword(
        @Body()
        body: {
            userId: number;
            oldPassword: string;
            newPassword: string;
        },
    ) {
        return this.authService.changePassword(
            body.userId,
            body.oldPassword,
            body.newPassword,
        );
    }
}
