'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MicrophoneIcon, 
  SpeakerWaveIcon,
  XMarkIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import { api } from '../lib/api';

export default function VoiceInterface({ onTranscript, onResponse }) {
  const { t } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if speech recognition is supported
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setIsSupported(true);
    }
  }, []);

  const startListening = () => {
    if (!isSupported) {
      setError(t('voice.notSupported'));
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setError('');
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('');
      
      setTranscript(transcript);
      onTranscript?.(transcript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError(t('voice.error'));
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (transcript) {
        processVoiceInput(transcript);
      }
    };

    recognition.start();
  };

  const stopListening = () => {
    setIsListening(false);
  };

  const processVoiceInput = async (text) => {
    try {
      // Send to backend for processing
      const response = await api.post('/stt/transcribe', {
        text: text,
        language: 'en'
      });

      if (response.data.success) {
        const processedResponse = response.data.data.transcription;
        setResponse(processedResponse);
        onResponse?.(processedResponse);
        
        // Speak the response
        speakText(processedResponse);
      }
    } catch (error) {
      console.error('Error processing voice input:', error);
      setError(t('voice.error'));
    }
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const clearTranscript = () => {
    setTranscript('');
    setResponse('');
    setError('');
  };

  return (
    <div className="relative">
      {/* Voice Button */}
      <div className="flex items-center space-x-2">
        <button
          onClick={isListening ? stopListening : startListening}
          disabled={!isSupported}
          className={`p-3 rounded-full transition-all duration-200 ${
            isListening 
              ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
              : 'bg-white hover:bg-gray-50 text-gray-700 shadow-md'
          } ${!isSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <MicrophoneIcon className="h-6 w-6" />
        </button>
        
        {isSpeaking && (
          <button
            onClick={stopSpeaking}
            className="p-3 rounded-full bg-blue-500 hover:bg-blue-600 text-white transition-colors duration-200"
          >
            <SpeakerWaveIcon className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Voice Panel */}
      <AnimatePresence>
        {(transcript || response || error) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900">Voice Assistant</h3>
              <button
                onClick={clearTranscript}
                className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
                {error}
              </div>
            )}

            {transcript && (
              <div className="mb-3">
                <div className="text-xs text-gray-500 mb-1">You said:</div>
                <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                  {transcript}
                </div>
              </div>
            )}

            {response && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Response:</div>
                <div className="text-sm text-gray-700 bg-blue-50 p-2 rounded">
                  {response}
                </div>
              </div>
            )}

            {isListening && (
              <div className="mt-3 flex items-center text-blue-600 text-sm">
                <div className="animate-pulse mr-2">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                </div>
                {t('voice.listening')}
              </div>
            )}

            {isSpeaking && (
              <div className="mt-3 flex items-center text-green-600 text-sm">
                <div className="animate-pulse mr-2">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                </div>
                Speaking...
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Speech Recognition API is available in modern browsers
