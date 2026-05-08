"use client";

import React, { useState, useRef, useMemo } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import toast from "react-hot-toast";

interface AddItemDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddItemDrawer({ isOpen, onClose }: AddItemDrawerProps) {
  // Simplified state: we only need to know if we are currently uploading
  const [isIngesting, setIsIngesting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = useMemo(() => createClient(), []);

  const handleClose = () => {
    if (isIngesting) return; // Prevent closing during active upload
    setIsIngesting(false);
    setImagePreview("");
    onClose();
  };

  const handleStartIngestion = async (file: File) => {
    // 1. UI Feedback: Show what was picked
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please sign in to add items");
      return;
    }

    setIsIngesting(true);

    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("userId", user.id);

      // 2. The Handshake: Send to API and forget
      const response = await fetch("/api/ingest", {
        method: "POST",
        body: uploadData,
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Ingestion failed");
      }

      // 3. SUCCESS: Close immediately & Notify
      // This is the "Post-Upload Handshake"
      handleClose();

      toast.success("Adding to closet... checking the vibe ✨", {
        duration: 5000,
        icon: "👗",
      });
    } catch (error: any) {
      console.error("Ingestion Error:", error);
      toast.error(error.message);
      setIsIngesting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="drawer-overlay" onClick={handleClose} />
      <div className="drawer-content slide-in-right bg-white max-w-md w-full">
        <div className="h-full flex flex-col p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-xl font-light tracking-tight">Add Piece</h2>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#999999]">
                {isIngesting ? "Processing Vibe" : "New Entry"}
              </p>
            </div>
            {!isIngesting && (
              <button
                onClick={handleClose}
                className="p-2 hover:bg-[#F9F9F9] rounded-full transition-all"
              >
                <X className="w-5 h-5 text-[#666666]" />
              </button>
            )}
          </div>

          <div className="flex-1">
            {!isIngesting ? (
              <div
                className="group relative h-[60vh] border border-[#E5E5E5] flex flex-col items-center justify-center cursor-pointer hover:border-[#1A1A1A] transition-all duration-500"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="text-center space-y-4">
                  <Upload className="w-6 h-6 mx-auto text-[#1A1A1A] group-hover:-translate-y-1 transition-transform" />
                  <p className="text-sm font-light">Select Image</p>
                  <p className="text-[10px] uppercase tracking-widest text-[#999999]">
                    Automated Ingestion
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    e.target.files?.[0] &&
                    handleStartIngestion(e.target.files[0])
                  }
                />
              </div>
            ) : (
              <div className="space-y-8">
                <div className="relative aspect-[3/4] bg-[#F9F9F9] overflow-hidden">
                  <img
                    src={imagePreview}
                    className="w-full h-full object-cover grayscale opacity-50"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#1A1A1A]/10 to-transparent h-20 w-full animate-scan" />
                </div>
                <div className="flex items-center justify-center gap-3">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1A]" />
                  <p className="text-xs uppercase tracking-widest text-[#1A1A1A]">
                    Uploading...
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-auto pt-6 text-center">
            <p className="text-[10px] text-[#CCCCCC] uppercase tracking-widest">
              Zero-Input Engine v2.0
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scan {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(400%);
          }
        }
        .animate-scan {
          animation: scan 1.5s linear infinite;
        }
      `}</style>
    </>
  );
}
