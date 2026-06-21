import React, { useState } from 'react';
import { Upload as UploadIcon, CheckCircle, XCircle, Loader, FileVideo, HardDrive } from 'lucide-react';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [ndus, setNdus] = useState('');
  const [targetFolder, setTargetFolder] = useState('/');
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error' | null
  const [message, setMessage] = useState('');
  const [responseData, setResponseData] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !ndus) {
      setStatus('error');
      setMessage('Please provide both a video file and an ndus cookie.');
      return;
    }

    setIsUploading(true);
    setStatus(null);
    setMessage('');
    setResponseData(null);

    const formData = new FormData();
    formData.append('video', file);
    formData.append('ndus', ndus);
    formData.append('targetFolder', targetFolder);

    try {
      // Point this to your backend server port (usually 5000 or through proxy)
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${baseUrl}/upload/terabox`, {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header manually when using FormData, browser will set it with the correct boundary
      });

      const data = await response.json();

      if (response.ok && data.status === 'success') {
        setStatus('success');
        setMessage('Video successfully uploaded to TeraBox!');
        setResponseData(data.data);
      } else {
        setStatus('error');
        setMessage(data.message || 'An error occurred during upload.');
      }
    } catch (error) {
      console.error('Upload Error:', error);
      setStatus('error');
      setMessage('Failed to connect to the server. ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 bg-[#0d1018] border border-white/[0.08] rounded-2xl shadow-2xl">
      <div className="flex flex-col items-center mb-8">
        <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.15)]">
          <UploadIcon className="w-8 h-8 text-blue-400" />
        </div>
        <h1 className="text-3xl font-black text-white">Upload to TeraBox</h1>
        <p className="text-[#94a3b8] text-sm mt-2">Directly upload videos to your TeraBox using your ndus cookie</p>
      </div>

      <form onSubmit={handleUpload} className="space-y-6">
        {/* File Input */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-white block">Video File</label>
          <div className="relative border-2 border-dashed border-white/[0.1] hover:border-blue-500/50 transition-colors rounded-xl p-8 flex flex-col items-center justify-center bg-white/[0.02]">
            <input 
              type="file" 
              accept="video/*" 
              onChange={handleFileChange} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              required
            />
            {file ? (
              <div className="flex flex-col items-center text-blue-400">
                <FileVideo className="w-10 h-10 mb-2" />
                <span className="font-bold text-sm text-center">{file.name}</span>
                <span className="text-xs text-[#94a3b8] mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
              </div>
            ) : (
              <div className="flex flex-col items-center text-[#94a3b8]">
                <UploadIcon className="w-10 h-10 mb-2 opacity-50" />
                <span className="font-bold text-sm">Click to select or drag and drop</span>
                <span className="text-xs opacity-70 mt-1">Supports MP4, MKV, WEBM, etc.</span>
              </div>
            )}
          </div>
        </div>

        {/* Credentials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-white block">TeraBox 'ndus' Cookie</label>
            <input 
              type="text" 
              value={ndus}
              onChange={(e) => setNdus(e.target.value)}
              placeholder="Enter your ndus cookie..."
              className="w-full bg-[#161b22] border border-white/[0.1] focus:border-blue-500/50 text-white text-sm rounded-lg p-3 outline-none transition-colors"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-white block flex items-center gap-1.5">
              Target Folder <span className="text-xs font-normal text-[#94a3b8]">(Optional)</span>
            </label>
            <div className="relative">
              <HardDrive className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
              <input 
                type="text" 
                value={targetFolder}
                onChange={(e) => setTargetFolder(e.target.value)}
                placeholder="/uploads"
                className="w-full bg-[#161b22] border border-white/[0.1] focus:border-blue-500/50 text-white text-sm rounded-lg p-3 pl-9 outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button 
          type="submit" 
          disabled={isUploading}
          className={`w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all duration-300 shadow-xl ${
            isUploading 
              ? 'bg-blue-600/50 text-white/70 cursor-not-allowed' 
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white hover:shadow-[0_0_20px_rgba(59,130,246,0.4)]'
          }`}
        >
          {isUploading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              <span>Uploading to TeraBox...</span>
            </>
          ) : (
            <>
              <UploadIcon className="w-5 h-5" />
              <span>Start Direct Upload</span>
            </>
          )}
        </button>

        {/* Status Messages */}
        {status && (
          <div className={`p-4 rounded-xl border flex items-start gap-3 ${
            status === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            {status === 'success' ? <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 shrink-0 mt-0.5" />}
            <div>
              <p className="font-bold text-sm">{message}</p>
              {responseData && (
                <div className="mt-2 text-xs opacity-80 break-all">
                  <p>File uploaded successfully. Check your TeraBox account.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default Upload;
