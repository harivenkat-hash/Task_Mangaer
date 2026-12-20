const router = require('express').Router();
const c = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { validateNoteCreate, validateNoteUpdate } = require('../middleware/validateMiddleware');

router.use(protect); // every notes route requires login

router.route('/')
  .get(c.getNotes)
  .post(upload.single('file'), validateNoteCreate, c.createNote);

// must come before '/:id'
router.get('/my-uploads', c.getMyUploads);

router.route('/:id')
  .get(c.getNoteById)
  .put(validateNoteUpdate, c.updateNote)
  .delete(c.deleteNote);

router.get('/:id/download', c.downloadNote);

module.exports = router;
