const bcrypt = require('bcrypt');
const User = require('../models/User');

const initAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set in .env; skipping admin initialization.');
      return;
    }

    const normalizedEmail = adminEmail.toLowerCase().trim();
    const existingAdmin = await User.findOne({ email: normalizedEmail });

    if (existingAdmin === null) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: 'Admin Office',
        email: normalizedEmail,
        password: hashedPassword,
        role: 'admin'
      });
      console.log('Initial admin account created successfully.');
    } else {
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
      }
      console.log('Admin account verified in MongoDB.');
    }
  } catch (error) {
    console.error('Admin initialization failed:', error.message);
  }
};

module.exports = initAdmin;
