import React, { useState, useEffect } from 'react';
import { History, Trash2, ChevronRight } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HistoryList = ({ onSelectScan }) => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScans();
  }, []);

  const loadScans = async () => {
    try {
      const response = await axios.get(`${API}/scans`);
      setScans(response.data);
    } catch (error) {
      console.error('Failed to load scans:', error);
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (scanId, event) => {
    event.stopPropagation();
    
    if (window.confirm('Are you sure you want to delete this scan?')) {
      try {
        await axios.delete(`${API}/scans/${scanId}`);
        setScans(scans.filter(s => s.id !== scanId));
        toast.success('Scan deleted');
      } catch (error) {
        console.error('Failed to delete scan:', error);
        toast.error('Failed to delete scan');
      }
    }
  };

  const truncateText = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6" data-testid="history-list">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl md:text-5xl font-heading font-extrabold tracking-tight">History</h1>
        <p className="text-lg text-zinc-700">View your previously scanned texts</p>
      </div>

      {scans.length === 0 ? (
        <div className="bg-white border-2 border-black rounded-2xl p-12 shadow-brutal-lg text-center" data-testid="empty-history">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-secondary rounded-full border-2 border-black mb-4">
            <History className="w-10 h-10" strokeWidth={2.5} />
          </div>
          <h3 className="text-2xl font-heading font-bold mb-2">No scans yet</h3>
          <p className="text-base text-zinc-600">Start scanning text to build your history</p>
        </div>
      ) : (
        <div className="space-y-4">
          {scans.map((scan) => (
            <div
              key={scan.id}
              onClick={() => onSelectScan(scan)}
              className="bg-white border-2 border-black rounded-2xl p-6 shadow-brutal hover:-translate-y-1 hover:shadow-brutal-xl transition-all cursor-pointer"
              data-testid={`history-item-${scan.id}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-10 h-10 bg-accent rounded-lg border-2 border-black flex items-center justify-center flex-shrink-0">
                      <History className="w-5 h-5" strokeWidth={2.5} />
                    </div>
                    <div className="text-sm text-zinc-600">
                      {new Date(scan.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <p className="text-base font-medium text-zinc-800 line-clamp-2">
                    {truncateText(scan.extracted_text)}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={(e) => handleDelete(scan.id, e)}
                    className="w-12 h-12 rounded-lg border-2 border-black bg-white hover:bg-red-50 flex items-center justify-center"
                    data-testid={`delete-scan-${scan.id}`}
                    aria-label="Delete scan"
                  >
                    <Trash2 className="w-5 h-5 text-destructive" strokeWidth={2.5} />
                  </button>
                  <ChevronRight className="w-6 h-6" strokeWidth={2.5} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryList;