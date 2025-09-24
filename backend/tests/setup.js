// Global test setup
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_testing_purposes';
process.env.MONGODB_TEST_URI = 'mongodb://localhost:27017/svaraai_test';

// Increase timeout for database operations
jest.setTimeout(30000);