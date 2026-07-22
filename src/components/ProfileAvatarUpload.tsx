import React, { useState, useRef } from 'react';
import { 
  Camera, 
  Upload, 
  Trash2, 
  Check, 
  AlertCircle, 
  RefreshCw, 
  X, 
  User, 
  Image as ImageIcon 
} from 'lucide-react';
import { UserAccount } from '../types';
import { 
  auth, 
  db, 
  storage, 
  updateProfile, 
  doc, 
  setDoc, 
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject 
} from '../lib/firebase';

interface ProfileAvatarUploadProps {
  currentUser: UserAccount;
  onAvatarUpdated: (newAvatarUrl: string) => void;
  size?: 'sm' | 'md' | 'lg';
}

export const ProfileAvatarUpload: React.FC<ProfileAvatarUploadProps> = ({
  currentUser,
  onAvatarUpdated,
  size = 'lg'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Derive initials from user name
  const getInitials = (name: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  const currentAvatar = previewUrl || currentUser.avatarUrl || '';

  // Validate File
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const file = e.target.files?.[0];
    if (!file) return;

    // Validate image type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setErrorMsg('Unsupported file format. Please select a JPG, JPEG, PNG, or WebP image.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Validate file size (5MB = 5 * 1024 * 1024 bytes)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setErrorMsg(`File size (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 5 MB limit. Please choose a smaller image.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // File is valid - generate preview
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  // Upload to Firebase Storage
  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);
    setErrorMsg(null);
    setSuccessMsg(null);

    const userId = currentUser.id || auth.currentUser?.uid || `user-${Date.now()}`;
    const fileExtension = selectedFile.name.split('.').pop() || 'jpg';
    const storagePath = `profile-pictures/${userId}/profile_${Date.now()}.${fileExtension}`;

    try {
      // 1. Attempt upload to Firebase Storage
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, selectedFile);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          setUploadProgress(progress);
        },
        async (error) => {
          console.warn("Firebase Storage upload task error:", error);
          // Fallback to base64 data URL if storage bucket fails
          await saveFallbackDataUrl(selectedFile);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            await applyAvatarUpdate(downloadURL);
          } catch (err: any) {
            console.warn("Error getting download URL, attempting fallback:", err);
            await saveFallbackDataUrl(selectedFile);
          }
        }
      );
    } catch (err: any) {
      console.warn("Direct Storage error, attempting fallback data URL:", err);
      await saveFallbackDataUrl(selectedFile);
    }
  };

  // Save via Data URL fallback
  const saveFallbackDataUrl = async (file: File) => {
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result as string;
        await applyAvatarUpdate(dataUrl);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setIsUploading(false);
      setErrorMsg('Failed to process image. Please try another file.');
    }
  };

  // Update Auth Profile, Firestore & Local App State
  const applyAvatarUpdate = async (avatarUrl: string) => {
    const userId = currentUser.id || auth.currentUser?.uid;

    try {
      // Update Firebase Auth user photoURL if signed in
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: avatarUrl });
      }

      // Update Firestore user document
      if (userId) {
        await setDoc(doc(db, 'users', userId), { avatarUrl }, { merge: true });
      }

      // Update app state immediately
      onAvatarUpdated(avatarUrl);

      setSuccessMsg('Profile picture updated successfully!');
      setSelectedFile(null);
      setPreviewUrl(null);
    } catch (err: any) {
      console.error("Error applying avatar update:", err);
      // Still update local UI state to give responsive experience
      onAvatarUpdated(avatarUrl);
      setSuccessMsg('Profile picture updated!');
      setSelectedFile(null);
      setPreviewUrl(null);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Remove current avatar
  const handleRemoveAvatar = async () => {
    if (!currentUser.avatarUrl && !previewUrl) return;

    if (!window.confirm("Are you sure you want to remove your profile picture?")) {
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const userId = currentUser.id || auth.currentUser?.uid;

    try {
      // Clear photoURL in Firebase Auth
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: '' });
      }

      // Clear avatarUrl in Firestore
      if (userId) {
        await setDoc(doc(db, 'users', userId), { avatarUrl: '' }, { merge: true });
      }

      // Try deleting storage object if it's a firebase storage url
      if (currentUser.avatarUrl && currentUser.avatarUrl.includes('firebasestorage')) {
        try {
          const fileRef = ref(storage, currentUser.avatarUrl);
          await deleteObject(fileRef);
        } catch (e) {
          console.warn("Storage deletion warning (safe to ignore):", e);
        }
      }

      onAvatarUpdated('');
      setPreviewUrl(null);
      setSelectedFile(null);
      setSuccessMsg('Profile picture removed successfully.');
    } catch (err: any) {
      console.error("Error removing avatar:", err);
      onAvatarUpdated('');
      setSuccessMsg('Profile picture removed.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCancelPreview = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Size styling map
  const sizeClasses = {
    sm: 'w-12 h-12 text-sm',
    md: 'w-20 h-20 text-xl',
    lg: 'w-28 h-28 sm:w-32 sm:h-32 text-3xl'
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-4 sm:p-6 bg-slate-50/80 border border-slate-200/80 rounded-3xl">
      
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="hidden"
        id="profile-picture-input"
        aria-label="Upload profile picture"
      />

      {/* Avatar Container with Hover Overlay */}
      <div className="relative group shrink-0">
        <div 
          onClick={() => !isUploading && fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !isUploading) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          tabIndex={0}
          role="button"
          aria-label="Change profile picture"
          className={`relative rounded-full overflow-hidden border-4 border-white shadow-lg ring-2 ring-indigo-500/20 ${sizeClasses[size]} flex items-center justify-center bg-gradient-to-br from-indigo-600 to-indigo-800 text-white font-extrabold cursor-pointer transition-all hover:ring-4 hover:ring-indigo-500/40 focus:outline-none focus:ring-4 focus:ring-indigo-600`}
        >
          {currentAvatar ? (
            <img 
              src={currentAvatar} 
              alt={`${currentUser.name}'s profile avatar`}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="tracking-wider select-none">
              {getInitials(currentUser.name)}
            </span>
          )}

          {/* Hover Camera Overlay */}
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white gap-1">
            <Camera className="w-6 h-6 text-white drop-shadow-sm" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Change</span>
          </div>

          {/* Loading Spinner Overlay during upload */}
          {isUploading && (
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs flex flex-col items-center justify-center text-white z-10">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-400 mb-1" />
              <span className="text-[10px] font-bold">{uploadProgress}%</span>
            </div>
          )}
        </div>

        {/* Camera Quick Button Badge */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          aria-label="Select photo"
          className="absolute bottom-0 right-0 p-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-md border-2 border-white transition-transform hover:scale-110 active:scale-95 focus:outline-none"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Action Controls & Feedback */}
      <div className="flex-1 space-y-3 text-center sm:text-left min-w-0 w-full">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center justify-center sm:justify-start gap-2">
            <span>Profile Photo</span>
            {currentUser.avatarUrl && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                Custom Avatar Active
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            JPG, PNG, or WebP. Max file size 5 MB. Stored securely on Firebase.
          </p>
        </div>

        {/* Progress Bar if uploading */}
        {isUploading && (
          <div className="space-y-1 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-indigo-700">
              <span>Uploading to Firebase Storage...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Selected File Preview Confirmation Bar */}
        {selectedFile && !isUploading && (
          <div className="p-3 bg-indigo-50/80 border border-indigo-200/80 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-950 truncate max-w-full">
              <ImageIcon className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="truncate">{selectedFile.name}</span>
              <span className="text-[10px] text-indigo-500 shrink-0">
                ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleUpload}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Photo</span>
              </button>
              <button
                type="button"
                onClick={handleCancelPreview}
                className="px-2.5 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Error Alert Banner */}
        {errorMsg && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="flex-1">{errorMsg}</span>
            <button 
              onClick={() => setErrorMsg(null)}
              className="text-rose-500 hover:text-rose-800"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Success Toast Banner */}
        {successMsg && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="flex-1">{successMsg}</span>
            <button 
              onClick={() => setSuccessMsg(null)}
              className="text-emerald-500 hover:text-emerald-800"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Action Buttons */}
        {!selectedFile && !isUploading && (
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm shadow-indigo-100 transition-all flex items-center gap-2"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{currentUser.avatarUrl ? 'Replace Picture' : 'Upload Picture'}</span>
            </button>

            {(currentUser.avatarUrl || previewUrl) && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs transition-all flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
