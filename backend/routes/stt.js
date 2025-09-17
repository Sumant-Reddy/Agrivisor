const express = require('express');
const multer = require('multer');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();

// Configure multer for audio uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/audio'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'stt-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'), false);
    }
  }
});

// Ensure upload directory exists
async function ensureUploadDir() {
  const uploadDir = path.join(__dirname, '../uploads/audio');
  try {
    await fs.access(uploadDir);
  } catch {
    await fs.mkdir(uploadDir, { recursive: true });
  }
}

// Speech to Text
router.post('/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Audio file is required'
      });
    }

    const { language = 'en' } = req.body;
    
    // Validate language
    const supportedLanguages = ['en', 'hi', 'te', 'ta'];
    if (!supportedLanguages.includes(language)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported language. Supported: en, hi, te, ta'
      });
    }

    // For now, we'll use a simple placeholder response
    // In production, you'd integrate with Whisper.cpp or a cloud STT service
    const transcription = await transcribeAudio(req.file.path, language);

    // Clean up uploaded file
    try {
      await fs.unlink(req.file.path);
    } catch (error) {
      console.error('Failed to delete uploaded file:', error.message);
    }

    res.json({
      success: true,
      data: {
        transcription,
        language,
        confidence: 0.95, // Placeholder confidence score
        duration: req.file.size / 16000, // Rough estimate
        processedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('STT error:', error.message);
    
    // Clean up uploaded file on error
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (cleanupError) {
        console.error('Failed to cleanup file:', cleanupError.message);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Failed to transcribe audio',
      error: error.message
    });
  }
});

// Batch transcription
router.post('/batch', upload.array('audio', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Audio files are required'
      });
    }

    const { language = 'en' } = req.body;
    const results = [];

    for (const file of req.files) {
      try {
        const transcription = await transcribeAudio(file.path, language);
        results.push({
          filename: file.originalname,
          success: true,
          data: {
            transcription,
            language,
            confidence: 0.95
          }
        });
      } catch (error) {
        results.push({
          filename: file.originalname,
          success: false,
          error: error.message
        });
      }

      // Clean up file
      try {
        await fs.unlink(file.path);
      } catch (cleanupError) {
        console.error('Failed to cleanup file:', cleanupError.message);
      }
    }

    res.json({
      success: true,
      data: {
        results,
        total: req.files.length,
        successful: results.filter(r => r.success).length
      }
    });

  } catch (error) {
    console.error('Batch STT error:', error.message);
    
    // Clean up all files on error
    if (req.files) {
      for (const file of req.files) {
        try {
          await fs.unlink(file.path);
        } catch (cleanupError) {
          console.error('Failed to cleanup file:', cleanupError.message);
        }
      }
    }

    res.status(500).json({
      success: false,
      message: 'Failed to process batch transcription',
      error: error.message
    });
  }
});

// Get supported languages
router.get('/languages', (req, res) => {
  res.json({
    success: true,
    data: {
      languages: [
        { code: 'en', name: 'English', nativeName: 'English' },
        { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
        { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
        { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' }
      ]
    }
  });
});

// Health check for STT service
router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'operational',
      supportedLanguages: ['en', 'hi', 'te', 'ta'],
      maxFileSize: '10MB',
      supportedFormats: ['mp3', 'wav', 'm4a', 'ogg']
    }
  });
});

// Helper function to transcribe audio
async function transcribeAudio(filePath, language) {
  try {
    // This is a placeholder implementation
    // In production, you would:
    // 1. Use Whisper.cpp for local processing
    // 2. Or integrate with cloud STT services like Google Cloud Speech-to-Text
    // 3. Or use HuggingFace's Whisper model
    
    // For now, return a mock transcription based on language
    const mockTranscriptions = {
      'en': 'This is a sample transcription in English. Please implement actual STT service.',
      'hi': 'यह हिंदी में एक नमूना ट्रांसक्रिप्शन है। कृपया वास्तविक STT सेवा लागू करें।',
      'te': 'ఇది తెలుగులో ఒక నమూనా ట్రాన్స్క్రిప్షన్. దయచేసి వాస్తవ STT సేవను అమలు చేయండి.',
      'ta': 'இது தமிழில் ஒரு மாதிரி படியெடுப்பு. தயவுசெய்து உண்மையான STT சேவையை செயல்படுத்தவும்.'
    };

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));

    return mockTranscriptions[language] || mockTranscriptions['en'];

  } catch (error) {
    console.error('Transcription error:', error.message);
    throw new Error('Failed to transcribe audio');
  }
}

// Real Whisper.cpp integration (commented out for free tier deployment)
/*
const { spawn } = require('child_process');

async function transcribeWithWhisper(filePath, language) {
  return new Promise((resolve, reject) => {
    const whisper = spawn('whisper', [
      filePath,
      '--language', language,
      '--model', 'base',
      '--output_format', 'json'
    ]);

    let output = '';
    let error = '';

    whisper.stdout.on('data', (data) => {
      output += data.toString();
    });

    whisper.stderr.on('data', (data) => {
      error += data.toString();
    });

    whisper.on('close', (code) => {
      if (code === 0) {
        try {
          const result = JSON.parse(output);
          resolve(result.text);
        } catch (parseError) {
          reject(new Error('Failed to parse Whisper output'));
        }
      } else {
        reject(new Error(`Whisper failed: ${error}`));
      }
    });
  });
}
*/

module.exports = router;
