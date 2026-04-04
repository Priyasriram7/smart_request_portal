/**
 * Seed Script — Smart Request Portal
 * 
 * Usage: node scripts/seed.js
 * 
 * This script:
 * 1. Creates 5 demo students (skips if they already exist)
 * 2. Finds existing categories and staff approvers
 * 3. Seeds 12+ requests with mixed statuses (approved, rejected, in_progress, submitted)
 * 4. Sets realistic past timestamps so analytics date filters work
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const User = require('../models/User');
const Category = require('../models/Category');
const Request = require('../models/Request');

const MONGO_URI = process.env.MONGODB_URI;

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected!\n');

  // ─── 1. Fetch existing categories ───────────────────────────────────────────
  const categories = await Category.find({});
  if (categories.length === 0) {
    console.error('No categories found in the database. Please create categories via superadmin first.');
    process.exit(1);
  }
  console.log(`Found ${categories.length} categories:`, categories.map(c => c.name));

  // ─── 2. Fetch existing staff approvers ──────────────────────────────────────
  const staffApprovers = await User.find({ role: 'staff' });
  if (staffApprovers.length === 0) {
    console.error('No staff members found. Please create staff accounts first.');
    process.exit(1);
  }
  console.log(`Found ${staffApprovers.length} staff members.`);

  // ─── 3. Create Demo Students ─────────────────────────────────────────────────
  const demoStudents = [
    { name: 'Ananya Krishnan', email: 'ananya.krishnan@student.ac.in' },
    { name: 'Rohan Mehta', email: 'rohan.mehta@student.ac.in' },
    { name: 'Divya Nair', email: 'divya.nair@student.ac.in' },
    { name: 'Surya Prakash', email: 'surya.prakash@student.ac.in' },
    { name: 'Meera Iyer', email: 'meera.iyer@student.ac.in' },
  ];

  const createdStudents = [];
  for (const s of demoStudents) {
    let student = await User.findOne({ email: s.email });
    if (!student) {
      const hashedPassword = await bcrypt.hash('123456', 10);
      student = await User.create({
        name: s.name,
        email: s.email,
        password: hashedPassword,
        role: 'student',
      });
      console.log(`Created student: ${s.name}`);
    } else {
      console.log(`Student already exists: ${s.name}`);
    }
    createdStudents.push(student);
  }

  // ─── 4. Helper: build an approvalChain from a category ─────────────────────
  function buildApprovalChain(category) {
    return category.approvalChain.map(step => ({
      level: step.level,
      approverId: step.approverId || (staffApprovers[0]?._id),
      status: 'pending',
      remarks: '',
      timestamp: null,
    })).filter(step => step.approverId); // only include steps with a real approver
  }

  // ─── 5. Seed Requests ────────────────────────────────────────────────────────
  // Helper to get a past date
  const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

  const requestSeeds = [
    // FULLY APPROVED
    { studentIdx: 0, catIdx: 0 % categories.length, status: 'approved', createdDaysAgo: 25, chainStatus: 'approved' },
    { studentIdx: 1, catIdx: 1 % categories.length, status: 'approved', createdDaysAgo: 20, chainStatus: 'approved' },
    { studentIdx: 2, catIdx: 0 % categories.length, status: 'approved', createdDaysAgo: 18, chainStatus: 'approved' },
    { studentIdx: 3, catIdx: 2 % categories.length, status: 'approved', createdDaysAgo: 15, chainStatus: 'approved' },
    // REJECTED
    { studentIdx: 4, catIdx: 0 % categories.length, status: 'rejected', createdDaysAgo: 22, chainStatus: 'rejected' },
    { studentIdx: 0, catIdx: 1 % categories.length, status: 'rejected', createdDaysAgo: 10, chainStatus: 'rejected' },
    { studentIdx: 1, catIdx: 2 % categories.length, status: 'rejected', createdDaysAgo: 8, chainStatus: 'rejected' },
    // IN PROGRESS
    { studentIdx: 2, catIdx: 1 % categories.length, status: 'in_progress', createdDaysAgo: 5, chainStatus: 'in_progress' },
    { studentIdx: 3, catIdx: 0 % categories.length, status: 'in_progress', createdDaysAgo: 4, chainStatus: 'in_progress' },
    // SUBMITTED (pending)
    { studentIdx: 4, catIdx: 2 % categories.length, status: 'submitted', createdDaysAgo: 2, chainStatus: 'pending' },
    { studentIdx: 0, catIdx: 0 % categories.length, status: 'submitted', createdDaysAgo: 1, chainStatus: 'pending' },
    { studentIdx: 1, catIdx: 1 % categories.length, status: 'submitted', createdDaysAgo: 1, chainStatus: 'pending' },
  ];

  let seededCount = 0;
  for (const seed of requestSeeds) {
    const student = createdStudents[seed.studentIdx];
    const category = categories[seed.catIdx];

    // Build chain
    let chain = buildApprovalChain(category);
    
    // If category has no chain, create a dummy one using first staff
    if (chain.length === 0) {
      chain = [{
        level: 1,
        approverId: staffApprovers[0]._id,
        status: 'pending',
        remarks: '',
        timestamp: null,
      }];
    }

    // Update chain statuses
    const chainWithStatuses = chain.map((step, idx) => {
      if (seed.status === 'approved') {
        return { ...step, status: 'approved', remarks: 'Approved and looks good.', timestamp: daysAgo(seed.createdDaysAgo - 1) };
      } else if (seed.status === 'rejected') {
        if (idx === 0) return { ...step, status: 'rejected', remarks: 'Does not meet requirements.', timestamp: daysAgo(seed.createdDaysAgo - 1) };
        return { ...step, status: 'pending' };
      } else if (seed.status === 'in_progress') {
        if (idx === 0) return { ...step, status: 'approved', remarks: 'Forwarded to next level.', timestamp: daysAgo(seed.createdDaysAgo - 1) };
        return { ...step, status: 'pending' };
      }
      return { ...step, status: 'pending' };
    });

    const trackingId = `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    const formData = {};
    category.fields.forEach(field => {
      if (field.type === 'text') formData[field.label] = 'Sample value for ' + field.label;
      else if (field.type === 'number') formData[field.label] = '42';
      else if (field.type === 'date') formData[field.label] = '2026-01-15';
      else if (field.type === 'dropdown') formData[field.label] = field.options?.[0] || 'Option A';
      else formData[field.label] = 'Demo data';
    });

    // Create the request with past createdAt
    const request = new Request({
      studentId: student._id,
      categoryId: category._id,
      trackingId,
      formData: Object.keys(formData).length > 0 ? formData : { reason: 'Demo seed request', details: 'This was seeded for analytics testing' },
      status: seed.status,
      currentLevel: seed.status === 'in_progress' ? 2 : 1,
      approvalChain: chainWithStatuses,
    });

    // Override timestamps
    request.createdAt = daysAgo(seed.createdDaysAgo);
    request.updatedAt = daysAgo(seed.createdDaysAgo - 1);

    await Request.collection.insertOne({
      _id: request._id,
      studentId: request.studentId,
      categoryId: request.categoryId,
      trackingId: request.trackingId,
      formData: request.formData,
      status: request.status,
      currentLevel: request.currentLevel,
      approvalChain: request.approvalChain,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
    });

    console.log(`Seeded request: ${category.name} | ${student.name} | ${seed.status}`);
    seededCount++;
    
    // Small delay to ensure unique trackingIds
    await new Promise(r => setTimeout(r, 10));
  }

  console.log(`\n✅ Seed complete! Created/verified ${createdStudents.length} students. Seeded ${seededCount} requests.`);
  console.log('\nBreakdown:');
  console.log('  - Approved: 4');
  console.log('  - Rejected: 3');
  console.log('  - In Progress: 2');
  console.log('  - Submitted/Pending: 3');
  console.log('\nYou can now check the analytics dashboards.');
  
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
