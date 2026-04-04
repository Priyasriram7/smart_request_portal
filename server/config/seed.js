const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Team = require('../models/Team');
const connectDB = require('./db');

dotenv.config();

const seedSuperadmin = async () => {
  try {
    await connectDB();

    const superadmin = await User.findOne({ role: 'superadmin' });

    if (superadmin) {
      superadmin.name = 'Super Admin';
      superadmin.email = 'superadmin@university.edu';
      superadmin.username = 'superadmin';
      superadmin.password = '123456';
      await superadmin.save();
      console.log('Superadmin updated successfully.');
    } else {
      const newSuperadmin = new User({
        name: 'Super Admin',
        email: 'superadmin@university.edu',
        username: 'superadmin',
        password: '123456', 
        role: 'superadmin',
      });

      await newSuperadmin.save();
      console.log('Superadmin created successfully.');
    }
    
    // Seed Default Teams
    const defaultTeams = [
      "Registrar's", 
      "Examination", 
      "Finance", 
      "Technical Support", 
      "Campus Facilities", 
      "Hostel", 
      "Placement"
    ];

    for (const teamName of defaultTeams) {
      const existingTeam = await Team.findOne({ name: teamName });
      if (!existingTeam) {
        await Team.create({ name: teamName });
        console.log(`Team '${teamName}' created.`);
      }
    }

    process.exit(0);
  } catch (error) {
    console.error(`Error with seed script: ${error.message}`);
    process.exit(1);
  }
};

seedSuperadmin();
