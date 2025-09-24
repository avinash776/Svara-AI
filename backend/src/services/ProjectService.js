const ProjectRepository = require('../repositories/ProjectRepository');
const TaskRepository = require('../repositories/TaskRepository');

class ProjectService {
  async createProject(projectData, userId) {
    const project = await ProjectRepository.create({
      ...projectData,
      owner: userId
    });

    return {
      success: true,
      data: project
    };
  }

  async getProjects(userId, options = {}) {
    const projects = await ProjectRepository.findByUser(userId, options);
    const total = await ProjectRepository.countByUser(userId, options.status);

    return {
      success: true,
      data: projects,
      pagination: {
        page: parseInt(options.page) || 1,
        limit: parseInt(options.limit) || 10,
        total,
        pages: Math.ceil(total / (parseInt(options.limit) || 10))
      }
    };
  }

  async getProjectById(projectId, userId) {
    const project = await ProjectRepository.findById(projectId);
    
    if (!project) {
      throw new Error('Project not found');
    }

    // Check if user is owner or member
    if (project.owner._id.toString() !== userId && 
        !project.members.some(member => member._id.toString() === userId)) {
      throw new Error('Not authorized to access this project');
    }

    // Get project tasks
    const tasks = await TaskRepository.findByProject(projectId);

    return {
      success: true,
      data: {
        ...project.toObject(),
        tasks
      }
    };
  }

  async updateProject(projectId, updateData, userId) {
    const project = await ProjectRepository.findById(projectId);
    
    if (!project) {
      throw new Error('Project not found');
    }

    // Check if user is owner
    if (project.owner._id.toString() !== userId) {
      throw new Error('Not authorized to update this project');
    }

    const updatedProject = await ProjectRepository.update(projectId, updateData);

    return {
      success: true,
      data: updatedProject
    };
  }

  async deleteProject(projectId, userId) {
    const project = await ProjectRepository.findById(projectId);
    
    if (!project) {
      throw new Error('Project not found');
    }

    // Check if user is owner
    if (project.owner._id.toString() !== userId) {
      throw new Error('Not authorized to delete this project');
    }

    // Delete all tasks associated with the project
    await TaskRepository.deleteByProject(projectId);
    
    // Delete the project
    await ProjectRepository.delete(projectId);

    return {
      success: true,
      message: 'Project deleted successfully'
    };
  }

  async addMember(projectId, memberEmail, userId) {
    const project = await ProjectRepository.findById(projectId);
    
    if (!project) {
      throw new Error('Project not found');
    }

    // Check if user is owner
    if (project.owner._id.toString() !== userId) {
      throw new Error('Not authorized to add members to this project');
    }

    // Find user by email
    const UserRepository = require('../repositories/UserRepository');
    const member = await UserRepository.findByEmailWithoutPassword(memberEmail);
    
    if (!member) {
      throw new Error('User not found with this email');
    }

    const updatedProject = await ProjectRepository.addMember(projectId, member._id);

    return {
      success: true,
      data: updatedProject
    };
  }

  async removeMember(projectId, memberId, userId) {
    const project = await ProjectRepository.findById(projectId);
    
    if (!project) {
      throw new Error('Project not found');
    }

    // Check if user is owner
    if (project.owner._id.toString() !== userId) {
      throw new Error('Not authorized to remove members from this project');
    }

    const updatedProject = await ProjectRepository.removeMember(projectId, memberId);

    return {
      success: true,
      data: updatedProject
    };
  }
}

module.exports = new ProjectService();