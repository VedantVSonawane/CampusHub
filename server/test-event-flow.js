const BASE_URL = 'http://localhost:3000/api';

async function testSoldOutScenario() {
    console.log('--- STARTING SOLD OUT SCENARIO TEST ---');

    try {
        // 1. Register ADMIN
        const adminEmail = `admin_${Date.now()}@club.com`;
        console.log(`\n1. Registering Admin: ${adminEmail}`);
        const adminRegRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: adminEmail, password: 'adminpass', role: 'ADMIN' }),
        });
        console.log(`Status: ${adminRegRes.status}`);

        // 2. Login as ADMIN
        console.log('\n2. Logging in as Admin...');
        const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: adminEmail, password: 'adminpass' }),
        });
        const adminLoginData = await adminLoginRes.json();
        const adminToken = adminLoginData.token;
        console.log(`Admin Token received.`);

        // 3. Create Small Event (Capacity: 1)
        console.log('\n3. Creating "Tiny Meetup" (Capacity: 1)...');
        const eventRes = await fetch(`${BASE_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                title: "Tiny Meetup",
                description: "Only 1 person allowed!",
                date: "2024-12-25T10:00:00Z",
                capacity: 1
            }),
        });
        const eventData = await eventRes.json();
        const eventId = eventData.id;
        console.log(`Event Created. ID: ${eventId}, Capacity: ${eventData.capacity}`);

        // 4. Register & Login Student A
        const studentAEmail = `studentA_${Date.now()}@test.com`;
        console.log(`\n4. Setup Student A: ${studentAEmail}`);
        await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: studentAEmail, password: 'pass', role: 'STUDENT' }),
        });
        const loginARes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: studentAEmail, password: 'pass' }),
        });
        const tokenA = (await loginARes.json()).token;

        // 5. RSVP Student A (Should Succeed)
        console.log('\n5. Student A attempts RSVP (Should Succeed)...');
        const rsvpARes = await fetch(`${BASE_URL}/events/${eventId}/rsvp`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${tokenA}` },
        });
        console.log(`Status: ${rsvpARes.status}`);
        console.log(`Response: ${JSON.stringify(await rsvpARes.json())}`);

        // 6. Register & Login Student B
        const studentBEmail = `studentB_${Date.now()}@test.com`;
        console.log(`\n6. Setup Student B: ${studentBEmail}`);
        await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: studentBEmail, password: 'pass', role: 'STUDENT' }),
        });
        const loginBRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: studentBEmail, password: 'pass' }),
        });
        const tokenB = (await loginBRes.json()).token;

        // 7. RSVP Student B (Should Fail - Event Full)
        console.log('\n7. Student B attempts RSVP (Should Fail - Event Full)...');
        const rsvpBRes = await fetch(`${BASE_URL}/events/${eventId}/rsvp`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${tokenB}` },
        });
        console.log(`Status: ${rsvpBRes.status}`); // Expected: 201 (Waitlist)
        const rsvpBData = await rsvpBRes.json();
        console.log(`Response: ${JSON.stringify(rsvpBData)}`);

        if (rsvpBRes.status === 201 && rsvpBData.status === 'WAITLIST') {
            console.log('\n✅ TEST PASSED: Logic correctly placed user on WAITLIST.');
        } else {
            console.log('\n❌ TEST FAILED: Expected WAITLIST status.');
        }

    } catch (error) {
        console.error('Test script error:', error);
    }
}

testSoldOutScenario();
