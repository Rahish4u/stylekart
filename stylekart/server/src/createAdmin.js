import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/user.js';

const run = async () => {
  await connectDB();

  const email = process.env.ADMIN_EMAIL.toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    console.log('Admin already exists:', email);
  } else {
    await User.create({
      name: process.env.ADMIN_NAME,
      email,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
      role: 'admin',
    });
    console.log('Admin created:', email);
  }

  await mongoose.disconnect();
};

run();