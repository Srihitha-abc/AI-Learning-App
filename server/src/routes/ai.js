import express from 'express';
import { tutorChat, getChatHistory, getChatById, deleteChat, generateQuiz, codingHelp, summarizeDocument, generateFlashcardsFromTopic } from '../controllers/aiController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/tutor', auth, tutorChat);
router.get('/chats', auth, getChatHistory);
router.get('/chats/:id', auth, getChatById);
router.delete('/chats/:id', auth, deleteChat);
router.post('/generate-quiz', auth, generateQuiz);
router.post('/coding-help', auth, codingHelp);
router.post('/summarize-document', auth, summarizeDocument);
router.post('/generate-flashcards', auth, generateFlashcardsFromTopic);

export default router;
