import React, { useState, useRef } from 'react';
import { Camera, Upload, Loader2, ScanLine } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Scanner = ({ onScanComplete }) => {
  const [scanning, setScanning] = useState(false);
  const [previewSrc, setPreviewSrc] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) processImage(file);
    event.target.value = '';
  };

  const processImage = async (file) => {
    setScanning(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result.split(',')[1];
      setPreviewSrc(reader.result);
      try {
        const response = await axios.post(`${API}/scan`, {
          image_base64: base64String,
          settings: {},
        });
        toast.success('Text extracted');
        onScanComplete(response.data);
      } catch (err) {
        console.error('Scan error:', err);
        toast.error('Could not extract text. Try again.');
      } finally {
        setScanning(false);
        setPreviewSrc(null);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8" data-testid="scanner-container">
      {/* Title block */}
      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight" data-testid="scanner-title">
          Scan text
        </h2>
        <p className="text-base text-muted-foreground" data-testid="scanner-subtitle">
          Point your camera at any printed text — we'll read it for you.
        </p>
      </div>

      {/* Focus frame */}
      <div className="scan-frame" data-testid="scan-frame">
        <span className="corner-tr" aria-hidden="true" />
        <span className="corner-bl" aria-hidden="true" />

        {previewSrc ? (
          <img
            src={previewSrc}
            alt="Captured"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <ScanLine className="w-10 h-10 text-accent al-pulse" strokeWidth={1.75} aria-hidden="true" />
            <p className="text-base font-medium" data-testid="scanner-guidance">
              Point camera at text
            </p>
          </div>
        )}

        {scanning && (
          <>
            <span className="scan-sweep" aria-hidden="true" />
            <div className="absolute inset-0 bg-background/70 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 text-accent animate-spin" />
              <p className="text-sm font-medium text-foreground" data-testid="scanning-status">
                Reading text…
              </p>
            </div>
          </>
        )}
      </div>

      {/* Primary actions */}
      <div className="grid grid-cols-2 gap-3" role="group" aria-label="Capture options">
        <button
          onClick={() => cameraInputRef.current?.click()}
          disabled={scanning}
          className="h-14 rounded-xl bg-accent text-accent-foreground font-semibold flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          data-testid="camera-capture-btn"
        >
          <Camera className="w-5 h-5" strokeWidth={2.25} />
          Take photo
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={scanning}
          className="h-14 rounded-xl bg-card text-foreground font-semibold border border-border flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-popover disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          data-testid="upload-file-btn"
        >
          <Upload className="w-5 h-5" strokeWidth={2.25} />
          Upload
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        data-testid="file-input"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
        data-testid="camera-input"
      />
    </div>
  );
};

export default Scanner;
