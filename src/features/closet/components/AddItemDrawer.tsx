'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { X, Upload, Sparkles, Check } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import toast from 'react-hot-toast';
import type { Database } from '@/types/database.types';

type NewItem = Omit<Database['public']['Tables']['items']['Insert'], 'id' | 'user_id' | 'created_at' | 'updated_at'>;

interface AddItemDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (item: NewItem) => void;
}

type Step = 'upload' | 'details' | 'analyzing' | 'review';

export default function AddItemDrawer({ isOpen, onClose, onSave }: AddItemDrawerProps) {
  console.log("🔵 AddItemDrawer Component Rendered", { isOpen });

  const [currentStep, setCurrentStep] = useState<Step>("upload");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Supabase client once using useMemo to avoid recreation on every render
  const supabase = useMemo(() => {
    return createClient(); // Returns properly typed client with Database schema
  }, []); 

  // Debug: Check if Supabase client is initialized
  useEffect(() => {
    console.log("🟢 Supabase Client Check:", {
      client: !!supabase,
      url: process.env.NEXT_PUBLIC_SUPABASE_URL ? "SET" : "NOT SET",
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "SET" : "NOT SET",
      fullUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      timestamp: new Date().toISOString(),
    });

    // Test Supabase connection
    const testConnection = async () => {
      try {
        console.log("🔍 Testing Supabase connection...");
        const { data, error } = await supabase
          .from("items")
          .select("count")
          .limit(1);
        if (error) {
          console.error("❌ Supabase connection test failed:", error);
        } else {
          console.log("✅ Supabase connection successful");
        }
      } catch (err) {
        console.error("❌ Supabase connection test error:", err);
      }
    };

    if (isOpen) {
      testConnection();
    }
  }, [isOpen]); // Removed supabase from deps as it's memoized and won't change

  // Cleanup polling interval on unmount or when drawer closes
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        console.log("🧹 Cleaning up polling interval");
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, []);

  // Handle ESC key to close drawer
  useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        console.log("⌨️ ESC key pressed, closing drawer");
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscKey);
      return () => {
        document.removeEventListener("keydown", handleEscKey);
      };
    }
  }, [isOpen]);

  const [formData, setFormData] = useState<NewItem>({
    name: "",
    category: "tops",
    subcategory: null,
    color: null,
    brand: null,
    size: null,
    image_url: null,
    tags: [],
    occasions: [],
    seasons: [],
    metadata: {},
  });

  const [aiAnalysis, setAiAnalysis] = useState({
    suggestedTags: [] as string[],
    suggestedOccasions: [] as string[],
    colorDetected: "",
    styleNotes: "",
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("📸 handleImageUpload triggered");
    console.log("📸 Event:", e);
    console.log("📸 Files:", e.target.files);

    const file = e.target.files?.[0];
    console.log("📸 Selected file:", {
      name: file?.name,
      size: file?.size,
      type: file?.type,
      exists: !!file,
    });

    if (file) {
      console.log("📸 Processing file...");
      await processImageFile(file);
    } else {
      console.log("⚠️ No file selected");
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    console.log("🎯 handleDrop triggered");
    e.preventDefault();

    const file = e.dataTransfer.files[0];
    console.log("🎯 Dropped file:", {
      name: file?.name,
      size: file?.size,
      type: file?.type,
      exists: !!file,
    });

    if (file && file.type.startsWith("image/")) {
      console.log("🎯 Processing dropped image...");
      await processImageFile(file);
    } else {
      console.log("⚠️ Invalid file type or no file");
    }
  };

  const processImageFile = async (file: File) => {
    console.log("🔄 processImageFile START", {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      timestamp: new Date().toISOString(),
    });

    try {
      setImageFile(file);
      console.log("✅ File state updated");

      // Show preview immediately
      console.log("🖼️ Creating preview...");
      const reader = new FileReader();
      reader.onloadend = () => {
        console.log("🖼️ Preview created");
        setImagePreview(reader.result as string);
      };
      reader.onerror = (error) => {
        console.error("❌ FileReader error:", error);
      };
      reader.readAsDataURL(file);

      // Store the file for later upload via API
      setImageFile(file);
      console.log("✅ File stored, moving to details step");
      toast.success("Image uploaded successfully!");
      setCurrentStep("details");
    } catch (error) {
      console.error("❌ processImageFile ERROR:", {
        error,
        message: (error as any)?.message,
        stack: (error as any)?.stack,
        timestamp: new Date().toISOString(),
      });
      toast.error(
        `Upload failed: ${(error as any)?.message || "Unknown error"}`,
      );
    }

    console.log("🔄 processImageFile END");
  };

  const handleAnalyze = async () => {
    console.log("🤖 handleAnalyze START", {
      formData,
      imageFile,
      timestamp: new Date().toISOString(),
    });

    // Check required fields
    if (!imageFile) {
      console.error("❌ No image file");
      toast.error("Please upload an image first");
      return;
    }

    if (!formData.name) {
      console.error("❌ No item name");
      toast.error("Please enter an item name");
      return;
    }

    // Get current authenticated user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    console.log("Current Auth User ID:", user?.id);

    if (userError || !user) {
      console.error("❌ Auth error or no user session:", userError);
      toast.error("You must be logged in to add items");
      return;
    }

    setCurrentStep("analyzing");

    try {
      // Create FormData for the API request
      const uploadData = new FormData();
      uploadData.append("file", imageFile);
      uploadData.append("userId", user.id);

      const itemPayload = {
        name: formData.name,
        category: formData.category,
        subcategory: formData.subcategory,
        brand: formData.brand,
        size: formData.size,
        color: formData.color,
        tags: formData.tags,
        occasions: formData.occasions,
        seasons: formData.seasons,
        metadata: formData.metadata,
        user_id: user.id, // Explicitly set user_id in payload
      };

      console.log("Payload User ID:", itemPayload.user_id);
      uploadData.append("itemData", JSON.stringify(itemPayload));

      console.log("📤 Calling /api/ingest...");
      const loadingToast = toast.loading("Analyzing your clothing item...");

      const response = await fetch("/api/ingest", {
        method: "POST",
        body: uploadData,
      });

      toast.dismiss(loadingToast);

      const result = await response.json();
      console.log("📥 API Response:", { status: response.status, result });

      if (response.status === 422) {
        // Non-clothing item detected
        toast.error("VibeFit only accepts clothing. Try a different photo!");
        setCurrentStep("upload");
        setImageFile(null);
        setImagePreview("");
        return;
      } else if (response.status === 500) {
        // AI analysis error
        toast.error(
          "AI Analysis failed. Our robots are confused—please try again.",
        );
        setCurrentStep("details");
        return;
      } else if (!response.ok) {
        // Other errors
        toast.error(result.error || "Something went wrong. Please try again.");
        setCurrentStep("details");
        return;
      }

      // Success
      console.log("✅ Item processed successfully:", result.data);
      toast.success("AI analysis complete!");

      // Update the uploaded image URL
      setUploadedImageUrl(result.data.imageUrl);

      // Set AI analysis results (you can expand this based on actual response)
      setAiAnalysis({
        suggestedTags: result.data.item?.tags || [
          "minimalist",
          "casual",
          "versatile",
        ],
        suggestedOccasions: result.data.item?.occasions || [
          "work",
          "brunch",
          "date night",
        ],
        colorDetected: result.data.item?.color || "#2C3E50",
        styleNotes:
          result.data.item?.metadata?.styleNotes ||
          "Perfect for smart-casual occasions.",
      });

      setFormData((prev) => ({
        ...prev,
        color: result.data.item?.color || null,
        tags: result.data.item?.tags || [],
        occasions: result.data.item?.occasions || [],
        image_url: result.data.imageUrl,
      }));

      setCurrentStep("review");

      // Start polling for AI enrichment if needed
      if (result.data.item?.id) {
        pollForAIEnrichment(result.data.item.id);
      }
    } catch (error) {
      console.error("❌ handleAnalyze ERROR:", {
        error,
        message: (error as any)?.message,
        stack: (error as any)?.stack,
        timestamp: new Date().toISOString(),
      });
      toast.error(
        "AI Analysis failed. Our robots are confused—please try again.",
      );
      setCurrentStep("details");
    }

    console.log("🤖 handleAnalyze END");
  };

  const pollForAIEnrichment = async (itemId: string) => {
    console.log("🔄 Starting AI enrichment polling for item:", itemId);
    let pollAttempts = 0;
    const maxAttempts = 10;

    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    pollIntervalRef.current = setInterval(async () => {
      pollAttempts++;

      if (!supabase) {
        console.log("⏭️ Skipping poll - no Supabase client");
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
        return;
      }

      const { data: updatedItem, error } = await (supabase as any)
        .from("items")
        .select("*")
        .eq("id", itemId)
        .single();

      if (error) {
        console.error("❌ Polling error:", error);
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
        return;
      }

      // Check if AI has enriched the data
      if (updatedItem?.embedding || pollAttempts >= maxAttempts) {
        console.log("✅ AI enrichment complete or timeout");
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }

        // Update with enriched data if available
        if (updatedItem?.tags?.length > 0) {
          setAiAnalysis((prev) => ({
            ...prev,
            suggestedTags: updatedItem.tags || prev.suggestedTags,
            suggestedOccasions:
              updatedItem.occasions || prev.suggestedOccasions,
            colorDetected: updatedItem.color || prev.colorDetected,
          }));
        }
      }
    }, 2000);
  };

  const handleSave = () => {
    console.log("💾 handleSave triggered", formData);
    onSave?.(formData);
    toast.success("Item added to your wardrobe!");
    handleClose();
  };

  const handleClose = () => {
    console.log("🚪 handleClose triggered");

    // Clean up any running polling interval
    if (pollIntervalRef.current) {
      console.log("🧹 Cleaning up polling interval on close");
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }

    setCurrentStep("upload");
    setImageFile(null);
    setImagePreview("");
    setUploadedImageUrl("");
    setFormData({
      name: "",
      category: "tops",
      subcategory: null,
      color: null,
      brand: null,
      size: null,
      image_url: null,
      tags: [],
      occasions: [],
      seasons: [],
      metadata: {},
    });
    onClose();
  };

  // Debug: Log when input ref changes
  useEffect(() => {
    console.log("📎 File input ref:", {
      exists: !!fileInputRef.current,
      element: fileInputRef.current,
      isConnected: fileInputRef.current?.isConnected,
    });
  }, [currentStep]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay with click-away functionality */}
      <div
        className="drawer-overlay cursor-pointer"
        onClick={handleClose}
        aria-label="Close drawer"
      />

      {/* Drawer */}
      <div className="drawer-content slide-in-right">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-[#E5E5E5]">
            <h2 className="text-xl">Add to Wardrobe</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-[#F9F9F9] hover:text-red-500 rounded-full transition-all duration-200 group"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {currentStep === "upload" && (
              <div className="h-full flex flex-col justify-center">
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => {
                    e.preventDefault();
                    console.log("🎯 Drag over");
                  }}
                  className="border-2 border-dashed border-[#E5E5E5] rounded-sm p-12 text-center hover:border-[#999999] transition-colors cursor-pointer"
                  onClick={() => {
                    console.log("🖱️ Upload area clicked");
                    console.log("🖱️ Input ref:", fileInputRef.current);
                    fileInputRef.current?.click();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  aria-label="Click to upload image"
                >
                  <Upload
                    className="w-12 h-12 mx-auto mb-4 text-[#999999]"
                    aria-hidden="true"
                  />
                  <h3 className="mb-2">Upload Image</h3>
                  <p className="text-sm text-[#666666]">
                    Drag and drop or click to browse
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      console.log("📁 File input onChange triggered");
                      handleImageUpload(e);
                    }}
                    className="hidden"
                  />
                </div>
              </div>
            )}

            {currentStep === "details" && (
              <div className="space-y-6">
                {imagePreview && (
                  <div className="aspect-[3/4] max-w-xs mx-auto rounded-sm overflow-hidden bg-[#F9F9F9]">
                    <img
                      src={imagePreview}
                      alt="Upload preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs uppercase tracking-wider text-[#666666] block mb-2">
                    Item Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      console.log("📝 Name changed:", e.target.value);
                      setFormData((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }));
                    }}
                    className="w-full px-0 py-2 border-0 border-b border-[#E5E5E5] focus:border-[#1A1A1A] focus:outline-none transition-colors"
                    placeholder="e.g., Black Silk Blouse"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider text-[#666666] block mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: e.target.value as any,
                      }))
                    }
                    className="w-full px-0 py-2 border-0 border-b border-[#E5E5E5] focus:border-[#1A1A1A] focus:outline-none transition-colors bg-transparent"
                  >
                    <option value="tops">Tops</option>
                    <option value="bottoms">Bottoms</option>
                    <option value="dresses">Dresses</option>
                    <option value="outerwear">Outerwear</option>
                    <option value="shoes">Shoes</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase tracking-wider text-[#666666] block mb-2">
                      Brand
                    </label>
                    <input
                      type="text"
                      value={formData.brand || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          brand: e.target.value,
                        }))
                      }
                      className="w-full px-0 py-2 border-0 border-b border-[#E5E5E5] focus:border-[#1A1A1A] focus:outline-none transition-colors"
                      placeholder="Optional"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-[#666666] block mb-2">
                      Size
                    </label>
                    <input
                      type="text"
                      value={formData.size || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          size: e.target.value,
                        }))
                      }
                      className="w-full px-0 py-2 border-0 border-b border-[#E5E5E5] focus:border-[#1A1A1A] focus:outline-none transition-colors"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <button
                  onClick={async () => {
                    console.log("🤖 Analyze button clicked");
                    console.log("🤖 Button state:", {
                      hasName: !!formData.name,
                      hasImageUrl: !!uploadedImageUrl,
                      formData,
                      uploadedImageUrl,
                    });
                    try {
                      await handleAnalyze();
                    } catch (error) {
                      console.error("❌ Button click error:", error);
                      toast.error(
                        "An error occurred. Check console for details.",
                      );
                    }
                  }}
                  disabled={!formData.name}
                  className="w-full btn-primary flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Analyze with AI
                </button>
              </div>
            )}

            {currentStep === "analyzing" && (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="relative mb-8">
                  <div className="loading-spinner w-12 h-12" />
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-[#1A1A1A]" />
                </div>
                <h3 className="mb-2">Syncing with AI...</h3>
                <p className="text-sm text-[#666666]">
                  Analyzing style, colors, and outfit potential
                </p>
              </div>
            )}

            {currentStep === "review" && (
              <div className="space-y-6">
                {imagePreview && (
                  <div className="aspect-[3/4] max-w-xs mx-auto rounded-sm overflow-hidden bg-[#F9F9F9]">
                    <img
                      src={imagePreview}
                      alt="Upload preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-4 bg-[#F9F9F9] rounded-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-[#666666]" />
                    <h3>AI Analysis</h3>
                  </div>
                  <p className="text-sm text-[#666666] mb-4">
                    {aiAnalysis.styleNotes}
                  </p>

                  <div className="space-y-3">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#999999]">
                        Suggested Tags
                      </span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {aiAnalysis.suggestedTags.map((tag, i) => (
                          <span key={i} className="metadata-badge">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#999999]">
                        Best For
                      </span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {aiAnalysis.suggestedOccasions.map((occasion, i) => (
                          <span key={i} className="metadata-badge">
                            {occasion}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleSave}
                  className="w-full btn-primary flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Add to Wardrobe
                </button>
              </div>
            )}
          </div>

          {/* Step Indicator */}
          <div
            className="p-4 sm:p-6 border-t border-[#E5E5E5]"
            role="navigation"
            aria-label="Progress steps"
          >
            <div className="flex items-center justify-between">
              {["upload", "details", "analyzing", "review"].map(
                (step, index) => (
                  <div
                    key={step}
                    className={`flex items-center ${index < 3 ? "flex-1" : ""}`}
                  >
                    <div
                      className={`w-3 h-3 sm:w-2 sm:h-2 rounded-full transition-colors ${
                        currentStep === step ||
                        ["upload", "details", "analyzing", "review"].indexOf(
                          currentStep,
                        ) > index
                          ? "bg-[#1A1A1A]"
                          : "bg-[#E5E5E5]"
                      }`}
                    />
                    {index < 3 && (
                      <div
                        className={`flex-1 h-px mx-2 transition-colors ${
                          ["upload", "details", "analyzing", "review"].indexOf(
                            currentStep,
                          ) > index
                            ? "bg-[#1A1A1A]"
                            : "bg-[#E5E5E5]"
                        }`}
                      />
                    )}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
