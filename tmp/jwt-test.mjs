import { config } from 'dotenv';
import { resolve } from 'path';

// Load env the same way the server does
config({ path: resolve('./config/.env.development') });

import jwt from 'jsonwebtoken';
const { sign, verify } = jwt;

const secret = process.env.ACCESS_USER_TOKEN_SIGNTURE;
console.log('=== JWT DIAGNOSTIC TEST ===');
console.log('Secret value:', secret ? `"${secret}" (length: ${secret.length})` : '❌ UNDEFINED');

if (!secret) {
    console.log('❌ FATAL: Secret is undefined - this is why verification fails!');
    process.exit(1);
}

try {
    const token = sign({ _id: 'testUser123', role: 'user', plan: 'free' }, secret, { expiresIn: '24h', jwtid: 'test-uuid-123' });
    console.log('✅ Token signed OK');
    console.log('Token snippet:', token.substring(0, 40) + '...');

    const decoded = verify(token, secret);
    console.log('✅ Token verified OK. _id:', decoded._id, '| role:', decoded.role, '| exp:', new Date(decoded.exp * 1000).toISOString());
} catch(e) {
    console.log('❌ JWT operation FAILED:', e.name, '-', e.message);
}

// Also test what the middleware does
console.log('\n=== MIDDLEWARE SIMULATION ===');
const token2 = sign({ _id: 'mid-test', role: 'user' }, secret, { expiresIn: '24h' });
const prefix = 'Bearer';
let signature = '';
if (prefix === 'Bearer') {
    signature = process.env.ACCESS_USER_TOKEN_SIGNTURE;
}
console.log('Signature for Bearer:', signature ? `"${signature}"` : '❌ UNDEFINED');
try {
    const decoded2 = verify(token2, signature);
    console.log('✅ Middleware verification OK:', decoded2._id);
} catch(e) {
    console.log('❌ Middleware verify FAILED:', e.name, '-', e.message);
}
