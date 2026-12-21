import type { User, Role } from '@/types/auth';

export interface MockUser extends User {
  password: string;
  department?: string;
  phone?: string;
  status?: 'ACTIVE' | 'INACTIVE';
  joinedDate?: string;
}

export interface DemoAccount {
  role: 'Admin' | 'Manager' | 'Viewer';
  roleKey: Role;
  email: string;
  password: string;
  name: string;
  badgeColor: string;
  iconColor: string;
}

// Seed mock users database supporting ADMIN, MANAGER, EMPLOYEE, VIEWER roles
export const MOCK_USERS: MockUser[] = [
  {
    id: 'usr_admin_01',
    name: 'Dhruv Faldu',
    email: 'admin@assetops.com',
    password: 'password123',
    role: 'ADMIN',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    department: 'IT Administration',
    phone: '+1 (555) 019-2834',
    status: 'ACTIVE',
    joinedDate: '2023-01-15',
  },
  {
    id: 'usr_manager_01',
    name: 'Sarah Jenkins',
    email: 'manager@assetops.com',
    password: 'password123',
    role: 'MANAGER',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    department: 'Operations & Logistics',
    phone: '+1 (555) 014-9921',
    status: 'ACTIVE',
    joinedDate: '2023-06-20',
  },
  {
    id: 'usr_viewer_01',
    name: 'Michael Vance',
    email: 'viewer@assetops.com',
    password: 'password123',
    role: 'VIEWER',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    department: 'Quality Assurance',
    phone: '+1 (555) 012-4490',
    status: 'ACTIVE',
    joinedDate: '2024-05-12',
  },
];
