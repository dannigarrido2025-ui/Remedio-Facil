import { useRef, ChangeEvent } from 'react';
import { Camera, Image as ImageIcon, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useApp } from '../context/AppContext';

type ImagePickerProps = {
  image?: string;
  onImageChange: (base64?: string) => void;
  label: string;
  shape?: 'circle' | 'square';
};

export function ImagePicker({ image, onImageChange, label, shape = 'square' }: ImagePickerProps) {
  const { highContrast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className={cn(
        "relative group overflow-hidden bg-gray-100 border-4 border-white shadow-md flex items-center justify-center",
        shape === 'circle' ? "w-32 h-32 rounded-full" : "w-full aspect-video rounded-3xl",
        highContrast && "bg-black border-white"
      )}>
        {image ? (
          <>
            <img src={image} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            <button 
              onClick={() => onImageChange(undefined)}
              className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
            >
              <Trash2 size={16} />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center text-gray-300 gap-2">
            <ImageIcon size={shape === 'circle' ? 40 : 48} />
            <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 w-full">
        <button 
          onClick={() => cameraInputRef.current?.click()}
          className={cn(
            "flex items-center justify-center gap-2 py-3 rounded-2xl bg-green-50 text-green-600 font-bold active:scale-95 transition-transform border-2 border-green-100",
            highContrast && "bg-black border-white text-white"
          )}
        >
          <Camera size={20} />
          <span>Câmera</span>
        </button>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "flex items-center justify-center gap-2 py-3 rounded-2xl bg-gray-50 text-gray-600 font-bold active:scale-95 transition-transform border-2 border-gray-100",
            highContrast && "bg-black border-white text-white"
          )}
        >
          <ImageIcon size={20} />
          <span>Galeria</span>
        </button>
      </div>

      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <input 
        type="file" 
        ref={cameraInputRef}
        onChange={handleFileChange}
        accept="image/*"
        capture="environment"
        className="hidden"
      />
    </div>
  );
}
