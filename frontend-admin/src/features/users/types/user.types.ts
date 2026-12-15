export enum UserRole {
  HR_ADMIN = "HR_ADMIN",
  EMPLOYEE = "EMPLOYEE",
  DEPARTMENT_MANAGER = "DEPARTMENT_MANAGER",
}

export enum UserStatus {
  ACTIVE = "ACTIVE",
  LOCKED = "LOCKED",
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  departmentId?: string | Department;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  _id: string;
  name: string;
  code: string;
}

export interface CreateEmployeeDto {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  departmentId?: string;
}

export interface UpdateEmployeeDto {
  name?: string;
  phone?: string;
  role?: UserRole;
  departmentId?: string;
}

export const USER_ROLE_LABEL: Record<UserRole, string> = {
  [UserRole.HR_ADMIN]: "Quản trị nhân sự",
  [UserRole.DEPARTMENT_MANAGER]: "Trưởng phòng",
  [UserRole.EMPLOYEE]: "Nhân viên",
};

export const USER_ROLE_COLOR: Record<UserRole, string> = {
  [UserRole.HR_ADMIN]: "text-[#7c3aed]",
  [UserRole.DEPARTMENT_MANAGER]: "text-[#0052cc]",
  [UserRole.EMPLOYEE]: "text-[#0284c7]",
};
