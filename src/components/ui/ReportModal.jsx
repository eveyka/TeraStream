import React, { useState } from 'react';
import { X, Flag, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';

const ReportModal = ({ isOpen, onClose, onSubmit, videoTitle = "" }) => {
  const [selectedReason, setSelectedReason] = useState('spam');
  const [customReason, setCustomReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const finalReason = selectedReason === 'other' ? customReason.trim() : selectedReason;
      if (selectedReason === 'other' && !finalReason) {
        throw new Error('Please specify a reason for reporting.');
      }
      await onSubmit(finalReason || selectedReason);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/85 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-[#0b0d12]/95 border border-purple-500/20 rounded-3xl p-6 md:p-8 shadow-2xl shadow-purple-500/10 backdrop-blur-xl z-10 animate-fade-up overflow-hidden">
        {/* Ambient Top Glow Line */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-red-500 to-purple-500" />
        
        {success ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mb-4 animate-bounce">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Report Submitted</h3>
            <p className="text-sm text-brand-muted max-w-xs">
              Thank you! The video has been reported and is hidden from public view.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Flag className="w-5 h-5 text-red-500 animate-pulse" />
                Report Video
              </h3>
              <button 
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-brand-muted hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {videoTitle && (
              <div className="text-xs text-[#94a3b8] bg-white/5 border border-white/5 p-3 rounded-xl line-clamp-1 font-semibold">
                🎥 <span className="text-[#a5b4fc]">{videoTitle}</span>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="text-xs text-red-400 bg-red-950/20 border border-red-500/20 p-3.5 rounded-xl flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Radio Options */}
            <div className="flex flex-col gap-2.5">
              <label className="text-[10px] font-black text-brand-muted uppercase tracking-wider">Select a reason</label>
              {[
                { value: 'spam', label: 'Spam or Misleading' },
                { value: 'copyright', label: 'Copyright Infringement' },
                { value: 'explicit', label: 'Explicit or Adult Content' },
                { value: 'violence', label: 'Violence or Harassment' },
                { value: 'other', label: 'Other Reason...' }
              ].map((option) => (
                <label 
                  key={option.value}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border text-xs font-bold cursor-pointer transition-all duration-200 ${
                    selectedReason === option.value
                      ? 'bg-purple-950/30 border-purple-500/40 text-purple-400 shadow-[0_0_12px_rgba(139,92,246,0.1)]'
                      : 'bg-black/20 border-white/5 text-[#94a3b8] hover:text-white hover:border-white/10'
                  }`}
                >
                  <span>{option.label}</span>
                  <input
                    type="radio"
                    name="reportReason"
                    value={option.value}
                    checked={selectedReason === option.value}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    selectedReason === option.value ? 'border-purple-400' : 'border-[#94a3b8]/40'
                  }`}>
                    {selectedReason === option.value && (
                      <div className="w-2 h-2 rounded-full bg-purple-400" />
                    )}
                  </div>
                </label>
              ))}
            </div>

            {/* Custom Reason Field */}
            {selectedReason === 'other' && (
              <div className="flex flex-col gap-2 animate-slide-down">
                <label htmlFor="customReason" className="text-[10px] font-black text-brand-muted uppercase tracking-wider">
                  Describe the issue
                </label>
                <textarea
                  id="customReason"
                  rows={3}
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Please describe why this video should be removed..."
                  className="w-full bg-black/40 border border-white/10 focus:border-purple-500/50 rounded-xl p-3 text-xs font-semibold text-white placeholder-brand-muted outline-none transition-all resize-none"
                  required
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 border-t border-white/5 pt-4 mt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-black transition-all cursor-pointer text-center disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-450 text-white text-xs font-black transition-all cursor-pointer text-center disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-red-500/10 hover:shadow-red-500/25 animate-neon-pulse"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Reporting...</span>
                  </>
                ) : (
                  <span>Submit Report</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ReportModal;
