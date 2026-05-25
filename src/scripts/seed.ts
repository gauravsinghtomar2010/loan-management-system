import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User, { UserRole } from '../models/User';

dotenv.config();

const seedUsers = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/loan-management-system';
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    // Clear existing users (optional - comment out if you want to keep existing data)
    // await User.deleteMany({});
    // console.log('Cleared existing users');

    const password = 'password123'; // Same password for all test accounts
    const hashedPassword = await bcrypt.hash(password, 10);

    const testUsers = [
      {
        email: 'admin@lms.com',
        password: hashedPassword,
        role: UserRole.ADMIN,
        fullName: 'Admin User'
      },
      {
        email: 'sales@lms.com',
        password: hashedPassword,
        role: UserRole.SALES,
        fullName: 'Sales Executive'
      },
      {
        email: 'sanction@lms.com',
        password: hashedPassword,
        role: UserRole.SANCTION,
        fullName: 'Sanction Executive'
      },
      {
        email: 'disbursement@lms.com',
        password: hashedPassword,
        role: UserRole.DISBURSEMENT,
        fullName: 'Disbursement Executive'
      },
      {
        email: 'collection@lms.com',
        password: hashedPassword,
        role: UserRole.COLLECTION,
        fullName: 'Collection Executive'
      },
      {
        email: 'borrower@lms.com',
        password: hashedPassword,
        role: UserRole.BORROWER,
        fullName: 'Test Borrower'
      }
    ];

    for (const userData of testUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        await User.create(userData);
        console.log(`Created user: ${userData.email}`);
      } else {
        console.log(`User already exists: ${userData.email}`);
      }
    }

    console.log('\n=== Seed completed successfully! ===\n');
    console.log('Test Account Credentials:');
    console.log('-------------------------');
    console.log('Admin:        admin@lms.com / password123');
    console.log('Sales:        sales@lms.com / password123');
    console.log('Sanction:     sanction@lms.com / password123');
    console.log('Disbursement: disbursement@lms.com / password123');
    console.log('Collection:   collection@lms.com / password123');
    console.log('Borrower:     borrower@lms.com / password123');
    console.log('-------------------------\n');

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedUsers();
