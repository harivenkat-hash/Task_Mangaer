const { HttpError } = require('./errorMiddleware');
const { removeFile } = require('./uploadMiddleware');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v) => (typeof v === 'string' ? v.trim() : '');

// Password policy: at least 8 characters, with a letter and a number.
const passwordProblem = (pw) => {
  if (typeof pw !== 'string' || pw.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Password must contain a letter and a number';
  return null;
};

const validateRegister = (req, _res, next) => {
  const { name, email, password } = req.body || {};
  if (!str(name)) return next(new HttpError(400, 'Name is required'));
  if (!EMAIL_RE.test(str(email))) return next(new HttpError(400, 'A valid email is required'));
  const problem = passwordProblem(password);
  if (problem) return next(new HttpError(400, problem));
  next();
};

const validateLogin = (req, _res, next) => {
  const { email, password } = req.body || {};
  if (!str(email) || !password) return next(new HttpError(400, 'Email and password are required'));
  next();
};

// For create, title/subject/semester are required. For update, they are optional but cannot be blank.
const noteValidator = ({ requireAll }) => (req, _res, next) => {
  const fail = (msg) => {
    removeFile(req.file && req.file.path); // do not keep orphaned uploads
    return next(new HttpError(400, msg));
  };
  const body = req.body || {};
  for (const field of ['title', 'subject', 'semester']) {
    const present = body[field] !== undefined;
    if (requireAll && !str(body[field])) return fail(`${field[0].toUpperCase() + field.slice(1)} is required`);
    if (!requireAll && present && !str(body[field])) return fail(`${field} cannot be empty`);
  }
  if (body.title && str(body.title).length > 150) return fail('Title is too long (max 150 characters)');
  if (body.description && String(body.description).length > 1000) return fail('Description is too long (max 1000 characters)');
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateNoteCreate: noteValidator({ requireAll: true }),
  validateNoteUpdate: noteValidator({ requireAll: false }),
};
