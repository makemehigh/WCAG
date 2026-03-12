import React, { useState, useRef } from 'react';
import { Camera, Upload, Scan, Loader2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Scanner = ({ onScanComplete }) => {
  const [scanning, setScanning] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      processImage(file);
    }
  };

  const processImage = async (file) => {
    try {
      setScanning(true);
      
      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result.split(',')[1];
        setSelectedImage(reader.result);
        
        try {
          // Send to backend for OCR
          const response = await axios.post(`${API}/scan`, {
            image_base64: base64String,
            settings: {}
          });
          
          toast.success('Text extracted successfully!');
          onScanComplete(response.data);
        } catch (error) {
          console.error('Scan error:', error);
          toast.error('Failed to extract text. Please try again.');
        } finally {
          setScanning(false);
          setSelectedImage(null);
        }
      };
      
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error processing image:', error);
      toast.error('Failed to process image');
      setScanning(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6" data-testid="scanner-container">
      {/* Scanner Card */}
      <div className="bg-white border-2 border-black rounded-2xl p-8 shadow-brutal-lg card-brutal">
        <div className="text-center space-y-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-accent rounded-full border-2 border-black">
            <Scan className="w-10 h-10" strokeWidth={2.5} />
          </div>
          
          <div>
            <h2 className="text-3xl font-heading font-extrabold mb-2">Scan Text</h2>
            <p className="text-lg text-zinc-700">Choose how you want to capture text</p>
          </div>

          {selectedImage && (
            <div className="scanner-container">
              <img src={selectedImage} alt="Selected" className="camera-preview" />
              {scanning && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl flex items-center justify-center">
                  <div className="text-center text-white">
                    <Loader2 className="w-12 h-12 animate-spin mx-auto mb-2" />
                    <p className="text-lg font-bold">Extracting text...</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => cameraInputRef.current?.click()}
              disabled={scanning}
              className="h-16 px-6 rounded-xl text-lg font-bold bg-black text-white border-2 border-black hover:bg-zinc-800 shadow-brutal active:translate-y-1 active:shadow-brutal-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              data-testid="camera-capture-btn"
            >
              <Camera className="w-6 h-6" strokeWidth={2.5} />
              Take Photo
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={scanning}
              className="h-16 px-6 rounded-xl text-lg font-bold bg-white text-black border-2 border-black hover:bg-zinc-100 shadow-brutal active:translate-y-1 active:shadow-brutal-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              data-testid="upload-file-btn"
            >
              <Upload className="w-6 h-6" strokeWidth={2.5} />
              Upload Image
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
      </div>

      {/* Info Card */}
      <div className="bg-accent border-2 border-black rounded-2xl p-6 shadow-brutal">
        <h3 className="text-xl font-heading font-bold mb-3">How it works</h3>
        <ul className="space-y-2 text-base">
          <li className="flex items-start gap-2">
            <span className="font-bold">1.</span>
            <span>Capture or upload an image containing text</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold">2.</span>
            <span>Our AI extracts all visible text accurately</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold">3.</span>
            <span>Listen to the text or read with accessibility features</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Scanner;