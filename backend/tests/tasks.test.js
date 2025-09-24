const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const Task = require('../src/models/Task');

// Test database
const MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/svaraai_test';

describe('Tasks API', () => {
  let authToken;
  let userId;
  let projectId;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  beforeEach(async () => {
    // Clear database and create test user
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});

    // Create test user
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    };

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData);

    authToken = registerResponse.body.data.token;
    userId = registerResponse.body.data.user.id;

    // Create test project
    const projectData = {
      name: 'Test Project',
      description: 'Test project description'
    };

    const projectResponse = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .send(projectData);

    projectId = projectResponse.body.data._id;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/tasks', () => {
    it('should create a new task successfully', async () => {
      const taskData = {
        title: 'Test Task',
        description: 'Test task description',
        status: 'todo',
        priority: 'high',
        projectId: projectId,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send(taskData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(taskData.title);
      expect(response.body.data.description).toBe(taskData.description);
      expect(response.body.data.status).toBe(taskData.status);
      expect(response.body.data.priority).toBe(taskData.priority);
    });

    it('should fail to create task without title', async () => {
      const taskData = {
        description: 'Test task description',
        projectId: projectId
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send(taskData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should fail to create task without authorization', async () => {
      const taskData = {
        title: 'Test Task',
        projectId: projectId
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/tasks/project/:projectId', () => {
    beforeEach(async () => {
      // Create test tasks
      const tasks = [
        {
          title: 'Task 1',
          status: 'todo',
          priority: 'high',
          projectId: projectId,
          createdBy: userId,
          assignedTo: userId
        },
        {
          title: 'Task 2',
          status: 'in-progress',
          priority: 'medium',
          projectId: projectId,
          createdBy: userId,
          assignedTo: userId
        },
        {
          title: 'Task 3',
          status: 'done',
          priority: 'low',
          projectId: projectId,
          createdBy: userId,
          assignedTo: userId
        }
      ];

      await Task.insertMany(tasks);
    });

    it('should get all tasks for a project', async () => {
      const response = await request(app)
        .get(`/api/tasks/project/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      expect(response.body.pagination.total).toBe(3);
    });

    it('should filter tasks by status', async () => {
      const response = await request(app)
        .get(`/api/tasks/project/${projectId}?status=todo`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].status).toBe('todo');
    });

    it('should filter tasks by priority', async () => {
      const response = await request(app)
        .get(`/api/tasks/project/${projectId}?priority=high`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].priority).toBe('high');
    });
  });

  describe('PUT /api/tasks/:id', () => {
    let taskId;

    beforeEach(async () => {
      const task = await Task.create({
        title: 'Test Task',
        status: 'todo',
        priority: 'medium',
        projectId: projectId,
        createdBy: userId,
        assignedTo: userId
      });
      taskId = task._id;
    });

    it('should update task successfully', async () => {
      const updateData = {
        title: 'Updated Task',
        status: 'in-progress',
        priority: 'high'
      };

      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(updateData.title);
      expect(response.body.data.status).toBe(updateData.status);
      expect(response.body.data.priority).toBe(updateData.priority);
    });

    it('should fail to update non-existent task', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const updateData = {
        title: 'Updated Task'
      };

      const response = await request(app)
        .put(`/api/tasks/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(500);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    let taskId;

    beforeEach(async () => {
      const task = await Task.create({
        title: 'Test Task',
        status: 'todo',
        priority: 'medium',
        projectId: projectId,
        createdBy: userId,
        assignedTo: userId
      });
      taskId = task._id;
    });

    it('should delete task successfully', async () => {
      const response = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Task deleted successfully');

      // Verify task is deleted
      const deletedTask = await Task.findById(taskId);
      expect(deletedTask).toBeNull();
    });

    it('should fail to delete non-existent task', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/tasks/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(500);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/tasks/dashboard', () => {
    beforeEach(async () => {
      // Create test tasks with different statuses
      const tasks = [
        {
          title: 'Todo Task 1',
          status: 'todo',
          priority: 'high',
          projectId: projectId,
          createdBy: userId,
          assignedTo: userId
        },
        {
          title: 'Todo Task 2',
          status: 'todo',
          priority: 'medium',
          projectId: projectId,
          createdBy: userId,
          assignedTo: userId
        },
        {
          title: 'In Progress Task',
          status: 'in-progress',
          priority: 'high',
          projectId: projectId,
          createdBy: userId,
          assignedTo: userId
        },
        {
          title: 'Done Task',
          status: 'done',
          priority: 'low',
          projectId: projectId,
          createdBy: userId,
          assignedTo: userId
        },
        {
          title: 'Overdue Task',
          status: 'todo',
          priority: 'high',
          deadline: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
          projectId: projectId,
          createdBy: userId,
          assignedTo: userId
        }
      ];

      await Task.insertMany(tasks);
    });

    it('should get dashboard data successfully', async () => {
      const response = await request(app)
        .get('/api/tasks/dashboard')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.taskStats).toHaveProperty('todo');
      expect(response.body.data.taskStats).toHaveProperty('in-progress');
      expect(response.body.data.taskStats).toHaveProperty('done');
      expect(response.body.data.taskStats.todo).toBe(3); // 2 regular todo + 1 overdue
      expect(response.body.data.taskStats['in-progress']).toBe(1);
      expect(response.body.data.taskStats.done).toBe(1);
      expect(response.body.data.totalTasks).toBe(5);
      expect(response.body.data.overdueTasks).toBe(1);
      expect(response.body.data.totalProjects).toBe(1);
    });
  });
});