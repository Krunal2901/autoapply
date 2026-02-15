import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  await prisma.plan.deleteMany();
  await prisma.user.deleteMany();

  await prisma.plan.createMany({
    data: [
      {
        name: 'Free',
        applicationsAllowed: 5,
        price: 0,
        durationDays: 365,
        description: 'Free plan with limited applications',
        isActive: true,
      },
      {
        name: 'Basic',
        applicationsAllowed: 50,
        price: 9.99,
        durationDays: 30,
        description: 'Basic plan for job seekers',
        isActive: true,
      },
      {
        name: 'Pro',
        applicationsAllowed: 200,
        price: 29.99,
        durationDays: 30,
        description: 'Pro plan for serious job hunters',
        isActive: true,
      },
      {
        name: 'Premium',
        applicationsAllowed: 1000,
        price: 99.99,
        durationDays: 90,
        description: 'Premium plan with unlimited potential',
        isActive: true,
      },
    ],
  });

  const passwordHash = await bcrypt.hash('Test1234', 10);

  await prisma.user.create({
    data: {
      email: 'test@test.com',
      passwordHash,
      name: 'Test User',
      role: 'USER',
      emailVerified: true,
      isActive: true,
    },
  });

  console.log('Test user created: test@test.com / Test1234');
  console.log('Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
