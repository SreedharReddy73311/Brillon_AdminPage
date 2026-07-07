const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Admin = require('../src/models/Admin');

const makeSuperAdmin = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      console.error('Error: MONGODB_URI is not defined in env');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected.');

    const emailArg = process.argv[2];
    let admin;

    if (emailArg) {
      const email = emailArg.toLowerCase();
      admin = await Admin.findOne({ email });
      if (!admin) {
        console.error(`Admin with email "${email}" not found.`);
        process.exit(1);
      }
    } else {
      console.log('No email specified. Upgrading the first admin found in the database...');
      admin = await Admin.findOne();
      if (!admin) {
        console.error('No admin found in the database. Please create an admin first.');
        process.exit(1);
      }
    }

    admin.role = 'super_admin';
    await admin.save();
    console.log(`Success: Admin "${admin.name}" (${admin.email}) has been upgraded to super_admin.`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

makeSuperAdmin();
