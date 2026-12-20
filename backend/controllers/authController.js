const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');
const { HttpError } = require('../middleware/errorMiddleware');

const authResponse = (user) => ({
  success: true,
  token: generateToken(user._id),
  user: { _id: user._id, name: user.name, email: user.email, createdAt: user.createdAt },
});

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();

  if (await User.findOne({ email })) throw new HttpError(409, 'Email is already registered');

  const user = await User.create({ name, email, password: req.body.password });
  res.status(201).json(authResponse(user));
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email).trim().toLowerCase();
  const user = await User.findOne({ email }).select('+password');

  // same message for unknown email and wrong password
  if (!user || !(await user.matchPassword(String(req.body.password)))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  res.json(authResponse(user));
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = { register, login, getMe };
