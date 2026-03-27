import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve('./config/.env.development') });

import mongoose from 'mongoose';

const TokenSchema = new mongoose.Schema(
    { jti: String, userId: mongoose.Schema.Types.ObjectId, type: String, expiresAt: Date },
    { timestamps: true }
);
const Token = mongoose.models.Token || mongoose.model('Token', TokenSchema);

try {
    await mongoose.connect(process.env.DB_URI);
    const count = await Token.countDocuments();
    console.log('=== TOKEN BLACKLIST CHECK ===');
    console.log('Total blacklisted JTIs in DB:', count);
    
    if (count > 0) {
        const sample = await Token.find().sort({ createdAt: -1 }).limit(3).lean();
        console.log('Last 3 entries:', JSON.stringify(sample, null, 2));
    }
    await mongoose.disconnect();
    console.log('Done.');
} catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
}
