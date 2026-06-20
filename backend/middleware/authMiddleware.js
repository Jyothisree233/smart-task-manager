const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const { getIsConnected } = require('../config/db');
const { getMockUserById } = require('../controllers/authController');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new ApiError(401, 'Not authorized, token missing'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
    
    let user;
    
    // --- MOCK MODE FALLBACK ---
    if (!getIsConnected()) {
      user = getMockUserById(decoded.id);
    } else {
      user = await User.findById(decoded.id).select('-password');
    }
    // --------------------------

    if (!user) {
      return next(new ApiError(401, 'The user belonging to this token no longer exists'));
    }

    req.user = user;
    next();
  } catch (error) {
    return next(new ApiError(401, 'Not authorized, token invalid or expired'));
  }
};

module.exports = { protect };
