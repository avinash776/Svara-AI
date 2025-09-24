export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  _id: string;
  name: string;
  description?: string;
  owner: User;
  members: User[];
  status: 'active' | 'completed' | 'archived';
  color: string;
  taskCount?: number;
  createdAt: string;
  updatedAt: string;
  tasks?: Task[];
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  deadline?: string;
  projectId: string | Project;
  assignedTo?: User;
  createdBy: User;
  tags: string[];
  position: number;
  createdAt: string;
  updatedAt: string;
  isOverdue?: boolean;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DashboardData {
  taskStats: {
    todo: number;
    'in-progress': number;
    done: number;
  };
  totalTasks: number;
  overdueTasks: number;
  overdueTasksList: Task[];
  totalProjects: number;
  recentProjects: Project[];
}

export interface TaskFilters {
  status?: string;
  priority?: string;
  assignedTo?: string;
  overdue?: boolean;
  page?: number;
  limit?: number;
}

export interface ProjectFilters {
  status?: string;
  page?: number;
  limit?: number;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  status?: 'todo' | 'in-progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  deadline?: string;
  projectId: string;
  assignedTo?: string;
  tags?: string[];
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: 'todo' | 'in-progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  deadline?: string;
  assignedTo?: string;
  tags?: string[];
  position?: number;
}

export interface CreateProjectData {
  name: string;
  description?: string;
  color?: string;
  status?: 'active' | 'completed' | 'archived';
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
  color?: string;
  status?: 'active' | 'completed' | 'archived';
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface TaskStats {
  _id: string;
  count: number;
}

export interface KanbanColumn {
  id: 'todo' | 'in-progress' | 'done';
  title: string;
  tasks: Task[];
  color: string;
}

export interface DashboardData {
  totalTasks: number;
  totalProjects: number;
  overdueTasks: number;
  taskStats: {
    todo: number;
    'in-progress': number;
    done: number;
  };
  recentProjects: Project[];
  overdueTasksList: Task[];
}