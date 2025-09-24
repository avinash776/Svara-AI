const Task = require('../models/Task');

class TaskRepository {
  async create(taskData) {
    return await Task.create(taskData);
  }

  async findById(id) {
    return await Task.findById(id)
      .populate('projectId', 'name')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');
  }

  async findByProject(projectId, options = {}) {
    const { page = 1, limit = 50, status, priority, assignedTo } = options;
    const skip = (page - 1) * limit;
    
    let filter = { projectId };
    
    if (status) {
      filter.status = status;
    }
    if (priority) {
      filter.priority = priority;
    }
    if (assignedTo) {
      filter.assignedTo = assignedTo;
    }

    return await Task.find(filter)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ position: 1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
  }

  async findByUser(userId, options = {}) {
    const { page = 1, limit = 20, status, overdue } = options;
    const skip = (page - 1) * limit;
    
    let filter = { assignedTo: userId };
    
    if (status) {
      filter.status = status;
    }
    
    if (overdue) {
      filter.deadline = { $lt: new Date() };
      filter.status = { $ne: 'done' };
    }

    return await Task.find(filter)
      .populate('projectId', 'name')
      .populate('createdBy', 'name email')
      .sort({ deadline: 1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
  }

  async findOverdueTasks(userId) {
    return await Task.find({
      assignedTo: userId,
      deadline: { $lt: new Date() },
      status: { $ne: 'done' }
    }).populate('projectId', 'name');
  }

  async findTasksByDateRange(userId, startDate, endDate) {
    return await Task.find({
      assignedTo: userId,
      deadline: {
        $gte: startDate,
        $lte: endDate
      }
    }).populate('projectId', 'name');
  }

  async countByProject(projectId, status) {
    let filter = { projectId };
    if (status) {
      filter.status = status;
    }
    return await Task.countDocuments(filter);
  }

  async countByUser(userId, filters = {}) {
    let filter = { assignedTo: userId };
    
    if (filters.status) {
      filter.status = filters.status;
    }
    
    if (filters.overdue) {
      filter.deadline = { $lt: new Date() };
      filter.status = { $ne: 'done' };
    }
    
    return await Task.countDocuments(filter);
  }

  async getTaskStats(userId) {
    const stats = await Task.aggregate([
      {
        $match: { assignedTo: userId }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const overdue = await Task.countDocuments({
      assignedTo: userId,
      deadline: { $lt: new Date() },
      status: { $ne: 'done' }
    });

    return { stats, overdue };
  }

  async update(id, updateData) {
    return await Task.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    }).populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('projectId', 'name');
  }

  async updateMany(filter, updateData) {
    return await Task.updateMany(filter, updateData);
  }

  async delete(id) {
    return await Task.findByIdAndDelete(id);
  }

  async deleteByProject(projectId) {
    return await Task.deleteMany({ projectId });
  }

  async findByProjects(projectIds) {
    return await Task.find({ projectId: { $in: projectIds } })
      .populate('projectId', 'name color')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
  }

  async findWithFilter(filter, options = {}) {
    const { skip = 0, limit = 50, sort = { createdAt: -1 } } = options;
    
    return await Task.find(filter)
      .populate('projectId', 'name color')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  async countWithFilter(filter) {
    return await Task.countDocuments(filter);
  }
}

module.exports = new TaskRepository();