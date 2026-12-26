import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/**
 * Image upload with a thumbnail. `shape`: 'circle' | 'square' | wide (default).
 * `fit="contain"` shows the whole image on white (QR codes must not be cropped).
 */
const ImagePicker = ({ label, value, onUpload, onClear, shape, fit = 'cover', hint }) => {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Please choose an image file.');
    if (file.size > MAX_IMAGE_BYTES) return setError('Image is too large (max 5 MB).');
    setError('');
    setBusy(true);
    try {
      await onUpload(file);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {label && <p className="text-sm font-medium text-ink-100 mb-2">{label}</p>}
      <div className="flex items-center gap-4">
        <div
          className={`${shape === 'circle' ? 'w-20 h-20 rounded-full' : shape === 'square' ? 'w-20 h-20 rounded-xl' : 'w-32 h-20 rounded-xl'} ${
            value && fit === 'contain' ? 'bg-white' : 'bg-white/[0.03]'
          } border border-white/10 overflow-hidden flex items-center justify-center flex-shrink-0`}
        >
          {value ? (
            <img src={value} alt="" className={`w-full h-full ${fit === 'contain' ? 'object-contain p-1' : 'object-cover'}`} />
          ) : (
            <ImagePlus className="text-ink-300" size={24} aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm font-semibold text-ink-50 hover:border-white/25 hover:bg-white/[0.07] disabled:opacity-60 disabled:hover:border-white/10 disabled:hover:bg-white/[0.03] transition-colors"
          >
            {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={15} aria-hidden="true" />}
            {busy ? 'Uploading…' : value ? 'Change' : 'Upload'}
          </button>
          {value && !busy && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-ink-200 hover:bg-red-500/10 hover:text-red-300 transition-colors"
            >
              <X size={15} aria-hidden="true" /> Remove
            </button>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={pick} />
      </div>
      {hint && !error && <p className="text-xs text-ink-200 mt-2">{hint}</p>}
      {error && <p className="text-xs text-red-300 mt-2">{error}</p>}
    </div>
  );
};

export default ImagePicker;
