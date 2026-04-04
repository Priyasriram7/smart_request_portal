const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');

    const db = mongoose.connection.db;

    // 1. Rename collection 'departments' to 'teams'
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    if (collectionNames.includes('departments')) {
      await db.collection('departments').rename('teams');
      console.log('Successfully renamed collection "departments" to "teams".');
    } else {
      console.log('Collection "departments" does not exist or was already renamed.');
    }

    // 2. Update users collection
    const usersUpdateResult = await db.collection('users').updateMany(
      {},
      { $rename: { 'departmentIds': 'teamIds' } }
    );
    console.log(`Updated users collection: renamed field on ${usersUpdateResult.modifiedCount} documents.`);

    // 3. Update categories collection
    // 3a. Rename field
    const categoriesFieldUpdate = await db.collection('categories').updateMany(
      {},
      { $rename: { 'departmentId': 'teamId' } }
    );
    // 3b. Update enum value for routingType
    const categoriesEnumUpdate = await db.collection('categories').updateMany(
      { routingType: 'department' },
      { $set: { routingType: 'team' } }
    );
    console.log(`Updated categories: renamed field on ${categoriesFieldUpdate.modifiedCount} docs, enum updated on ${categoriesEnumUpdate.modifiedCount} docs.`);

    console.log('Migration completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrate();
