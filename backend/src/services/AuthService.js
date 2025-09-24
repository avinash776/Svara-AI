const jwt = require('jsonwebtoken');
const UserRepository = require('../repositories/UserRepository');

class AuthService {
  generateToken(id) {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE,
    });
  }

  async register(userData) {
    const { name, email, password } = userData;

    // Check if user already exists
    const existingUser = await UserRepository.findByEmailWithoutPassword(email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Create user
    const user = await UserRepository.create({
      name,
      email,
      password
    });

    // Generate token
    const token = this.generateToken(user._id);

    return {
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        token
      }
    };
  }

  async login(email, password) {
    // Check if user exists and get password
    const user = await UserRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check password
    const isPasswordValid = await user.matchPassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate token
    const token = this.generateToken(user._id);

    return {
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        token
      }
    };
  }

  async getProfile(userId) {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    return {
      success: true,
      data: user
    };
  }

  async updateProfile(userId, updateData) {
    const user = await UserRepository.update(userId, updateData);
    if (!user) {
      throw new Error('User not found');
    }

    return {
      success: true,
      data: user
    };
  }
}

module.exports = new AuthService();