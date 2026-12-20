const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { HttpError } = require('./errorMiddleware');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  // safe server-generated name; the original name is kept only in MongoDB
  filename: (_req, _file, cb) => cb(null, `${crypto.randomBytes(16).toString('hex')}.pdf`),
});

const fileFilter = (_req, file, cb) => {
  const isPdfExt = path.extname(file.originalname).toLowerCase() === '.pdf';
  const isPdfMime = file.mimetype === 'application/pdf';
  if (!isPdfExt || !isPdfMime) return cb(new HttpError(400, 'Only PDF files are allowed'));
  cb(null, true);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: MAX_SIZE, files: 1 } });

// Checks the real file signature (%PDF) after saving, since MIME/extension can be spoofed.
const verifyPdfSignature = (filePath) => {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(5);
    fs.readSync(fd, buf, 0, 5, 0);
    return buf.toString('ascii') === '%PDF-';
  } finally {
    fs.closeSync(fd);
  }
};

const removeFile = (filePath) => {
  if (filePath) fs.unlink(filePath, () => {});
};

module.exports = { upload, UPLOAD_DIR, verifyPdfSignature, removeFile };
