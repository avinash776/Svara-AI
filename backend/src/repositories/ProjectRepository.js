const Project = require('../models/Project');

class ProjectRepository {
  async create(projectData) {
    return await Project.create(projectData);
  }

  async findById(id) {
    return await Project.findById(id).populate('owner', 'name email').populate('members', 'name email');
  }

  async findByUser(userId, options = {}) {
    const { page = 1, limit = 10, status } = options;
    const skip = (page - 1) * limit;
    
    let filter = { owner: userId };
    if (status) {
      filter.status = status;
    }

    return await Project.find(filter)
      .populate('owner', 'name email')
      .populate('members', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
  }

  async countByUser(userId, status) {
    let filter = { owner: userId };
    if (status) {
      filter.status = status;
    }
    return await Project.countDocuments(filter);
  }

  async update(id, updateData) {
    return await Project.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    }).populate('owner', 'name email').populate('members', 'name email');
  }

  async delete(id) {
    return await Project.findByIdAndDelete(id);
  }

  async addMember(projectId, userId) {
    return await Project.findByIdAndUpdate(
      projectId,
      { $addToSet: { members: userId } },
      { new: true }
    ).populate('members', 'name email');
  }

  async removeMember(projectId, userId) {
    return await Project.findByIdAndUpdate(
      projectId,
      { $pull: { members: userId } },
      { new: true }
    ).populate('members', 'name email');
  }

  async findByOwner(userId) {
    return await Project.find({ owner: userId })
      .populate('owner', 'name email')
      .populate('members', 'name email')
      .sort({ createdAt: -1 });
  }
}

module.exports = new ProjectRepository();