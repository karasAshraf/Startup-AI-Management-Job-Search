import mongoose from 'mongoose';
const URI = 'mongodb://localhost:27017/StartUP_App';

async function run() {
    try {
        await mongoose.connect(URI);
        const db = mongoose.connection.db;
        
        const apps = await db.collection('jobapplications').find({}).toArray();
        const userIds = apps.map(a => a.user);
        const users = await db.collection('users').find({ _id: { $in: userIds } }).toArray();
        const existingUserIds = users.map(u => u._id.toString());
        
        const invalidAppIds = apps
            .filter(a => !existingUserIds.includes(a.user.toString()))
            .map(a => a._id);
            
        if (invalidAppIds.length > 0) {
            const result = await db.collection('jobapplications').deleteMany({ _id: { $in: invalidAppIds } });
            console.log(`Successfully deleted ${result.deletedCount} orphaned applications.`);
        } else {
            console.log('No orphaned applications found.');
        }

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

run();
