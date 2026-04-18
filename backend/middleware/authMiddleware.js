const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'no token provided',
      });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'token expired',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'invalid token',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'token verification failed',
    });
  }
};

const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'admin only',
    });
  }
  next();
};

const donorMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'donor') {
    return res.status(403).json({
      success: false,
      message: 'donor role required',
    });
  }
  next();
};

module.exports = {
  authMiddleware,
  adminMiddleware,
  donorMiddleware,
};
