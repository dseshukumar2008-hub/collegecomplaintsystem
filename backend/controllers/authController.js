const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const registerUser = async (request, response) => {
  try {
    const { name, email, password } = request.body;

    if (!name || !email || !password) {
      return response.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return response.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const dbUser = await User.findOne({ email: email.toLowerCase().trim() });

    if (dbUser === null) {
      const newUser = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: 'student'
      });

      return response.status(201).json({
        success: true,
        message: 'Student registered successfully',
        userId: newUser._id
      });
    } else {
      return response.status(409).json({
        success: false,
        message: 'User already exists'
      });
    }
  } catch (error) {
    console.error('Registration error:', error.message);
    return response.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const loginUser = async (request, response) => {
  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return response.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const dbUser = await User.findOne({ email: email.toLowerCase().trim() });

    if (dbUser === null) {
      return response.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isPasswordMatched = await bcrypt.compare(password, dbUser.password);

    if (isPasswordMatched === true) {
      const payload = {
        userId: dbUser._id,
        role: dbUser.role
      };

      const jwtToken = jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      return response.status(200).json({
        success: true,
        message: 'Login successful',
        token: jwtToken,
        user: {
          id: dbUser._id,
          name: dbUser.name,
          email: dbUser.email,
          role: dbUser.role
        }
      });
    } else {
      return response.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
  } catch (error) {
    console.error('Login error:', error.message);
    return response.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getCurrentUser = async (request, response) => {
  try {
    const user = await User.findById(request.user.userId).select('-password');

    if (!user) {
      return response.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return response.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Get current user error:', error.message);
    return response.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = { registerUser, loginUser, getCurrentUser };
