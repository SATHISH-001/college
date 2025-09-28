const jwt = require('jsonwebtoken');
const config = require('../config/auth.config');
const User = require('../models/user.model');

exports.verifyToken = (req, res, next) => {
  let token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(403).json({ success: false, message: "No token provided!" });
  }

  jwt.verify(token, config.secret, (err, decoded) => {
    if (err) {
      return res.status(401).json({ success: false, message: "Unauthorized!" });
    }
    req.userId = decoded.id;
    next();
  });
};

exports.isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (user && user.is_admin) {
      next();
      return;
    }
    res.status(403).json({ success: false, message: "Require Admin Role!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};