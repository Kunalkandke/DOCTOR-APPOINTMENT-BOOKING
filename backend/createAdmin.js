/**
 * Run once to create the admin user:
 *   node createAdmin.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (existing) {
    console.log('Admin already exists:', existing.email);
  } else {
    const admin = await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: 'admin'
    });
    console.log('✅ Admin created:', admin.email);
  }
  await mongoose.disconnect();
}

main().catch(console.error);
