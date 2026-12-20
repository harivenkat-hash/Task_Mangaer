const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 150 },
    subject: { type: String, required: [true, 'Subject is required'], trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    semester: { type: String, required: [true, 'Semester is required'], trim: true, maxlength: 20 },
    fileName: { type: String, required: true }, // original filename
    filePath: { type: String, required: true }, // stored location (server-generated name)
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.filePath; // never expose server paths to clients
        delete ret.__v;
        return ret;
      },
    },
  }
);

noteSchema.index({ title: 'text' });

module.exports = mongoose.model('Note', noteSchema);
