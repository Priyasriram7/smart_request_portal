require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Request = require('./models/Request');

const MONGO_URI = process.env.MONGODB_URI;

async function fixSeed() {
  console.log('Connecting...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected!');

  const staff = await User.find({ role: 'staff' }).select('_id name email');
  console.log('Staff:', staff.map(s => `${s.name} (${s._id})`).join(', '));

  const cats = await Category.find({});
  if (!cats.length) { console.error('No categories!'); process.exit(1); }
  console.log('Category:', cats[0].name);

  let students = await User.find({ role: 'student' }).limit(5);
  console.log('Students found:', students.length);

  if (!students.length || !staff.length) {
    console.error('Need students and staff in DB first!');
    process.exit(1);
  }

  // Remove old requests that have no real approver in chain
  const all = await Request.find({});
  let deleted = 0;
  for (const req of all) {
    const hasApprover = req.approvalChain.some(s => s.approverId);
    if (!hasApprover) { await Request.deleteOne({ _id: req._id }); deleted++; }
  }
  console.log(`Deleted ${deleted} bad requests`);

  const approver1 = staff[0]._id;
  const approver2 = staff[1]?._id || staff[0]._id;
  const cat = cats[0];
  const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

  const seeds = [
    { student: students[0 % students.length], approver: approver1, status: 'approved', chainStatus: 'approved', days: 20 },
    { student: students[1 % students.length], approver: approver1, status: 'approved', chainStatus: 'approved', days: 18 },
    { student: students[2 % students.length], approver: approver1, status: 'approved', chainStatus: 'approved', days: 15 },
    { student: students[3 % students.length], approver: approver1, status: 'rejected', chainStatus: 'rejected', days: 12 },
    { student: students[4 % students.length], approver: approver1, status: 'rejected', chainStatus: 'rejected', days: 10 },
    { student: students[0 % students.length], approver: approver1, status: 'submitted', chainStatus: 'pending', days: 3 },
    { student: students[1 % students.length], approver: approver1, status: 'submitted', chainStatus: 'pending', days: 2 },
    { student: students[2 % students.length], approver: approver2, status: 'approved', chainStatus: 'approved', days: 14 },
    { student: students[3 % students.length], approver: approver2, status: 'rejected', chainStatus: 'rejected', days: 8 },
    { student: students[4 % students.length], approver: approver2, status: 'submitted', chainStatus: 'pending', days: 1 },
  ];

  let created = 0;
  for (const s of seeds) {
    const id = new mongoose.Types.ObjectId();
    const trackingId = `REQ-${id.toString().slice(-6).toUpperCase()}`;
    await Request.collection.insertOne({
      _id: id,
      studentId: s.student._id,
      categoryId: cat._id,
      trackingId,
      formData: { reason: 'Demo seed', details: 'Analytics test data' },
      status: s.status,
      currentLevel: 1,
      approvalChain: [{
        level: 1,
        approverId: s.approver,
        status: s.chainStatus,
        remarks: s.chainStatus === 'approved' ? 'Approved' : s.chainStatus === 'rejected' ? 'Rejected' : '',
        timestamp: s.chainStatus !== 'pending' ? daysAgo(s.days - 1) : null,
      }],
      createdAt: daysAgo(s.days),
      updatedAt: daysAgo(s.days - 1),
    });
    created++;
  }

  console.log(`\nCreated ${created} requests.`);
  console.log(`Staff 1 (${staff[0].name}): 7 requests`);
  if (staff[1]) console.log(`Staff 2 (${staff[1].name}): 3 requests`);
  console.log('\nDone! Analytics will now show real data.');

  await mongoose.connection.close();
  process.exit(0);
}

fixSeed().catch(err => { console.error(err); process.exit(1); });
