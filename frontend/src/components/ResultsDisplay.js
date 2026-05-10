import React, { useState } from 'react';
import { Volume2, Copy, Check, ArrowLeft, Download } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { useAccessibility } from '../contexts/AccessibilityContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ResultsDisplay = ({ scan, onBack }) => {
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const { fontSize, ttsVoice, ttsSpeed } = useAccessibility();

  const handleTextToSpeech = async () => {
    try {
      setPlaying(true);
      const response = await axios.post(`${API}/text-to-speech`, {
        text: scan.extracted_text,
        voice: ttsVoice,
        speed: ttsSpeed
      }, {
        responseType: 'blob'
      });

      const url = URL.createObjectURL(response.data);
      setAudioUrl(url);
      
      const audio = new Audio(url);
      audio.play();
      
      audio.onended = () => {
        setPlaying(false);
      };
      
      toast.success('Playing audio');
    } catch (error) {
      console.error('TTS error:', error);
      toast.error('Failed to generate audio');
      setPlaying(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(scan.extracted_text);
    setCopied(true);
    toast.success('Text copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([scan.extracted_text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `scan-${new Date().getTime()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('Text downloaded!');
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6" data-testid="results-display">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="h-12 px-6 rounded-lg font-bold bg-white text-black border-2 border-black hover:bg-zinc-100 shadow-brutal-sm active:translate-y-1 active:shadow-none flex items-center gap-2"
          data-testid="back-btn"
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={2.5} />
          Back
        </button>
      </div>

      {/* Results Card */}
      <div className="bg-white border-2 border-black rounded-2xl p-8 shadow-brutal-lg" data-testid="extracted-text-card">
        <div className="space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-heading font-extrabold mb-2">Extracted Text</h2>
              <p className="text-base text-zinc-600">
                {new Date(scan.timestamp).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Text Content */}
          <div className="p-6 bg-secondary border-2 border-black rounded-xl">
            <p 
              className={`whitespace-pre-wrap leading-relaxed font-medium text-size-${fontSize}`}
              data-testid="extracted-text"
            >
              {scan.extracted_text}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={handleTextToSpeech}
              disabled={playing}
              className="h-14 px-6 rounded-xl text-base font-bold bg-black text-white border-2 border-black hover:bg-zinc-800 shadow-brutal active:translate-y-1 active:shadow-brutal-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              data-testid="play-audio-btn"
            >
              <Volume2 className={`w-5 h-5 ${playing ? 'animate-pulse' : ''}`} strokeWidth={2.5} />
              {playing ? 'Playing...' : 'Play Audio'}
            </button>

            <button
              onClick={handleCopy}
              className="h-14 px-6 rounded-xl text-base font-bold bg-white text-black border-2 border-black hover:bg-zinc-100 shadow-brutal active:translate-y-1 active:shadow-brutal-sm flex items-center justify-center gap-2"
              data-testid="copy-text-btn"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5" strokeWidth={2.5} />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" strokeWidth={2.5} />
                  Copy Text
                </>
              )}
            </button>

            <button
              onClick={handleDownload}
              className="h-14 px-6 rounded-xl text-base font-bold bg-white text-black border-2 border-black hover:bg-zinc-100 shadow-brutal active:translate-y-1 active:shadow-brutal-sm flex items-center justify-center gap-2"
              data-testid="download-text-btn"
            >
              <Download className="w-5 h-5" strokeWidth={2.5} />
              Download
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsDisplay;