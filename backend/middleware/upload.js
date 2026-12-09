const multer = require('multer');
const path = require('path');

// Memory storage keeps files in RAM buffer so raw files are immediately processed and not stored permanently
const storage = multer.memoryStorage();

const resumeFileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.docx', '.doc'];
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedMimeTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
  ];

  if (allowedExtensions.includes(ext) || allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Please upload a PDF or Word document (.docx, .doc).'), false);
  }
};

const audioFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('audio/') || file.mimetype.includes('webm') || file.mimetype.includes('ogg') || file.mimetype.includes('wav') || file.mimetype.includes('mp4')) {
    cb(null, true);
  } else {
    cb(new Error('Invalid audio format. Please provide a supported audio/webm recording.'), false);
  }
};

const uploadResume = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: resumeFileFilter,
});

const uploadAudio = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max
  fileFilter: audioFileFilter,
});

module.exports = {
  uploadResume,
  uploadAudio,
};

