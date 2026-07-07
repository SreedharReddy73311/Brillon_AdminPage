const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');

const check = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  
  const users = await User.find({});
  console.log('\n--- ALL USERS ---');
  users.forEach(u => {
    console.log(`Email: ${u.email}`);
    console.log(`isVerified: ${u.isVerified}`);
    console.log(`verificationToken: ${u.verificationToken}`);
    console.log('---');
  });

  process.exit(0);
};

check();
