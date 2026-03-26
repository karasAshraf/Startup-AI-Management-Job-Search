import fetch from 'node-fetch';

const API_URL = 'http://localhost:5000';

async function testVerification() {
    console.log('Testing OTP verification with invalid data...');
    try {
        const res = await fetch(`${API_URL}/auth/confirmEmail`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'nonexistent@example.com', otp: '123456' })
        });
        const data = await res.json();
        console.log('Response status:', res.status);
        console.log('Response body:', JSON.stringify(data, null, 2));

        if (res.status === 400 && (data.message === 'User not exist' || data.err_message === 'User not exist')) {
            console.log('✅ Success: Correct error message returned.');
        } else {
            console.log('❌ Failure: Unexpected response format or status.');
        }
    } catch (err) {
        console.error('❌ Error during test:', err.message);
    }
}

testVerification();
