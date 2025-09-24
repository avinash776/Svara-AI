const TaskRepository = require('../repositories/TaskRepository');
const ProjectRepository = require('../repositories/ProjectRepository');

class TaskService {
  async createTask(taskData, userId) {
    const { projectId } = taskData;

    // Verify project exists and user has access
    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    // Check if user is owner or member
    if (project.owner._id.toString() !== userId && 
        !project.members.some(member => member._id.toString() === userId)) {
      throw new Error('Not authorized to create tasks in this project');
    }

    const task = await TaskRepository.create({
      ...taskData,
      createdBy: userId,
      assignedTo: taskData.assignedTo || userId
    });

    return {
      success: true,
      data: task
    };
  }

  async getTasksByProject(projectId, userId, options = {}) {
    // Verify project access
    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    // Check if user is owner or member
    if (project.owner._id.toString() !== userId && 
        !project.members.some(member => member._id.toString() === userId)) {
      throw new Error('Not authorized to access tasks in this project');
    }

    const tasks = await TaskRepository.findByProject(projectId, options);
    const total = await TaskRepository.countByProject(projectId, options.status);

    return {
      success: true,
      data: tasks,
      pagination: {
        page: parseInt(options.page) || 1,
        limit: parseInt(options.limit) || 50,
        total,
        pages: Math.ceil(total / (parseInt(options.limit) || 50))
      }
    };
  }

  async getUserTasks(userId, options = {}) {
    const tasks = await TaskRepository.findByUser(userId, options);
    const total = await TaskRepository.countByUser(userId, options);

    return {
      success: true,
      data: tasks,
      pagination: {
        page: parseInt(options.page) || 1,
        limit: parseInt(options.limit) || 20,
        total,
        pages: Math.ceil(total / (parseInt(options.limit) || 20))
      }
    };
  }

  async getTaskById(taskId, userId) {
    const task = await TaskRepository.findById(taskId);
    
    if (!task) {
      throw new Error('Task not found');
    }

    // Verify project access
    const project = await ProjectRepository.findById(task.projectId._id);
    if (project.owner._id.toString() !== userId && 
        !project.members.some(member => member._id.toString() === userId) &&
        task.assignedTo._id.toString() !== userId) {
      throw new Error('Not authorized to access this task');
    }

    return {
      success: true,
      data: task
    };
  }

  async updateTask(taskId, updateData, userId) {
    const task = await TaskRepository.findById(taskId);
    
    if (!task) {
      throw new Error('Task not found');
    }

    // Verify project access
    const project = await ProjectRepository.findById(task.projectId._id);
    if (project.owner._id.toString() !== userId && 
        !project.members.some(member => member._id.toString() === userId) &&
        task.assignedTo._id.toString() !== userId) {
      throw new Error('Not authorized to update this task');
    }

    const updatedTask = await TaskRepository.update(taskId, updateData);

    return {
      success: true,
      data: updatedTask
    };
  }

  async deleteTask(taskId, userId) {
    const task = await TaskRepository.findById(taskId);
    
    if (!task) {
      throw new Error('Task not found');
    }

    // Verify project access
    const project = await ProjectRepository.findById(task.projectId._id);
    if (project.owner._id.toString() !== userId && 
        task.createdBy._id.toString() !== userId) {
      throw new Error('Not authorized to delete this task');
    }

    await TaskRepository.delete(taskId);

    return {
      success: true,
      message: 'Task deleted successfully'
    };
  }

