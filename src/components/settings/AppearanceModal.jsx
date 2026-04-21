import React, { useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { X, Sun, Moon, Image, Upload, Loader2 } from 'lucide-react';
import { useUserPreferences } from '@/context/UserPreferencesContext';
import { base44 } from '@/api/base44Client';

const GREEN_BG = 'https://media.base44.com/images/public/69bce0360df73ad5ff753c96/d8bced01a_IMG_7537.jpg';

const WHITE_BOARD_BG = 'https://media.base44.com/images/public/69bce0360df73ad5ff753c96/e6e581452_IMG_7623.jpg';
const BROWN_BOARD_BG = 'https://media.base44.com/images/public/69bce0360df73ad5ff753c96/d620bac12_IMG_7619.jpeg';

const BACKGROUNDS = [
  {
    id: 'green',
    label: 'Green Board',
    style: { backgroundImage: `url(${GREEN_BG})`, backgroundSize: '200px', backgroundRepeat: 'repeat' },
  },
  {
    id: 'whiteboard',
    label: 'White Board',
    style: { backgroundImage: `url(${WHITE_BOARD_BG})`, backgroundSize: '200px', backgroundRepeat: 'repeat' },
  },
  {
    id: 'brownboard',
    label: 'Brown Board',
    style: { backgroundImage: `url(${BROWN_BOARD_BG})`, backgroundSize: '200px', backgroundRepeat: 'repeat' },
  },
  {
    id: 'white',
    label: 'Clean White',
    style: { background: '#f8f7f4' },
  },
];

export default function AppearanceModal({ open, onClose }) {
  const { prefs, updatePrefs } = useUserPreferences();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  if (!open || !prefs) return null;

  const handleThemeToggle = (theme) => updatePrefs({ theme });

  const handleBgSelect = (id) => updatePrefs({ board_background: id });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await updatePrefs({ board_background: 'custom', custom_background_url: file_url });
    setUploading(false);
  };

  return ReactDOM.createPortal(
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]" onClick={onClose} />
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-card rounded-2xl shadow-2xl z-[70] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-foreground">Appearance</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme */}
        <div className="mb-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Theme</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleThemeToggle('light')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${prefs.theme === 'light' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}
            >
              <Sun className="w-4 h-4" /> Light
            </button>
            <button
              onClick={() => handleThemeToggle('dark')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${prefs.theme === 'dark' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}
            >
              <Moon className="w-4 h-4" /> Dark
            </button>
          </div>
        </div>

        {/* Board Background */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Board Background</p>
          <div className="grid grid-cols-2 gap-2 mb-2 max-h-52 overflow-y-auto">
            {BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                onClick={() => handleBgSelect(bg.id)}
                className={`relative rounded-xl border-2 overflow-hidden h-20 transition-all ${prefs.board_background === bg.id ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:border-primary/40'}`}
              >
                <div className="w-full h-full" style={bg.style} />
                <span className="absolute bottom-1 left-0 right-0 text-center text-[10px] font-semibold text-white drop-shadow">{bg.label}</span>
              </button>
            ))}
          </div>

          {/* Custom upload */}
          <button
            onClick={() => fileRef.current?.click()}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed text-sm font-medium transition-all ${prefs.board_background === 'custom' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {prefs.board_background === 'custom' ? 'Custom (change)' : 'Upload Custom'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />

          {prefs.board_background === 'custom' && prefs.custom_background_url && (
            <div className="mt-2 rounded-xl overflow-hidden h-16 border border-border">
              <img src={prefs.custom_background_url} alt="custom bg" className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      </div>
    </>,
    document.body
  );
}