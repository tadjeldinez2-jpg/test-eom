import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Loader2, Check } from 'lucide-react';

interface ImageUploadCompressorProps {
  id: string;
  value: string;
  onChange: (base64: string) => void;
  label?: string;
  placeholderUrl?: string;
}

export default function ImageUploadCompressor({
  id,
  value,
  onChange,
  label,
  placeholderUrl
}: ImageUploadCompressorProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, WebP).');
      return;
    }

    setCompressing(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          // Initialize Canvas
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 600; // Optimal size for database storage and sharp displays
          const MAX_HEIGHT = 600;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error('Canvas context could not be established');
          }

          ctx.drawImage(img, 0, 0, width, height);

          // Compress to JPEG with 0.8 quality to keep Firestore doc size < 150KB
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
          onChange(compressedDataUrl);
        } catch (err) {
          setError('Failed to process and compress the image.');
          console.error(err);
        } finally {
          setCompressing(false);
        }
      };

      img.onerror = () => {
        setError('Failed to load image file.');
        setCompressing(false);
      };

      if (e.target?.result) {
        img.src = e.target.result as string;
      }
    };

    reader.onerror = () => {
      setError('Failed to read the file.');
      setCompressing(false);
    };

    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleClear = () => {
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isBase64 = value.startsWith('data:image/');

  return (
    <div className="space-y-2">
      {label && (
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
          {label}
        </label>
      )}

      <div
        id={id}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center transition-all ${
          isDragActive 
            ? 'border-primary bg-blue-50/50 text-primaryScale' 
            : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          title=""
        />

        {compressing ? (
          <div className="py-4 flex flex-col items-center space-y-2 text-slate-500">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <span className="text-xs font-semibold animate-pulse">Compressing and optimizing...</span>
          </div>
        ) : value ? (
          <div className="w-full flex items-center justify-between gap-4 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-14 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
                <img
                  src={value}
                  alt="Upload preview"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-600 font-bold px-2 py-0.5 rounded-full mb-0.5">
                  <Check className="w-3 h-3" /> {isBase64 ? 'Local Upload Active' : 'Image URL Loaded'}
                </span>
                <p className="text-xs text-slate-400 font-mono truncate max-w-[200px] sm:max-w-xs">
                  {isBase64 ? 'Base64 optimized raw binary flow' : value}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClear}
              className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-600 rounded-lg transition-colors shadow-sm cursor-pointer border border-rose-100"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="py-4 flex flex-col items-center text-center space-y-2">
            <div className="p-3 bg-white/80 border border-slate-100 rounded-lg shadow-sm text-slate-400">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-600">
                Drag & drop card photo, or <span className="text-primary underline">browse folder</span>
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Optimized on-device for super fast page loads.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Manual text URL alternative */}
      {!value && !compressing && (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="h-px bg-slate-200 flex-1"></div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-white px-2">or paste internet web image URL link</span>
            <div className="h-px bg-slate-200 flex-1"></div>
          </div>
          <input
            type="url"
            placeholder={placeholderUrl || "https://images.unsplash.com/..."}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-xs font-mono"
          />
        </div>
      )}

      {error && (
        <span className="text-[10px] text-rose-500 font-semibold block mt-1">
          ⚠️ {error}
        </span>
      )}
    </div>
  );
}