  async getDashboardData(userId) {
    // Get task statistics
    const taskStats = await TaskRepository.getTaskStats(userId);
    
    // Get overdue tasks
    const overdueTasks = await TaskRepository.findOverdueTasks(userId);
    
    // Get user's projects
    const projects = await ProjectRepository.findByUser(userId, { limit: 10 });
    
    // Format task stats
    const formattedStats = {
      todo: 0,
      'in-progress': 0,
      done: 0
    };
    
    taskStats.stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
    });

    return {
      success: true,
      data: {
        taskStats: formattedStats,
        totalTasks: formattedStats.todo + formattedStats['in-progress'] + formattedStats.done,
        overdueTasks: taskStats.overdue,
        overdueTasksList: overdueTasks,
        totalProjects: projects.length,
        recentProjects: projects
      }
    };
  }

  async updateTaskStatus(taskId, status, userId) {
    return await this.updateTask(taskId, { status }, userId);
  }

  async bulkUpdateTaskStatus(taskIds, status, userId) {
    // Verify all tasks belong to user's projects
    for (const taskId of taskIds) {
      const task = await TaskRepository.findById(taskId);
      if (!task) continue;
      
      const project = await ProjectRepository.findById(task.projectId._id);
      if (project.owner._id.toString() !== userId && 
          !project.members.some(member => member._id.toString() === userId)) {
        throw new Error('Not authorized to update one or more tasks');
      }
    }

    await TaskRepository.updateMany(
      { _id: { $in: taskIds } },
      { status }
    );

    return {
      success: true,
      message: 'Tasks updated successfully'
    };
  }

  async getDashboardData(userId) {
    try {
      console.log('Getting dashboard data for user:', userId);
      
      // Get user's projects
      const projects = await ProjectRepository.findByOwner(userId);
      console.log('Found projects:', projects.length);
      
      const projectIds = projects.map(p => p._id);
      console.log('Project IDs:', projectIds);

      // Get all tasks from user's projects
      let allTasks = [];
      if (projectIds.length > 0) {
        allTasks = await TaskRepository.findByProjects(projectIds);
      }
      console.log('Found tasks:', allTasks.length);
      
      // Calculate task statistics
      const taskStats = {
        todo: allTasks.filter(task => task.status === 'todo').length,
        'in-progress': allTasks.filter(task => task.status === 'in-progress').length,
        done: allTasks.filter(task => task.status === 'done').length
      };

      // Calculate overdue tasks
      const now = new Date();
      const overdueTasks = allTasks.filter(task => 
        task.deadline && new Date(task.deadline) < now && task.status !== 'done'
      );

      // Get recent projects
      const recentProjects = projects
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      return {
        success: true,
        data: {
          totalTasks: allTasks.length,
          totalProjects: projects.length,
          overdueTasks: overdueTasks.length,
          taskStats,
          recentProjects,
          overdueTasksList: overdueTasks.slice(0, 10)
        }
      };
    } catch (error) {
      throw new Error('Failed to fetch dashboard data: ' + error.message);
    }
  }

  async getAllTasks(userId, options = {}) {
    try {
      const { projectId, status, priority, page = 1, limit = 50 } = options;
      
      // Get user's projects
      const projects = await ProjectRepository.findByOwner(userId);
      const projectIds = projects.map(p => p._id);
      
      if (projectIds.length === 0) {
        return {
          success: true,
          data: [],
          pagination: {
            page: 1,
            limit: parseInt(limit),
            total: 0,
            pages: 0
          }
        };
      }

      // Build filter
      let filter = { projectId: { $in: projectIds } };
      
      if (projectId) {
        // Verify user has access to this specific project
        if (!projectIds.some(id => id.toString() === projectId)) {
          throw new Error('Not authorized to access tasks in this project');
        }
        filter.projectId = projectId;
      }
      
      if (status) {
        filter.status = status;
      }
      
      if (priority) {
        filter.priority = priority;
      }

      // Get tasks with pagination
      const skip = (page - 1) * limit;
      const tasks = await TaskRepository.findWithFilter(filter, {
        skip: parseInt(skip),
        limit: parseInt(limit),
        sort: { createdAt: -1 }
      });

      const total = await TaskRepository.countWithFilter(filter);

      return {
        success: true,
        data: tasks,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw new Error('Failed to fetch tasks: ' + error.message);
    }
  }
}

module.exports = new TaskService();