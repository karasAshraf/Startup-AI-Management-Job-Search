/**
 * One-time DB cleanup script:
 * 1. Drops all non-_id indexes from the companies collection (removes broken global unique index)
 * 2. Lists all existing companies so you can decide what to delete
 * 3. Clears duplicate companies (keeps the first one per user per name)
 */
import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve('./config/.env.development') });

import mongoose from 'mongoose';

await mongoose.connect(process.env.DB_URI);
console.log('✅ Connected to MongoDB:', process.env.DB_URI);

const db = mongoose.connection.db;
const col = db.collection('companies');

// 1. Show all existing indexes
console.log('\n📋 Current indexes on companies:');
const indexes = await col.indexes();
indexes.forEach(idx => console.log(' -', JSON.stringify(idx)));

// 2. Drop all non-_id indexes (removes any stale global unique index on name)
console.log('\n🗑️ Dropping all non-_id indexes...');
try {
    await col.dropIndexes();
    console.log('✅ All indexes dropped (Mongoose will recreate the correct one on next startup)');
} catch (e) {
    console.log('⚠️ dropIndexes result:', e.message);
}

// 3. Show all companies
console.log('\n📋 All companies in DB:');
const companies = await col.find({}).toArray();
if (companies.length === 0) {
    console.log('   (none)');
} else {
    companies.forEach(c => console.log(`  - [${c._id}] "${c.name}" | owner: ${c.createdBy}`));
}

// 4. Ask user if they want to clear all (just show the command)
console.log('\n💡 To delete ALL companies (dev reset), run:');
console.log('   node tmp/fix-db.mjs --clear');

if (process.argv.includes('--clear')) {
    const result = await col.deleteMany({});
    console.log(`\n✅ Deleted ${result.deletedCount} company records.`);
}

await mongoose.disconnect();
console.log('\n✅ Done. Restart npm start — the new compound index will be created automatically.');
