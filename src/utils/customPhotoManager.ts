/**
 * Custom Photo Manager
 * Compresses and stores child photos in localStorage to personalize the cognitive cards.
 */

// Keys used in localStorage
const PHOTO_KEYS = {
  grid3x3: 'baby_custom_grid_3x3',
  cover: 'baby_custom_cover',
  eyes: 'baby_custom_eyes',
  ears: 'baby_custom_ears',
  nose: 'baby_custom_nose',
  mouth: 'baby_custom_mouth',
  hands: 'baby_custom_hands',
  tummy: 'baby_custom_tummy',
  legs: 'baby_custom_legs',
  feet: 'baby_custom_feet',
  customModeEnabled: 'baby_custom_mode_enabled'
};

/**
 * Check if the custom mode is globally enabled
 */
export const isCustomModeEnabled = (): boolean => {
  const val = localStorage.getItem(PHOTO_KEYS.customModeEnabled);
  return val === 'true'; // Defaults to false if not specified
};

/**
 * Set custom mode state
 */
export const setCustomModeEnabled = (enabled: boolean): void => {
  localStorage.setItem(PHOTO_KEYS.customModeEnabled, String(enabled));
  // Dispatch custom event to notify listeners
  window.dispatchEvent(new Event('baby-custom-photos-changed'));
};

/**
 * Get custom photo from localStorage (Base64 string)
 */
export const getCustomPhoto = (id: string): string | null => {
  const key = PHOTO_KEYS[id as keyof typeof PHOTO_KEYS];
  if (!key) return null;
  return localStorage.getItem(key);
};

/**
 * Save custom photo to localStorage
 */
export const setCustomPhoto = (id: string, base64: string): void => {
  const key = PHOTO_KEYS[id as keyof typeof PHOTO_KEYS];
  if (!key) return;
  localStorage.setItem(key, base64);
  window.dispatchEvent(new Event('baby-custom-photos-changed'));
};

/**
 * Delete a custom photo from localStorage
 */
export const removeCustomPhoto = (id: string): void => {
  const key = PHOTO_KEYS[id as keyof typeof PHOTO_KEYS];
  if (!key) return;
  localStorage.removeItem(key);
  window.dispatchEvent(new Event('baby-custom-photos-changed'));
};

/**
 * Clear all custom photos
 */
export const clearAllCustomPhotos = (): void => {
  Object.values(PHOTO_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
  window.dispatchEvent(new Event('baby-custom-photos-changed'));
};

/**
 * Client-side high-quality image compression using HTML Canvas.
 * Keeps storage light (typically 15KB-30KB per image) and avoids localStorage quota errors.
 */
export const compressAndResizeImage = (file: File, maxDimension: number = 400): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Create canvas
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Maintain aspect ratio while sizing down to maxDimension
        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get 2d context from canvas'));
          return;
        }

        // Draw image onto canvas
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Export to Base64 data URL at medium-high quality
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        resolve(dataUrl);
      };
      img.onerror = () => {
        reject(new Error('Failed to load image element'));
      };
      if (e.target?.result) {
        img.src = e.target.result as string;
      } else {
        reject(new Error('FileReader result is empty'));
      }
    };
    reader.onerror = () => {
      reject(new Error('FileReader failed'));
    };
    reader.readAsDataURL(file);
  });
};
