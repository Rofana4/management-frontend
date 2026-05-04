// ─── Common ───────────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  message: string;
  data: T;
}

// ─── Department ───────────────────────────────────────────────────────────────
export interface Department {
  id: number;
  name: string;
}

export interface DepartmentRequest {
  name: string;
}

// ─── Employee ─────────────────────────────────────────────────────────────────
export type Gender = 'MALE' | 'FEMALE';
export type Role   = 'ADMIN' | 'MANAGER' | 'DEVELOPER';

export interface Employee {
  id: number;
  name: string;
  email: string;
  role: Role;
  gender: Gender;
  departmentId: number;
  departmentName: string;
}

export interface EmployeeRequest {
  name: string;
  email: string;
  role: Role;
  gender: Gender;
  departmentId: number | string;
}

// ─── Project ──────────────────────────────────────────────────────────────────
export type ProjectStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface Project {
  id: number;
  name: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string | null;
}

export interface ProjectRequest {
  name: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string | null;
}

// ─── Task ─────────────────────────────────────────────────────────────────────
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Task {
  id: number;
  name: string;
  projectId: number;
  projectName: string;
  status: TaskStatus;
  startDate: string | null;
  endDate: string | null;
}

export interface TaskRequest {
  name: string;
  projectId: number;
  status: TaskStatus;
  startDate: string | null;
  endDate: string | null;
}

// ─── EmpTask ──────────────────────────────────────────────────────────────────
export type EmpTaskStatus = 'ASSIGNED' | 'IN_PROGRESS' | 'DONE';

export interface EmpTask {
  id: number;
  employeeId: number;
  employeeName: string;
  taskId: number;
  taskName: string;
  projectName: string;
  assignedDate: string;
  status: EmpTaskStatus;
}

export interface EmpTaskRequest {
  employeeId: number;
  taskId: number;
}

// ─── TaskUpdate ───────────────────────────────────────────────────────────────
export interface TaskUpdateRequest {
  empTaskId: number;
  description: string;
}

export interface TaskUpdateResponse {
  id: number;
  empTaskId: number;
  employeeId: number;
  employeeName: string;
  taskId: number;
  taskName: string;
  description: string;
  createdAt: string;
}

// ─── UI ───────────────────────────────────────────────────────────────────────
export type BadgeColor =
  | 'blue' | 'green' | 'amber' | 'red'
  | 'purple' | 'cyan' | 'gray' | 'pink';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize    = 'sm' | 'md' | 'lg';