const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  validateRegister,
  validateLogin,
  validateNoteCreate,
  validateNoteUpdate,
} = require('../middleware/validateMiddleware');
const { verifyPdfSignature } = require('../middleware/uploadMiddleware');

const runValidator = (validator, body) => new Promise((resolve) => {
  const req = { body, file: null };
  validator(req, {}, (error) => resolve(error));
});

test('register validation accepts a valid student', async () => {
  const error = await runValidator(validateRegister, {
    name: 'Student One',
    email: 'student@example.com',
    password: 'Secure123',
  });
  assert.equal(error, undefined);
});

test('register validation rejects weak passwords', async () => {
  const error = await runValidator(validateRegister, {
    name: 'Student One',
    email: 'student@example.com',
    password: 'weak',
  });
  assert.equal(error.statusCode, 400);
  assert.match(error.message, /at least 8 characters/i);
});

test('login validation requires both fields', async () => {
  const error = await runValidator(validateLogin, { email: '', password: '' });
  assert.equal(error.statusCode, 400);
});

test('note create validation requires title, subject, and semester', async () => {
  const error = await runValidator(validateNoteCreate, {
    title: '',
    subject: 'DBMS',
    semester: '4',
  });
  assert.equal(error.statusCode, 400);
  assert.match(error.message, /title is required/i);
});

test('note update validation rejects blank fields', async () => {
  const error = await runValidator(validateNoteUpdate, { title: '   ' });
  assert.equal(error.statusCode, 400);
  assert.match(error.message, /cannot be empty/i);
});

test('PDF signature validation detects valid and invalid content', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'notenest-'));
  const validPath = path.join(dir, 'valid.pdf');
  const invalidPath = path.join(dir, 'invalid.pdf');
  fs.writeFileSync(validPath, '%PDF-1.7 test');
  fs.writeFileSync(invalidPath, 'not a PDF');

  assert.equal(verifyPdfSignature(validPath), true);
  assert.equal(verifyPdfSignature(invalidPath), false);

  fs.rmSync(dir, { recursive: true, force: true });
});
