const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');
const Admin = require('./src/models/Admin');

const fixEmails = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  
  const users = await User.find({});
  for (let u of users) {
    if (u.email !== u.email.toLowerCase()) {
      u.email = u.email.toLowerCase();
      await u.save();
      console.log(`Updated user email to lowercase: ${u.email}`);
    }
  }

  const admins = await Admin.find({});
  for (let a of admins) {
    if (a.email !== a.email.toLowerCase()) {
      a.email = a.email.toLowerCase();
      await a.save();
      console.log(`Updated admin email to lowercase: ${a.email}`);
    }
  }

  console.log('Finished updating emails.');
  process.exit(0);
};

fixEmails();
