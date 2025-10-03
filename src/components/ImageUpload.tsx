import { useState, useRef } from 'react';

interface ImageUploadProps {
  images: string[];
  primaryImage: string;
  onChange: (images: string[], primaryImage: string) => void;
}

const MAX_IMAGES = 8;

export default function ImageUpload({ images, primaryImage, onChange }: ImageUploadProps) {
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addImage = () => {
    if (!newImageUrl.trim()) return;
    if (images.length >= MAX_IMAGES) {
      alert(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const updatedImages = [...images, newImageUrl];
    const primary = primaryImage || newImageUrl; // First image becomes primary if none set
    onChange(updatedImages, primary);
    setNewImageUrl('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      alert(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);

    setUploading(true);
    const uploadedUrls: string[] = [];

    for (const file of filesToUpload) {
      try {
        // Convert to base64 data URL
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        uploadedUrls.push(dataUrl);
      } catch (error) {
        console.error('Failed to upload image:', error);
      }
    }

    if (uploadedUrls.length > 0) {
      const updatedImages = [...images, ...uploadedUrls];
      const primary = primaryImage || uploadedUrls[0];
      onChange(updatedImages, primary);
    }

    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    const imageToRemove = images[index];
    const updatedImages = images.filter((_, i) => i !== index);

    // If removing primary image, set first remaining image as primary
    let newPrimary = primaryImage;
    if (imageToRemove === primaryImage && updatedImages.length > 0) {
      newPrimary = updatedImages[0];
    } else if (updatedImages.length === 0) {
      newPrimary = '';
    }

    onChange(updatedImages, newPrimary);
  };

  const setPrimary = (imageUrl: string) => {
    onChange(images, imageUrl);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate mb-2">
        Property Images
      </label>

      {/* Add New Image */}
      <div className="bg-cream/50 border border-slate/20 rounded-lg p-4 mb-4">
        <div className="space-y-3">
          {/* File Upload */}
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || images.length >= MAX_IMAGES}
              className="bg-primary text-cream px-4 py-2 rounded hover:bg-secondary transition font-medium whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Uploading...' : '📁 Upload Images'}
            </button>
            <span className="text-sm text-slate/70 flex items-center">
              {images.length}/{MAX_IMAGES} images
            </span>
          </div>

          {/* URL Input */}
          <div className="flex gap-2">
            <input
              type="url"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addImage())}
              placeholder="Or enter image URL"
              className="flex-1 px-3 py-2 border border-slate/20 rounded focus:ring-2 focus:ring-primary focus:border-primary"
              disabled={images.length >= MAX_IMAGES}
            />
            <button
              type="button"
              onClick={addImage}
              disabled={images.length >= MAX_IMAGES}
              className="bg-primary text-cream px-4 py-2 rounded hover:bg-secondary transition font-medium whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
            >
              + Add URL
            </button>
          </div>
        </div>
        <p className="text-xs text-slate/60 mt-2">
          Upload up to {MAX_IMAGES} images or add by URL. Click on an image to set it as primary.
        </p>
      </div>

      {/* Image Gallery */}
      {images.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((imageUrl, index) => (
            <div
              key={index}
              className={`relative group rounded-lg overflow-hidden border-2 ${
                imageUrl === primaryImage ? 'border-primary ring-2 ring-primary' : 'border-slate/20'
              }`}
            >
              <img
                src={imageUrl}
                alt={`Property ${index + 1}`}
                className="w-full h-32 object-cover cursor-pointer"
                onClick={() => setPrimary(imageUrl)}
              />

              {imageUrl === primaryImage && (
                <div className="absolute top-2 left-2 bg-primary text-cream text-xs px-2 py-1 rounded font-medium">
                  Primary
                </div>
              )}

              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition opacity-0 group-hover:opacity-100"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              {imageUrl !== primaryImage && (
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setPrimary(imageUrl)}
                    className="opacity-0 group-hover:opacity-100 bg-primary text-cream text-xs px-3 py-1 rounded transition font-medium"
                  >
                    Set as Primary
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 bg-cream/50 rounded-lg border-2 border-dashed border-slate/20">
          <svg
            className="mx-auto h-12 w-12 text-slate/40"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <p className="mt-2 text-sm text-slate/60">No images added yet</p>
        </div>
      )}
    </div>
  );
}
