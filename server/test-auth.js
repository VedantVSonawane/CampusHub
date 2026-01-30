const BASE_URL = 'http://localhost:3000/api/auth';
const PROTECTED_URL = 'http://localhost:3000/api/protected';

async function testAuth() {
    const email = `test_user_${Date.now()}@example.com`; // Unique email each time
    const password = 'password123';

    console.log('--- 1. Testing Registration ---');
    try {
        const regRes = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role: 'STUDENT' }),
        });
        const regData = await regRes.json();
        console.log('Status:', regRes.status);
        console.log('Response:', regData);
    } catch (err) {
        console.error('Registration failed:', err);
        return;
    }

    console.log('\n--- 2. Testing Login ---');
    let token = null;
    try {
        const loginRes = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        const loginData = await loginRes.json();
        console.log('Status:', loginRes.status);
        console.log('Response:', loginData);

        if (loginRes.ok && loginData.token) {
            token = loginData.token;
        } else {
            console.error('Login failed, cannot proceed to protected route test.');
            return;
        }
    } catch (err) {
        console.error('Login request failed:', err);
        return;
    }

    console.log('\n--- 3. Testing Protected Route ---');
    try {
        const protectedRes = await fetch(PROTECTED_URL, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
        });
        const protectedData = await protectedRes.json();
        console.log('Status:', protectedRes.status);
        console.log('Response:', protectedData);
    } catch (err) {
        console.error('Protected route request failed:', err);
    }
}

testAuth();
