import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Starting database seed...\n');

    const adminPassword = await bcrypt.hash('admin123', 12);
    await prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        email: 'admin@example.com',
        password: admin123,
        name: 'Admin User',
        role: 'admin',
        status: 'active'
      }
    });
    console.log('Admin user created (admin@example.com / admin123)');

    console.log('\nDatabase seeding completed successfully!');
    console.log('\nTest Credentials:');
    console.log('Admin:   admin@example.com / admin123');
    console.log('Analyst: analyst@example.com / analyst123');
    console.log('Viewer:  viewer@example.com / viewer123');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });