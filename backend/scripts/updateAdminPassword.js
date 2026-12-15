const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

const updateAdminPassword = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error('ADMIN_EMAIL or ADMIN_PASSWORD is missing in .env');
      process.exitCode = 1;
      return;
    }

    await connectDB();

    const normalizedEmail = adminEmail.toLowerCase().trim();
    const adminUser = await User.findOne({ email: normalizedEmail });

    if (adminUser === null) {
      console.error('Administrator account not found.');
      process.exitCode = 1;
      return;
    }

    if (adminUser.role !== 'admin') {
      console.error('Target account does not have admin role. Aborting.');
      process.exitCode = 1;
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    adminUser.password = hashedPassword;
    await adminUser.save();

    console.log('Administrator password updated successfully.');
  } catch (error) {
    console.error('Failed to update administrator password:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

updateAdminPassword();
