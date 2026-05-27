import React, { useState, useEffect } from 'react';
import { Trash2, ChevronRight, History as HistoryIcon } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const formatRelative = (iso) => {
  const date = new Date(iso);
  const diffMin = Math.round((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffMin < 1440) return `${Math.floor(diffMin / 60)}h ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const HistoryList = ({ onSelectScan }) => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(`${API}/scans`);
        setScans(data);
      } catch (err) {
        console.error('Failed to load scans:', err);
        toast.error("Couldn't load history");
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
      toast.success('Deleted');
    } catch (err) {
      console.error('Failed to delete scan:', err);
      toast.error("Couldn't delete");
    }
  };

  const truncate = (text, n = 120) => (text.length <= n ? text : text.slice(0, n).trim() + '…');

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24" data-testid="history-loading">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="history-list">
      <div className="space-y-1.5 px-1">
        <h2 className="text-[26px] font-bold tracking-tight">Recent scans</h2>
        <p className="text-[14px] text-muted-foreground">
          {scans.length === 0 ? 'Nothing yet.' : `${scans.length} ${scans.length === 1 ? 'scan' : 'scans'}`}
        </p>
      </div>

      {scans.length === 0 ? (
        <div
          className="rounded-2xl bg-card border border-border p-10 text-center"
          data-testid="empty-history"
        >
          <div className="w-11 h-11 rounded-xl bg-accent/10 text-accent flex items-center justify-center mx-auto mb-4">
            <HistoryIcon className="w-5 h-5" strokeWidth={1.85} />
          </div>
          <p className="text-[15px] font-semibold mb-1">No scans yet</p>
          <p className="text-[13px] text-muted-foreground">Your captured text will appear here.</p>
        </div>
      ) : (
        <ul className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden" role="list">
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
                aria-label={`Open scan from ${formatRelative(scan.timestamp)}`}
                className="cursor-pointer px-4 py-3.5 hover:bg-popover/60 focus-visible:outline-none focus-visible:bg-popover/60 transition-colors duration-150 flex items-start gap-3 group"
                data-testid={`history-item-${scan.id}`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1 font-medium">
                    {formatRelative(scan.timestamp)}
                  </p>
                  <p className="text-[14px] text-foreground leading-snug line-clamp-2">
                    {truncate(scan.extracted_text)}
                  </p>
                </div>
                <div className="flex items-center gap-0.5 -mr-1">
                  <button
                    onClick={(e) => handleDelete(scan.id, e)}
                    className="w-8 h-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150"
                    aria-label="Delete scan"
                    data-testid={`delete-scan-${scan.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                  <ChevronRight
                    className="w-4 h-4 text-muted-foreground/60 group-hover:text-foreground"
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
