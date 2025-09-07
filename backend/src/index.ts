import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    // Keep the original extension or add .webm
    const ext = path.extname(file.originalname) || '.webm';
    cb(null, Date.now() + ext);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 25 * 1024 * 1024 }
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    console.log('Received file:', req.file);

    // OpenAI SDK expects a File-like object or ReadStream
    const audioStream = fs.createReadStream(req.file.path) as any;
    audioStream.name = req.file.filename; // Add name property for OpenAI SDK
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioStream,
      model: 'whisper-1',
      language: 'ru'
    });

    const translation = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a translator. Translate the following Russian text to Spanish. Provide only the translation, no explanations.'
        },
        {
          role: 'user',
          content: transcription.text
        }
      ],
      temperature: 0.3,
      max_tokens: 500
    });

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json({
      originalText: transcription.text,
      translatedText: translation.choices[0].message.content
    });

  } catch (error) {
    console.error('Error processing audio:', error);
    
    // Clean up files on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      error: 'Failed to process audio',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});