"use client";

import React, { useState, useRef, useMemo } from "react";
import { X, Upload, Loader2, AlertTriangle } from "lucide-react"; // 👈 Added AlertTriangle
import { createClient } from "@/utils/supabase/client";
import toast from "react-hot-toast";

interface AddItemDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddItemDrawer({ isOpen, onClose }: AddItemDrawerProps) {
  const [isIngesting, setIsIngesting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [localError, setLocalError] = useState<string | null>(null); // 👈 1. ADDED: Local drawer error state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = useMemo(() => createClient(), []);

  const handleClose = () => {
    if (isIngesting) return; // Prevent closing during active upload
    setIsIngesting(false);
    setImagePreview("");
    setLocalError(null); // Clear errors on reset
    onClose();
  };

  // 1. Update the function signature to accept the React Change Event
  const handleStartIngestion = async (
    e: React.ChangeEvent<HTMLInputElement> | File,
  ) => {
    let file: File | null = null;

    // Handle both direct File arguments and raw browser change events cleanly
    if (e instanceof File) {
      file = e;
    } else {
      e.preventDefault(); // 👈 STOP the browser from handling this event natively
      e.stopPropagation(); // 👈 Stop the crash from bubbling up to the window object
      file = e.target.files?.[0] || null;
    }

    if (!file) return;
    setLocalError(null);

    // 2. UI Feedback: Show what was picked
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

      const response = await fetch("/api/ingest", {
        method: "POST",
        body: uploadData,
      });

      const result = await response.json();

      if (!response.ok) {
        const error = new Error(
          result.error || "Ingestion gateway rejected this request"
        );

        (error as any).status = response.status;

        throw error;
      }

      // Close immediately.
      // Realtime INSERT will add the placeholder card.
      handleClose();

      toast.success("Adding to closet... checking the vibe ✨", {
        duration: 5000,
        icon: "👗",
      });

      // Fire AI processing in the background.
      // Don't await this request.
      fetch("/api/process-item", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          garmentId: result.data.item.id,
          imageUrl: result.imageUrl,
          compressedImage: result.compressedImage,
        }),
      }).catch((err) => {
        console.error("Background processing failed:", err);
      });
    } catch (error: any) {
      console.error("Successfully caught and contained pipeline crash:", error);
      setIsIngesting(false);

      // 🚀 THE SANITIZER FIX: Parse out raw tech jargon for a premium UX
      const rawMessage = error.message || "";
      const status = error.status;
      let cleanMessage =
        "Our fashion engine is currently experiencing high traffic. Your file is safe—please try again shortly.";

      if (
        rawMessage.includes("401") ||
        rawMessage.includes("credentials") ||
        rawMessage.includes("Unauthorized")
      ) {
        cleanMessage =
          "Authentication gateway mismatch. Please verify system environment API configurations.";
      } else if (rawMessage.includes("429") || rawMessage.includes("Quota")) {
        cleanMessage =
          "You've reached the upload limit for now. Please wait a minute before trying again.";
      } else if (status === 403) {
        cleanMessage = rawMessage;
      } else if (rawMessage.includes("Ingestion gateway rejected")) {
        cleanMessage =
          "This image format or quality could not be parsed securely. Try uploading a direct screenshot or high-contrast photo.";
      }

      // Set the beautiful clean string to your drawer UI state
      setLocalError(cleanMessage);

      // Keep a clean generic toast alert
      toast.error("Analysis interrupted.");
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
                {isIngesting
                  ? "Processing Vibe"
                  : localError
                    ? "Upload Interrupted"
                    : "New Entry"}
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
            {localError && (
              /* 5. 🚀 NEW: Render an elegant minimal warning panel inside the drawer */
              <div className="mb-6 p-4 border border-amber-200 bg-amber-50/50 rounded-xl space-y-3">
                <div className="flex items-start gap-2.5 text-amber-800 text-xs leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold block mb-0.5">
                      Gateway Processing Error
                    </strong>
                    {localError}
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="text-[11px] font-medium tracking-wide uppercase bg-slate-900 text-white py-1.5 px-3 rounded hover:bg-slate-800 transition-colors"
                >
                  Try Again Later
                </button>
              </div>
            )}

            {!isIngesting ? (
              <div
                className="group relative h-[50vh] border border-[#E5E5E5] flex flex-col items-center justify-center cursor-pointer hover:border-[#1A1A1A] transition-all duration-500"
                onClick={() => fileInputRef.current?.click()}
              >
                {imagePreview ? (
                  /* Keep the file preview visible so they know what broke */
                  <img
                    src={imagePreview}
                    className="w-full h-full object-cover opacity-40 grayscale"
                  />
                ) : (
                  <div className="text-center space-y-4">
                    <Upload className="w-6 h-6 mx-auto text-[#1A1A1A] group-hover:-translate-y-1 transition-transform" />
                    <p className="text-sm font-light">Select Image</p>
                    <p className="text-[10px] uppercase tracking-widest text-[#999999]">
                      Automated Ingestion
                    </p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleStartIngestion}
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

          {/* small tip to add only one item image */}
          <div className="mt-6 rounded-2xl border border-amber-100 bg-amber-50/40 p-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                <span className="text-lg">💡</span>
              </div>

              <div>
                <h5 className="text-sm font-semibold text-zinc-900">
                  Best results
                </h5>

                <p className="mt-1 text-xs leading-5 text-zinc-600">
                  Upload{" "}
                  <span className="font-medium text-zinc-900">one garment</span>{" "}
                  per image for the most accurate analysis.
                </p>

                <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                  Shirt • Pants • Dress • Shoes
                </p>
              </div>
            </div>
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
