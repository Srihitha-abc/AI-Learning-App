import Document from '../models/Document.js';
import { callAI } from '../utils/aiHelper.js';
import fs from 'fs';
import path from 'path';

export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { originalname, mimetype, size, path: filePath } = req.file;
    const fileType = mimetype.includes('pdf') ? 'pdf'
      : mimetype.includes('presentation') ? 'ppt'
      : mimetype.includes('word') ? 'doc'
      : 'txt';

    let content = '';
    if (fileType === 'txt') {
      content = fs.readFileSync(filePath, 'utf-8');
    } else {
      content = `[Content of ${originalname} - extracted text would appear here for AI processing]`;
    }

    const document = await Document.create({
      user: req.user.id,
      title: req.body.title || originalname,
      fileName: originalname,
      fileType,
      fileSize: size,
      filePath,
      content,
    });

    res.status(201).json(document);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Upload error' });
  }
};

export const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ user: req.user.id, isActive: true })
      .sort({ createdAt: -1 });
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getDocumentById = async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    res.json(doc);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const summarizeDocument = async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const prompt = `Summarize the following document "${doc.fileName}" and extract key points:\n\n${doc.content}\n\nProvide:\n1. A concise summary\n2. Key points as a numbered list\n3. Important concepts`;

    const response = await callAI(prompt);
    doc.summary = response;
    await doc.save();

    res.json({ summary: response });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Summarization error' });
  }
};

export const askDocumentQuestion = async (req, res) => {
  try {
    const { question } = req.body;
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const prompt = `Based on the following document "${doc.fileName}":\n\n${doc.content}\n\nAnswer this question: ${question}\n\nProvide a clear, helpful answer based on the document content.`;

    const answer = await callAI(prompt);
    doc.questionsAsked.push({ question, answer, timestamp: new Date() });
    await doc.save();

    res.json({ answer });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error answering question' });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    if (doc.filePath && fs.existsSync(doc.filePath)) {
      fs.unlinkSync(doc.filePath);
    }
    res.json({ message: 'Document deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
