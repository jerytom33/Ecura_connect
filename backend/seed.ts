// Seed script to create initial super admin user
import { db } from './src/db';
import { users, clinics } from './src/db/schema-multivendor';
import * as bcrypt from 'bcrypt';

async function seed() {
    console.log('🌱 Seeding database...');

    // Create default clinic
    const [defaultClinic] = await db
        .insert(clinics)
        .values({
            name: 'Main Clinic',
            slug: 'main-clinic',
            email: 'admin@mainclinic.com',
            phone: '+1234567890',
            address: '123 Main Street',
            city: 'Los Angeles',
            state: 'California',
            country: 'USA',
            status: 'ACTIVE',
            subscriptionPlan: 'ENTERPRISE',
        })
        .returning();

    console.log('✅ Default clinic created:', defaultClinic.name);

    // Create super admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const [superAdmin] = await db
        .insert(users)
        .values({
            email: 'admin@example.com',
            passwordHash: hashedPassword,
            name: 'Super Admin',
            phone: '+1234567890',
            role: 'SUPER_ADMIN',
            clinicId: null, // Super admin not tied to any clinic
            status: 'ACTIVE',
            emailVerifiedAt: new Date(),
        })
        .returning();

    console.log('✅ Super admin created:', superAdmin.email);
    console.log('   Password: admin123');

    // Create clinic admin
    const [clinicAdmin] = await db
        .insert(users)
        .values({
            email: 'clinic-admin@mainclinic.com',
            passwordHash: await bcrypt.hash('clinic123', 10),
            name: 'Clinic Administrator',
            phone: '+1234567891',
            role: 'CLINIC_ADMIN',
            clinicId: defaultClinic.id,
            status: 'ACTIVE',
            emailVerifiedAt: new Date(),
        })
        .returning();

    console.log('✅ Clinic admin created:', clinicAdmin.email);
    console.log('   Password: clinic123');

    console.log('\n🎉 Seeding complete!');
    console.log('\n📝 Login Credentials:');
    console.log('   Super Admin: admin@example.com / admin123');
    console.log('   Clinic Admin: clinic-admin@mainclinic.com / clinic123');

    process.exit(0);
}

seed().catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
});
