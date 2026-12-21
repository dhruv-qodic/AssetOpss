import { connectDB, disconnectDB } from '../config/db';
import { ROLES } from '../constants/roles';
import { EMPLOYEE_STATUS, EMPLOYMENT_TYPE } from '../constants/statuses';
import { User } from '../models/User.model';
import { DEFAULT_EMPLOYEE_PASSWORD } from '../modules/employees/employee.service';

export const SAMPLE_EMPLOYEES = [
  {
    employeeCode: 'EMP-002',
    firstName: 'John',
    lastName: 'Doe',
    fullName: 'John Doe',
    email: 'john.doe@assetops.com',
    passwordHash: DEFAULT_EMPLOYEE_PASSWORD,
    role: ROLES.EMPLOYEE,
    department: 'IT',
    designation: 'Senior Systems Engineer',
    phone: '+1 (555) 010-0001',
    status: EMPLOYEE_STATUS.ACTIVE,
    isActive: true,
    employmentType: EMPLOYMENT_TYPE.FULL_TIME,
    location: 'Headquarters',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=JohnDoe',
  },
  {
    employeeCode: 'EMP-003',
    firstName: 'Jane',
    lastName: 'Smith',
    fullName: 'Jane Smith',
    email: 'jane.smith@assetops.com',
    passwordHash: DEFAULT_EMPLOYEE_PASSWORD,
    role: ROLES.EMPLOYEE,
    department: 'HR',
    designation: 'People Operations Specialist',
    phone: '+1 (555) 010-0002',
    status: EMPLOYEE_STATUS.ACTIVE,
    isActive: true,
    employmentType: EMPLOYMENT_TYPE.FULL_TIME,
    location: 'Headquarters',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=JaneSmith',
  },
  {
    employeeCode: 'EMP-004',
    firstName: 'Mike',
    lastName: 'Johnson',
    fullName: 'Mike Johnson',
    email: 'mike.johnson@assetops.com',
    passwordHash: DEFAULT_EMPLOYEE_PASSWORD,
    role: ROLES.EMPLOYEE,
    department: 'Finance',
    designation: 'Financial Analyst',
    phone: '+1 (555) 010-0003',
    status: EMPLOYEE_STATUS.INACTIVE,
    isActive: false,
    employmentType: EMPLOYMENT_TYPE.FULL_TIME,
    location: 'New York Office',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MikeJohnson',
  },
  {
    employeeCode: 'EMP-005',
    firstName: 'Sarah',
    lastName: 'Wilson',
    fullName: 'Sarah Wilson',
    email: 'sarah.wilson@assetops.com',
    passwordHash: DEFAULT_EMPLOYEE_PASSWORD,
    role: ROLES.EMPLOYEE,
    department: 'Marketing',
    designation: 'Marketing Lead',
    phone: '+1 (555) 010-0004',
    status: EMPLOYEE_STATUS.ACTIVE,
    isActive: true,
    employmentType: EMPLOYMENT_TYPE.FULL_TIME,
    location: 'San Francisco',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=SarahWilson',
  },
  {
    employeeCode: 'EMP-006',
    firstName: 'Priya',
    lastName: 'Patel',
    fullName: 'Priya Patel',
    email: 'priya.patel@assetops.com',
    passwordHash: DEFAULT_EMPLOYEE_PASSWORD,
    role: ROLES.EMPLOYEE,
    department: 'IT',
    designation: 'Cloud Infrastructure Consultant',
    phone: '+1 (555) 010-0005',
    status: EMPLOYEE_STATUS.ACTIVE,
    isActive: true,
    employmentType: EMPLOYMENT_TYPE.CONTRACTOR,
    location: 'Remote',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PriyaPatel',
  },
  {
    employeeCode: 'EMP-007',
    firstName: 'Lucas',
    lastName: 'Martinez',
    fullName: 'Lucas Martinez',
    email: 'lucas.martinez@assetops.com',
    passwordHash: DEFAULT_EMPLOYEE_PASSWORD,
    role: ROLES.EMPLOYEE,
    department: 'Sales',
    designation: 'Account Executive',
    phone: '+1 (555) 010-0006',
    status: EMPLOYEE_STATUS.ACTIVE,
    isActive: true,
    employmentType: EMPLOYMENT_TYPE.FULL_TIME,
    location: 'London Office',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LucasMartinez',
  },
  {
    employeeCode: 'EMP-008',
    firstName: 'Ananya',
    lastName: 'Sharma',
    fullName: 'Ananya Sharma',
    email: 'ananya.sharma@assetops.com',
    passwordHash: DEFAULT_EMPLOYEE_PASSWORD,
    role: ROLES.EMPLOYEE,
    department: 'IT',
    designation: 'Software Engineering Intern',
    phone: '+1 (555) 010-0007',
    status: EMPLOYEE_STATUS.ACTIVE,
    isActive: true,
    employmentType: EMPLOYMENT_TYPE.INTERN,
    location: 'Headquarters',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AnanyaSharma',
  },
  {
    employeeCode: 'EMP-009',
    firstName: 'Robert',
    lastName: 'Chen',
    fullName: 'Robert Chen',
    email: 'robert.chen@assetops.com',
    passwordHash: DEFAULT_EMPLOYEE_PASSWORD,
    role: ROLES.EMPLOYEE,
    department: 'Operations',
    designation: 'Logistics Coordinator',
    phone: '+1 (555) 010-0008',
    status: EMPLOYEE_STATUS.TERMINATED,
    isActive: false,
    employmentType: EMPLOYMENT_TYPE.CONTRACTOR,
    location: 'New York Office',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=RobertChen',
  },
];

async function seedSampleEmployees(): Promise<void> {
  try {
    await connectDB();

    for (const emp of SAMPLE_EMPLOYEES) {
      const existing = await User.findOne({
        $or: [{ email: emp.email }, { employeeCode: emp.employeeCode }],
      });

      if (!existing) {
        await User.create(emp);
        console.info(
          `✅ Seeded employee: ${emp.fullName} (${emp.employeeCode} | ${emp.email} | status: ${emp.status})`,
        );
      } else {
        console.info(`ℹ️ Already exists: ${emp.email} (${emp.employeeCode})`);
      }
    }

    console.info(
      `\n🔑 Default Employee Portal password for all active seeded employees: "${DEFAULT_EMPLOYEE_PASSWORD}"`,
    );
  } catch (error) {
    console.error('❌ Failed to seed sample employees:', error);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

if (require.main === module) {
  void seedSampleEmployees();
}
