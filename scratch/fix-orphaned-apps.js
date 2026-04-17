import mongoose from 'mongoose';
const URI = 'mongodb://localhost:27017/StartUP_App';
// Target ID updated to the 'backend' job found in the latest DB list
const targetJobId = '69dcff5bd1e992f7afd84c02'; 

async function run() {
    try {
        await mongoose.connect(URI);
        const db = mongoose.connection.db;
        const result = await db.collection('jobapplications').updateMany({}, { $set: { job: new mongoose.Types.ObjectId(targetJobId) } });
        console.log(`Successfully updated job ID for ${result.modifiedCount} applications`);
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

run();
