const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const BASE_URL = 'http://localhost:3000/api';

// Helper to register/login
async function getAuthToken(email, role = 'STUDENT') {
    // Register
    await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'pass', role }),
    });
    // Login
    const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'pass' }),
    });
    const data = await res.json();
    return { token: data.token, userId: data.user.id };
}

async function testWaitlistLogic() {
    console.log('--- STARTING WAITLIST & PROMOTION TEST ---');
    const timestamp = Date.now();

    try {
        // 1. Setup Admin & Tokens
        const admin = await getAuthToken(`admin_${timestamp}@test.com`, 'ADMIN');
        const userA = await getAuthToken(`userA_${timestamp}@test.com`);
        const userB = await getAuthToken(`userB_${timestamp}@test.com`);
        const userC = await getAuthToken(`userC_${timestamp}@test.com`);

        console.log('1. Users Created.');

        // 2. Create Event (Capacity 1)
        const eventRes = await fetch(`${BASE_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${admin.token}`
            },
            body: JSON.stringify({
                title: "Waitlist Demo",
                description: "Cap 1",
                date: "2024-12-31T10:00:00Z",
                capacity: 1
            }),
        });
        const event = await eventRes.json();
        const eventId = event.id;
        console.log(`2. Event Created (ID: ${eventId}, Capacity: 1)`);

        // 3. User A Joins
        const rsvpA = await fetch(`${BASE_URL}/events/${eventId}/rsvp`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${userA.token}` }
        });
        const dataA = await rsvpA.json();
        console.log(`3. User A RSVPs: ${dataA.status} (${dataA.message})`);

        // 4. User B Joins
        const rsvpB = await fetch(`${BASE_URL}/events/${eventId}/rsvp`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${userB.token}` }
        });
        const dataB = await rsvpB.json();
        console.log(`4. User B RSVPs: ${dataB.status} (${dataB.message})`);

        // 5. User C Joins
        const rsvpC = await fetch(`${BASE_URL}/events/${eventId}/rsvp`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${userC.token}` }
        });
        const dataC = await rsvpC.json();
        console.log(`5. User C RSVPs: ${dataC.status} (${dataC.message})`);

        // PAUSE for a second to ensure database timestamp ordering
        await new Promise(r => setTimeout(r, 1000));

        // 6. User A Cancels
        console.log('6. User A Cancels...');
        await fetch(`${BASE_URL}/events/${eventId}/rsvp`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${userA.token}` }
        });

        // 7. Verify Database Logic
        console.log('7. Verifying Final State via Database...');
        const rsvps = await prisma.rsvp.findMany({
            where: { eventId },
            include: { user: true },
            orderBy: { createdAt: 'asc' }
        });

        rsvps.forEach(r => {
            let userName = '';
            if (r.userId === userA.userId) userName = 'User A';
            else if (r.userId === userB.userId) userName = 'User B';
            else if (r.userId === userC.userId) userName = 'User C';

            console.log(`- ${userName} (${r.user.email}): ${r.status}`);
        });

        const userBStatus = rsvps.find(r => r.userId === userB.userId)?.status;
        const userCStatus = rsvps.find(r => r.userId === userC.userId)?.status;

        if (userBStatus === 'CONFIRMED' && userCStatus === 'WAITLIST') {
            console.log('\n✅ TEST PASSED: Auto-promotion worked correctly.');
        } else {
            console.log('\n❌ TEST FAILED: Incorrect final statuses.');
        }

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

testWaitlistLogic();
