import React, { useState, useRef } from 'react';
import { Upload, X, Loader2, ArrowLeft, ArrowRight, Star, Plus, Link, Check } from 'lucide-react';

interface GalleryUploadCompressorProps {
  id: string;
  values: string[];
  onChange: (urls: string[]) => void;
  maxImages?: number;
  label?: string;
}

export default function GalleryUploadCompressor({
  id,
  values = [],
  onChange,
  maxImages = 8,
  label
}: GalleryUploadCompressorProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [currentProgress, setCurrentProgress] = useState({ current: 0, total: 0 });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pastedUrl, setPastedUrl] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compress a single image file via HTML Canvas
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            // Optimizing max dimensions to keep document sizes small (~50KB per image)
            const MAX_WIDTH = 700;
            const MAX_HEIGHT = 700;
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
              reject(new Error('Canvas context could not be instantiated'));
              return;
            }

            ctx.drawImage(img, 0, 0, width, height);

            // Compress to JPEG format with 0.75 quality for beautiful sharp quality and minimal storage footprint
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.75);
            resolve(compressedDataUrl);
          } catch (err) {
            reject(err);
          }
        };

        img.onerror = () => reject(new Error('Failed to load image file source'));
        if (e.target?.result) {
          img.src = e.target.result as string;
        }
      };
      reader.onerror = () => reject(new Error('Failed to read biological input file blob'));
      reader.readAsDataURL(file);
    });
  };

  const processFiles = async (files: FileList) => {
    const selectedFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    
    if (selectedFiles.length === 0) {
      setErrorMessage('Please feed valid images (JPG, PNG, WebP) into the pipeline.');
      return;
    }

    if (values.length + selectedFiles.length > maxImages) {
      setErrorMessage(`Maximum limit is ${maxImages} images. Currently containing ${values.length}.`);
      return;
    }

    setCompressing(true);
    setErrorMessage(null);
    setCurrentProgress({ current: 0, total: selectedFiles.length });

    const compressedBatch: string[] = [];
    
    for (let i = 0; i < selectedFiles.length; i++) {
      try {
        setCurrentProgress({ current: i + 1, total: selectedFiles.length });
        const compressedBase64 = await compressImage(selectedFiles[i]);
        compressedBatch.push(compressedBase64);
      } catch (err) {
        console.error('Compression pipeline failed for file:', selectedFiles[i].name, err);
      }
    }

    if (compressedBatch.length > 0) {
      onChange([...values, ...compressedBatch]);
    }
    
    setCompressing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const updated = values.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  const handleMoveImage = (index: number, direction: 'left' | 'right') => {
    if (direction === 'left' && index === 0) return;
    if (direction === 'right' && index === values.length - 1) return;

    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    const updated = [...values];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    
    onChange(updated);
  };

  const handleSetPrimary = (index: number) => {
    if (index === 0) return;
    const updated = [...values];
    const primary = updated.splice(index, 1)[0];
    updated.unshift(primary);
    onChange(updated);
  };

  const handleAddPastedUrl = (e?: React.FormEvent | React.MouseEvent | React.KeyboardEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!pastedUrl.trim()) return;
    if (values.length >= maxImages) {
      setErrorMessage(`Max capacity of ${maxImages} reached.`);
      return;
    }
    onChange([...values, pastedUrl.trim()]);
    setPastedUrl('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddPastedUrl(e);
    }
  };

  return (
    <div id={id} className="space-y-4">
      {label && (
        <div className="flex justify-between items-center bg-slate-50/50 p-2 rounded-lg border border-slate-100">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            {label}
          </label>
          <span className="text-[10px] font-bold text-slate-400 bg-slate-200/50 px-2.5 py-0.5 rounded-full font-mono">
            {values.length} / {maxImages} Slides
          </span>
        </div>
      )}

      {/* Gallery visual listing of loaded images */}
      {values.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 bg-slate-50/40 p-3 rounded-xl border border-slate-100">
          {values.map((imgSrc, index) => {
            const isMain = index === 0;
            const isBase64 = imgSrc.startsWith('data:image/');
            return (
              <div
                key={index}
                className={`relative aspect-square rounded-lg border overflow-hidden group shadow-sm bg-white transition-all ${
                  isMain ? 'ring-2 ring-primary border-primary' : 'border-slate-200'
                }`}
              >
                <img
                  src={imgSrc || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80'}
                  alt={`Gallery item ${index + 1}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />

                {/* Badge for Index order */}
                <div className="absolute top-2 left-2 flex items-center gap-1.5 z-10">
                  <span className={`text-[9px] font-bold py-0.5 px-1.5 rounded shadow ${
                    isMain ? 'bg-primary text-white' : 'bg-slate-700/80 text-white'
                  }`}>
                    {isMain ? 'COVER' : `#${index + 1}`}
                  </span>
                </div>

                {/* Always-on top action overlays / Toolbars */}
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2 z-15">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="p-1 px-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded text-[10px] font-bold flex items-center gap-1 shadow-sm transition-transform hover:scale-105"
                      title="Remove from project gallery"
                    >
                      <X className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>

                  <div className="flex flex-col gap-1 w-full">
                    {!isMain && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(index)}
                        className="w-full py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 text-[9px] font-bold rounded flex items-center justify-center gap-1 shadow transition-colors"
                      >
                        <Star className="w-3 h-3 fill-slate-950" /> Set as Main Cover
                      </button>
                    )}

                    {/* Move controls in gallery */}
                    <div className="flex items-center justify-between gap-1 w-full mt-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveImage(index, 'left')}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-800 text-white text-[9px] font-bold rounded flex items-center justify-center gap-0.5"
                        title="Move Left"
                      >
                        <ArrowLeft className="w-2.5 h-2.5" /> Move Left
                      </button>
                      <button
                        type="button"
                        disabled={index === values.length - 1}
                        onClick={() => handleMoveImage(index, 'right')}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-800 text-white text-[9px] font-bold rounded flex items-center justify-center gap-0.5"
                        title="Move Right"
                      >
                        Move Right <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Quick inline plus placeholder if layout is comfortable */}
          {values.length < maxImages && !compressing && (
            <div className="relative aspect-square border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center hover:border-slate-300 transition-colors bg-slate-50/50">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                title=""
              />
              <Plus className="w-5 h-5 text-slate-400 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold mt-1 text-slate-400">Add Slide</span>
            </div>
          )}
        </div>
      )}

      {/* Primary drag and drop arena */}
      {values.length < maxImages && (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-all ${
            isDragActive 
              ? 'border-primary bg-blue-50/50 text-blue-600' 
              : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            title=""
          />

          {compressing ? (
            <div className="py-4 flex flex-col items-center space-y-2 text-slate-500">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <span className="text-xs font-semibold animate-pulse">
                Compressing high-res image {currentProgress.current} of {currentProgress.total}...
              </span>
            </div>
          ) : (
            <div className="py-4 flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-white/80 border border-slate-100 rounded-lg shadow-sm text-slate-400">
                <Upload className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-600">
                  Select or drag & drop <span className="text-primary underline">Multiple Photos</span> at once
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Upload multiple photos from your PC / phone gallery to showcase products beautifully.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Manual internet web image link form alternative */}
      {values.length < maxImages && !compressing && (
        <div className="space-y-2 bg-slate-50/30 p-2.5 rounded-lg border border-slate-100">
          <div className="flex items-center gap-2">
            <div className="h-px bg-slate-200 flex-1"></div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-2">or add single internet image URL</span>
            <div className="h-px bg-slate-200 flex-1"></div>
          </div>
          <div className="flex gap-1">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Link className="w-3.5 h-3.5" />
              </span>
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={pastedUrl}
                onChange={(e) => setPastedUrl(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full text-xs pl-8 pr-2 py-1.5 bg-white border border-slate-200 rounded outline-none focus:border-primary font-mono text-slate-600"
              />
            </div>
            <button
              type="button"
              onClick={() => handleAddPastedUrl()}
              className="px-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold text-xs rounded transition-all cursor-pointer"
            >
              Add Link
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <span className="text-[10px] text-rose-500 font-semibold block mt-1">
          ⚠️ {errorMessage}
        </span>
      )}
    </div>
  );
}
