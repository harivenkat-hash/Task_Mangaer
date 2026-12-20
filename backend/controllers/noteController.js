const path = require('path');
const fs = require('fs');
const Note = require('../models/Note');
const asyncHandler = require('../utils/asyncHandler');
const { HttpError } = require('../middleware/errorMiddleware');
const { UPLOAD_DIR, verifyPdfSignature, removeFile } = require('../middleware/uploadMiddleware');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const absPath = (note) => path.join(UPLOAD_DIR, path.basename(note.filePath));

const findOwnedNote = async (req) => {
  const note = await Note.findById(req.params.id);
  if (!note) throw new HttpError(404, 'Note not found');
  if (note.uploadedBy.toString() !== req.user._id.toString()) {
    throw new HttpError(403, 'You are not allowed to modify this note');
  }
  return note;
};

// POST /api/notes
const createNote = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'PDF file is required');

  if (!verifyPdfSignature(req.file.path)) {
    removeFile(req.file.path);
    throw new HttpError(400, 'Uploaded file is not a valid PDF');
  }

  try {
    const note = await Note.create({
      title: req.body.title,
      subject: req.body.subject,
      description: req.body.description || '',
      semester: req.body.semester,
      fileName: req.file.originalname,
      filePath: path.join('uploads', req.file.filename),
      uploadedBy: req.user._id,
    });
    await note.populate('uploadedBy', 'name');
    res.status(201).json({ success: true, note });
  } catch (err) {
    removeFile(req.file.path); // keep disk and DB consistent
    throw err;
  }
});

// GET /api/notes?search=&subject=&semester=
const getNotes = asyncHandler(async (req, res) => {
  const filter = {};
  const { search, subject, semester } = req.query;

  if (typeof search === 'string' && search.trim()) {
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }
  if (typeof subject === 'string' && subject.trim()) {
    filter.subject = { $regex: `^${escapeRegex(subject.trim())}$`, $options: 'i' };
  }
  if (typeof semester === 'string' && semester.trim()) {
    filter.semester = semester.trim();
  }

  const notes = await Note.find(filter).sort({ createdAt: -1 }).populate('uploadedBy', 'name');
  res.json({ success: true, count: notes.length, notes });
});

// GET /api/notes/my-uploads
const getMyUploads = asyncHandler(async (req, res) => {
  const notes = await Note.find({ uploadedBy: req.user._id })
    .sort({ createdAt: -1 })
    .populate('uploadedBy', 'name');
  res.json({ success: true, count: notes.length, notes });
});

// GET /api/notes/:id
const getNoteById = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id).populate('uploadedBy', 'name');
  if (!note) throw new HttpError(404, 'Note not found');
  res.json({ success: true, note });
});

// PUT /api/notes/:id  (owner only; metadata only, not the file)
const updateNote = asyncHandler(async (req, res) => {
  const note = await findOwnedNote(req);
  for (const field of ['title', 'subject', 'description', 'semester']) {
    if (req.body[field] !== undefined) note[field] = req.body[field];
  }
  await note.save();
  await note.populate('uploadedBy', 'name');
  res.json({ success: true, note });
});

// DELETE /api/notes/:id  (owner only)
const deleteNote = asyncHandler(async (req, res) => {
  const note = await findOwnedNote(req);
  await note.deleteOne();
  removeFile(absPath(note));
  res.json({ success: true, message: 'Note deleted' });
});

// GET /api/notes/:id/download  (add ?inline=true to view in the browser)
const downloadNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);
  if (!note) throw new HttpError(404, 'Note not found');

  const file = absPath(note);
  if (!fs.existsSync(file)) throw new HttpError(404, 'File is no longer available on the server');

  if (req.query.inline === 'true') {
    return res.sendFile(file, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(note.fileName)}`,
      },
    });
  }
  res.download(file, note.fileName);
});

module.exports = { createNote, getNotes, getMyUploads, getNoteById, updateNote, deleteNote, downloadNote };
