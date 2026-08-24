import express from 'express';
import { uploadDocument, getDocuments, getDocumentById, summarizeDocument, askDocumentQuestion, deleteDocument } from '../controllers/documentController.js';
import auth from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.ppt', '.pptx', '.txt', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('File type not allowed'), false);
  },
});

const router = express.Router();

router.post('/upload', auth, upload.single('file'), uploadDocument);
router.get('/', auth, getDocuments);
router.get('/:id', auth, getDocumentById);
router.post('/:id/summarize', auth, summarizeDocument);
router.post('/:id/ask', auth, askDocumentQuestion);
router.delete('/:id', auth, deleteDocument);

export default router;
