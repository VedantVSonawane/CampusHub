const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
    console.log('--- Starting Database Seed ---');

    // 1. Create Admin User
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@pcu.edu' },
        update: { password: adminPassword },
        create: {
            email: 'admin@pcu.edu',
            password: adminPassword,
            role: 'ADMIN',
            profile: { create: { fullName: 'PCU Admin' } }
        }
    });
    console.log('✅ Admin user created: admin@pcu.edu / admin123');

    // 2. Create Student User
    const studentPassword = await bcrypt.hash('student123', 10);
    const student = await prisma.user.upsert({
        where: { email: 'student@pcu.edu' },
        update: { password: studentPassword },
        create: {
            email: 'student@pcu.edu',
            password: studentPassword,
            role: 'STUDENT',
            profile: { create: { fullName: 'Trial Student' } }
        }
    });
    console.log('✅ Student user created: student@pcu.edu / student123');

    // 3. Create Clubs
    const clubs = [
        {
            name: 'PCU Coding Club',
            description: 'Building the future, one line of code at a time. Join us for hackathons and tech talks.',
            achievements: '• Winners of Smart India Hackathon 2024\n• Conducted over 50+ workshops on Web Dev and AI\n• Built the official CampusHub application'
        },
        {
            name: 'PCU Photography Society',
            description: 'Capture the essence of campus life. Monthly walks and exhibition opportunities.',
            achievements: '• Best University Media Coverage 2023\n• Annual "Campus through Lens" exhibition success\n• Partnered with PCU Social Media Team'
        },
        {
            name: 'PCU Entrepreneurship Cell',
            description: 'Incubating startup ideas and connecting students with industry leaders and mentors.',
            achievements: '• Funded 5 student startups in 2024\n• Organized Shark Tank PCU Edition\n• Network of 100+ industry mentors'
        }
    ];

    for (const clubData of clubs) {
        await prisma.club.upsert({
            where: { name: clubData.name },
            update: clubData,
            create: {
                ...clubData,
                presidentId: admin.id
            }
        });
    }
    console.log('✅ Clubs seeded into the database');

    console.log('--- Seed Complete ---');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
