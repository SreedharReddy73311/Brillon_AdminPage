const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Registration = require('./src/models/Registration');
const Event = require('./src/models/Event');
const User = require('./src/models/User');

dotenv.config();

const check = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const regs = await Registration.find().populate('eventId').populate('userId');
    console.log(JSON.stringify(regs, null, 2));
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
check();
