const express = require('express');
const gTTS = require('gtts');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();

// Cache for TTS audio files
const ttsCache = new Map();
const AUDIO_CACHE_DIR = path.join(__dirname, '../cache/audio');

// Ensure cache directory exists
async function ensureCacheDir() {
  try {
    await fs.access(AUDIO_CACHE_DIR);
  } catch {
    await fs.mkdir(AUDIO_CACHE_DIR, { recursive: true });
  }
}

// Text to Speech
router.post('/synthesize', async (req, res) => {
  try {
    const { text, language = 'en', slow = false } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Text is required'
      });
    }

    // Validate language
    const supportedLanguages = {
      'en': 'en',
      'hi': 'hi',
      'te': 'te',
      'ta': 'ta'
    };

    const langCode = supportedLanguages[language] || 'en';

    // Create cache key
    const cacheKey = `${text.substring(0, 50)}_${langCode}_${slow}`;
    
    // Check cache
    if (ttsCache.has(cacheKey)) {
      const cachedAudio = ttsCache.get(cacheKey);
      return res.json({
        success: true,
        data: {
          audioUrl: cachedAudio.url,
          text,
          language: langCode,
          cached: true
        }
      });
    }

    await ensureCacheDir();

    // Generate unique filename
    const filename = `tts_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.mp3`;
    const filepath = path.join(AUDIO_CACHE_DIR, filename);

    // Generate speech
    const gtts = new gTTS(text, langCode, slow);
    
    await new Promise((resolve, reject) => {
      gtts.save(filepath, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Read the generated audio file
    const audioBuffer = await fs.readFile(filepath);
    const base64Audio = audioBuffer.toString('base64');

    // Cache the result
    const audioUrl = `/api/tts/audio/${filename}`;
    ttsCache.set(cacheKey, {
      url: audioUrl,
      filepath,
      timestamp: Date.now()
    });

    // Clean up old cache entries (keep last 100)
    if (ttsCache.size > 100) {
      const entries = Array.from(ttsCache.entries());
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      const toDelete = entries.slice(0, entries.length - 100);
      toDelete.forEach(([key]) => ttsCache.delete(key));
    }

    res.json({
      success: true,
      data: {
        audioUrl,
        base64Audio,
        text,
        language: langCode,
        cached: false
      }
    });

  } catch (error) {
    console.error('TTS error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to synthesize speech',
      error: error.message
    });
  }
});

// Serve cached audio files
router.get('/audio/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    
    // Security check - only allow .mp3 files
    if (!filename.endsWith('.mp3')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file type'
      });
    }

    const filepath = path.join(AUDIO_CACHE_DIR, filename);
    
    try {
      const audioBuffer = await fs.readFile(filepath);
      
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', audioBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
      
      res.send(audioBuffer);
    } catch (fileError) {
      res.status(404).json({
        success: false,
        message: 'Audio file not found'
      });
    }

  } catch (error) {
    console.error('Audio serve error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to serve audio file',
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

// Batch TTS for multiple texts
router.post('/batch', async (req, res) => {
  try {
    const { texts, language = 'en', slow = false } = req.body;

    if (!texts || !Array.isArray(texts) || texts.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Texts array is required'
      });
    }

    if (texts.length > 10) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 10 texts allowed per batch'
      });
    }

    const results = [];
    
    for (const text of texts) {
      try {
        const response = await synthesizeText(text, language, slow);
        results.push({
          text,
          success: true,
          data: response
        });
      } catch (error) {
        results.push({
          text,
          success: false,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      data: {
        results,
        total: texts.length,
        successful: results.filter(r => r.success).length
      }
    });

  } catch (error) {
    console.error('Batch TTS error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to process batch TTS',
      error: error.message
    });
  }
});

// Helper function to synthesize text
async function synthesizeText(text, language, slow) {
  const supportedLanguages = {
    'en': 'en',
    'hi': 'hi',
    'te': 'te',
    'ta': 'ta'
  };

  const langCode = supportedLanguages[language] || 'en';
  const cacheKey = `${text.substring(0, 50)}_${langCode}_${slow}`;
  
  if (ttsCache.has(cacheKey)) {
    return {
      audioUrl: ttsCache.get(cacheKey).url,
      cached: true
    };
  }

  await ensureCacheDir();
  const filename = `tts_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.mp3`;
  const filepath = path.join(AUDIO_CACHE_DIR, filename);

  const gtts = new gTTS(text, langCode, slow);
  
  await new Promise((resolve, reject) => {
    gtts.save(filepath, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

  const audioUrl = `/api/tts/audio/${filename}`;
  ttsCache.set(cacheKey, {
    url: audioUrl,
    filepath,
    timestamp: Date.now()
  });

  return {
    audioUrl,
    cached: false
  };
}

// Clean up old audio files (call this periodically)
router.post('/cleanup', async (req, res) => {
  try {
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    const now = Date.now();
    let deletedCount = 0;

    // Clean up cache entries
    for (const [key, value] of ttsCache.entries()) {
      if (now - value.timestamp > maxAge) {
        try {
          await fs.unlink(value.filepath);
          ttsCache.delete(key);
          deletedCount++;
        } catch (error) {
          console.error('Failed to delete file:', value.filepath, error.message);
        }
      }
    }

    res.json({
      success: true,
      data: {
        deletedFiles: deletedCount,
        remainingCache: ttsCache.size
      }
    });

  } catch (error) {
    console.error('Cleanup error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to cleanup audio files',
      error: error.message
    });
  }
});

module.exports = router;
