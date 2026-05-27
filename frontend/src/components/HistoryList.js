import React, { useState, useEffect } from 'react';
import { Trash2, ChevronRight, History as HistoryIcon } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HistoryList = ({ onSelectScan }) => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get(`${API}/scans`);
        setScans(response.data);
      } catch (err) {
        console.error('Failed to load scans:', err);
        toast.error('Could not load history');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleDelete = async (scanId, event) => {
    event.stopPropagation();
    if (!window.confirm('Delete this scan?')) return;
    try {
      await axios.delete(`${API}/scans/${scanId}`);
      setScans((prev) => prev.filter((s) => s.id !== scanId));
      toast.success('Scan deleted');
    } catch (err) {
      console.error('Failed to delete scan:', err);
      toast.error('Could not delete scan');
    }
  };

  const truncate = (text, n = 110) => (text.length <= n ? text : text.slice(0, n) + '…');

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24" data-testid="history-loading">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="history-list">
      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">History</h2>
        <p className="text-base text-muted-foreground">{scans.length} scans saved</p>
      </div>

      {scans.length === 0 ? (
        <div
          className="rounded-2xl bg-card border border-border p-10 text-center"
          data-testid="empty-history"
        >
          <div className="w-12 h-12 rounded-xl bg-accent/15 text-accent flex items-center justify-center mx-auto mb-3">
            <HistoryIcon className="w-6 h-6" strokeWidth={2} />
          </div>
          <h3 className="text-lg font-semibold mb-1">No scans yet</h3>
          <p className="text-sm text-muted-foreground">Capture text to build your history</p>
        </div>
      ) : (
        <ul className="space-y-2" role="list">
          {scans.map((scan) => (
            <li key={scan.id}>
              <div
                onClick={() => onSelectScan(scan)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectScan(scan);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Open scan from ${new Date(scan.timestamp).toLocaleString()}`}
                className="cursor-pointer rounded-xl bg-card border border-border p-4 hover:bg-popover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors duration-150 flex items-start gap-3 group"
                data-testid={`history-item-${scan.id}`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">
                    {new Date(scan.timestamp).toLocaleString()}
                  </p>
                  <p className="text-base text-foreground leading-snug line-clamp-2">
                    {truncate(scan.extracted_text)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => handleDelete(scan.id, e)}
                    className="w-9 h-9 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex items-center justify-center"
                    aria-label="Delete scan"
                    data-testid={`delete-scan-${scan.id}`}
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={2} />
                  </button>
                  <ChevronRight
                    className="w-5 h-5 text-muted-foreground group-hover:text-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default HistoryList;
