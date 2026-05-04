import axios, { AxiosResponse } from 'axios';
import type {
  ApiResponse,
  Department, DepartmentRequest,
  Employee,   EmployeeRequest,
  Project,    ProjectRequest,
  Task,       TaskRequest,
  EmpTask,    EmpTaskRequest,
  TaskUpdateRequest, TaskUpdateResponse,
} from '../types';

const http = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Unwrap ApiResponse so callers get typed .data directly
type R<T> = Promise<ApiResponse<T>>;

const unwrap = <T>(p: Promise<AxiosResponse<ApiResponse<T>>>): R<T> =>
  p.then((r) => r.data).catch((e) => {
    const msg: string =
      e?.response?.data?.message ?? e?.message ?? 'Unexpected error';
    return Promise.reject(msg);
  });

// ─── Department ───────────────────────────────────────────────────────────────
export const departmentApi = {
  getAll:   ()                          => unwrap<Department[]>(http.get('/departments')),
  getById:  (id: number)                => unwrap<Department>(http.get(`/departments/${id}`)),
  create:   (body: DepartmentRequest)   => unwrap<Department>(http.post('/departments', body)),
  update:   (id: number, body: DepartmentRequest) =>
                                           unwrap<Department>(http.put(`/departments/${id}`, body)),
  delete:   (id: number)                => unwrap<void>(http.delete(`/departments/${id}`)),
};

// ─── Employee ─────────────────────────────────────────────────────────────────
export const employeeApi = {
  getAll:   ()                          => unwrap<Employee[]>(http.get('/employees')),
  getById:  (id: number)                => unwrap<Employee>(http.get(`/employees/${id}`)),
  create:   (body: EmployeeRequest)     => unwrap<Employee>(http.post('/employees', body)),
  update:   (id: number, body: EmployeeRequest) =>
                                           unwrap<Employee>(http.put(`/employees/${id}`, body)),
  delete:   (id: number)                => unwrap<void>(http.delete(`/employees/${id}`)),
};

// ─── Project ──────────────────────────────────────────────────────────────────
export const projectApi = {
  getAll:   ()                          => unwrap<Project[]>(http.get('/projects')),
  getById:  (id: number)                => unwrap<Project>(http.get(`/projects/${id}`)),
  create:   (body: ProjectRequest)      => unwrap<Project>(http.post('/projects', body)),
  update:   (id: number, body: ProjectRequest) =>
                                           unwrap<Project>(http.put(`/projects/${id}`, body)),
  delete:   (id: number)                => unwrap<void>(http.delete(`/projects/${id}`)),
};

// ─── Task ─────────────────────────────────────────────────────────────────────
export const taskApi = {
  getAll:      ()                        => unwrap<Task[]>(http.get('/tasks')),
  getById:     (id: number)              => unwrap<Task>(http.get(`/tasks/${id}`)),
  getByProject:(pid: number)             => unwrap<Task[]>(http.get(`/tasks/project/${pid}`)),
  create:      (body: TaskRequest)       => unwrap<Task>(http.post('/tasks', body)),
  update:      (id: number, body: TaskRequest) =>
                                            unwrap<Task>(http.put(`/tasks/${id}`, body)),
  delete:      (id: number)              => unwrap<void>(http.delete(`/tasks/${id}`)),
};

// ─── EmpTask ──────────────────────────────────────────────────────────────────
export const empTaskApi = {
  getAll:       ()                                 => unwrap<EmpTask[]>(http.get('/emp-tasks')),
  assign:       (body: EmpTaskRequest)             => unwrap<EmpTask>(http.post('/emp-tasks', body)),
  
  updateStatus: (id: number, status: string) =>
  unwrap<EmpTask>(http.put(`/emp-tasks/${id}/status`, { status })),

  delete:       (id: number)                       => unwrap<void>(http.delete(`/emp-tasks/${id}`)),
};

// ─── TaskUpdate ───────────────────────────────────────────────────────────────
export const taskUpdateApi = {
  create:       (body: TaskUpdateRequest)  => unwrap<void>(http.post('/task-updates', body)),
  getByEmpTask: (empTaskId: number)        => unwrap<TaskUpdateResponse[]>(http.get(`/task-updates/emp-task/${empTaskId}`)),
};