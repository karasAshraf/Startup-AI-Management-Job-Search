import mongoose from 'mongoose';
const URI = 'mongodb://localhost:27017/StartUP_App';

async function run() {
    try {
        await mongoose.connect(URI);
        const db = mongoose.connection.db;
        
        const apps = await db.collection('jobapplications').find({}).toArray();
        console.log(`Total Applications: ${apps.length}`);
        
        const userIds = apps.map(a => a.user);
        const users = await db.collection('users').find({ _id: { $in: userIds } }).toArray();
        const existingUserIds = users.map(u => u._id.toString());
        
        const validApps = apps.filter(a => existingUserIds.includes(a.user.toString()));
        const invalidApps = apps.filter(a => !existingUserIds.includes(a.user.toString()));
        
        console.log(`Applications with valid users: ${validApps.length}`);
        console.log(`Applications with missing users (orphaned): ${invalidApps.length}`);
        
        // Print sample of valid users
        console.log('Valid Users Sample:', users.slice(0, 3).map(u => ({ id: u._id.toString(), username: u.username })));

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

run();
