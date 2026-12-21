import { connectDB, disconnectDB } from '../config/db';
import { ROLES } from '../constants/roles';
import { User } from '../models/User.model';

const SEED_USERS = [
  {
    employeeCode: 'ADM-001',
    fullName: 'Dhruv Faldu',
    email: 'admin@assetops.com',
    passwordHash: 'Password@123',
    role: ROLES.ADMIN,
    department: 'IT Administration',
    designation: 'System Administrator',
    phone: '+1 (555) 019-2834',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    isActive: true,
    preferences: { themeColor: 'blue' as const, darkMode: false, language: 'en' as const },
  },
  {
    employeeCode: 'MGR-001',
    fullName: 'Sarah Jenkins',
    email: 'manager@assetops.com',
    passwordHash: 'Password@123',
    role: ROLES.MANAGER,
    department: 'Operations & Logistics',
    designation: 'Operations Manager',
    phone: '+1 (555) 014-9921',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    isActive: true,
    preferences: { themeColor: 'blue' as const, darkMode: false, language: 'en' as const },
  },
  {
    employeeCode: 'VWR-001',
    fullName: 'Michael Vance',
    email: 'viewer@assetops.com',
    passwordHash: 'Password@123',
    role: ROLES.VIEWER,
    department: 'Quality Assurance',
    designation: 'QA Auditor',
    phone: '+1 (555) 012-4490',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    isActive: true,
    preferences: { themeColor: 'blue' as const, darkMode: false, language: 'en' as const },
  },
  {
    employeeCode: 'EMP-001',
    fullName: 'Alex Rivera',
    email: 'employee@assetops.com',
    passwordHash: 'Password@123',
    role: ROLES.EMPLOYEE,
    department: 'Engineering',
    designation: 'Software Engineer',
    phone: '+1 (555) 012-4490',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    isActive: true,
    preferences: { themeColor: 'blue' as const, darkMode: false, language: 'en' as const },
  },
];

async function seedAuthUsers(): Promise<void> {
  try {
    await connectDB();

    for (const userData of SEED_USERS) {
      const existing = await User.findOne({ email: userData.email });
      if (!existing) {
        await User.create(userData);
        console.info(`✅ Seeded ${userData.role}: ${userData.email} (${userData.employeeCode})`);
      } else {
        console.info(`ℹ️ Already exists: ${userData.email}`);
      }
    }
  } catch (error) {
    console.error('❌ Failed to seed auth users:', error);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

void seedAuthUsers();
