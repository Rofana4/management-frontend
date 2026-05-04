import type { BadgeColor, ProjectStatus, TaskStatus, EmpTaskStatus, Role, Gender } from '../types';
export const today = (): string => new Date().toISOString().slice(0, 10);
export const getInitials = (name: string): string =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

const AVATAR_COLORS = ['#4F7FFF','#10B981','#F59E0B','#EC4899','#7C3AED','#06B6D4'];
export const getAvatarColor = (name: string): string => {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[h];
};

export const projectStatusColor: Record<ProjectStatus, BadgeColor> = {
  PLANNED:   'blue',
  ACTIVE:    'green',
  COMPLETED: 'purple',
  CANCELLED: 'red',
};

export const projectStatusAccent: Record<ProjectStatus, string> = {
  PLANNED:   '#4F7FFF',
  ACTIVE:    '#10B981',
  COMPLETED: '#7C3AED',
  CANCELLED: '#EF4444',
};

export const taskStatusColor: Record<TaskStatus, BadgeColor> = {
  TODO:        'blue',
  IN_PROGRESS: 'amber',
  DONE:        'green',
};

export const taskStatusAccent: Record<TaskStatus, string> = {
  TODO:        '#4F7FFF',
  IN_PROGRESS: '#F59E0B',
  DONE:        '#10B981',
};

export const empStatusColor: Record<EmpTaskStatus, BadgeColor> = {
  ASSIGNED:    'blue',
  IN_PROGRESS: 'amber',
  DONE:        'green',
};

export const roleColor: Record<Role, BadgeColor> = {
  ADMIN:     'red',
  MANAGER:   'amber',
  DEVELOPER: 'blue',
};

export const genderColor: Record<Gender, BadgeColor> = {
  MALE:   'cyan',
  FEMALE: 'pink',
};

export const pieColors: Record<string, string> = {
  ACTIVE:      '#10B981',
  PLANNED:     '#4F7FFF',
  COMPLETED:   '#7C3AED',
  CANCELLED:   '#EF4444',
  TODO:        '#4F7FFF',
  IN_PROGRESS: '#F59E0B',
  DONE:        '#10B981',
};

export const PROJECT_STATUSES: ProjectStatus[] = ['PLANNED','ACTIVE','COMPLETED','CANCELLED'];
export const TASK_STATUSES:    TaskStatus[]    = ['TODO','IN_PROGRESS','DONE'];
export const EMP_STATUSES:     EmpTaskStatus[] = ['ASSIGNED','IN_PROGRESS','DONE'];
export const ROLES:            Role[]           = ['ADMIN','MANAGER','DEVELOPER'];
export const GENDERS:          Gender[]         = ['MALE','FEMALE'];
