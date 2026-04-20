'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { X, Upload, Sparkles, Check } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import type { Database } from '@/types/database.types';

type NewItem = Omit<Database['public']['Tables']['items']['Insert'], 'id' | 'user_id' | 'created_at' | 'updated_at'>;

interface AddItemDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (item: NewItem) => void;
}

type Step = 'upload' | 'details' | 'analyzing' | 'review';

export default function AddItemDrawer({ isOpen, onClose, onSave }: AddItemDrawerProps) {
  console.log('🔵 AddItemDrawer Component Rendered', { isOpen });
  
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Initialize Supabase client once using useMemo to avoid recreation on every render
  const supabase = useMemo(() => {
    return createClient(); // Returns properly typed client with Database schema
  }, []);
  
  // Debug: Check if Supabase client is initialized
  useEffect(() => {
    console.log('🟢 Supabase Client Check:', {
      client: !!supabase,
      url: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'NOT SET',
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET',
      fullUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      timestamp: new Date().toISOString()
    });
    
    // Test Supabase connection
    const testConnection = async () => {
      try {
        console.log('🔍 Testing Supabase connection...');
        const { data, error } = await supabase.from('items').select('count').limit(1);
        if (error) {
          console.error('❌ Supabase connection test failed:', error);
        } else {
          console.log('✅ Supabase connection successful');
        }
      } catch (err) {
        console.error('❌ Supabase connection test error:', err);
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
        console.log('🧹 Cleaning up polling interval');
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, []);

  // Handle ESC key to close drawer
  useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        console.log('⌨️ ESC key pressed, closing drawer');
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      return () => {
        document.removeEventListener('keydown', handleEscKey);
      };
    }
  }, [isOpen]);
  
  const [formData, setFormData] = useState<NewItem>({
    name: '',
    category: 'tops',
    subcategory: null,
    color: null,
    brand: null,
    size: null,
    image_url: null,
    tags: [],
    occasions: [],
    seasons: [],
    metadata: {}
  });

  const [aiAnalysis, setAiAnalysis] = useState({
    suggestedTags: [] as string[],
    suggestedOccasions: [] as string[],
    colorDetected: '',
    styleNotes: ''
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('📸 handleImageUpload triggered');
    console.log('📸 Event:', e);
    console.log('📸 Files:', e.target.files);
    
    const file = e.target.files?.[0];
    console.log('📸 Selected file:', {
      name: file?.name,
      size: file?.size,
      type: file?.type,
      exists: !!file
    });
    
    if (file) {
      console.log('📸 Processing file...');
      await processImageFile(file);
    } else {
      console.log('⚠️ No file selected');
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    console.log('🎯 handleDrop triggered');
    e.preventDefault();
    
    const file = e.dataTransfer.files[0];
    console.log('🎯 Dropped file:', {
      name: file?.name,
      size: file?.size,
      type: file?.type,
      exists: !!file
    });
    
    if (file && file.type.startsWith('image/')) {
      console.log('🎯 Processing dropped image...');
      await processImageFile(file);
    } else {
      console.log('⚠️ Invalid file type or no file');
    }
  };

  const processImageFile = async (file: File) => {
    console.log('🔄 processImageFile START', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      timestamp: new Date().toISOString()
    });
    
    try {
      setImageFile(file);
      console.log('✅ File state updated');
      
      // Show preview immediately
      console.log('🖼️ Creating preview...');
      const reader = new FileReader();
      reader.onloadend = () => {
        console.log('🖼️ Preview created');
        setImagePreview(reader.result as string);
      };
      reader.onerror = (error) => {
        console.error('❌ FileReader error:', error);
      };
      reader.readAsDataURL(file);

      // Upload to Supabase Storage
      console.log('☁️ Starting Supabase upload...');
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;
      
      console.log('☁️ Upload details:', {
        bucket: 'wardrobe',
        filePath: filePath,
        fileExt: fileExt,
        timestamp: new Date().toISOString()
      });

      console.log('☁️ Calling supabase.storage.upload...');
      const { data: storageData, error: storageError } = await supabase.storage
        .from('wardrobe')
        .upload(filePath, file);

      console.log('☁️ Upload response:', {
        success: !storageError,
        data: storageData,
        error: storageError,
        timestamp: new Date().toISOString()
      });

      if (storageError) {
        console.error('❌ Storage error details:', {
          message: storageError.message,
          error: storageError,
          statusCode: (storageError as any)?.statusCode,
          details: JSON.stringify(storageError, null, 2)
        });
        alert(`Upload failed: ${storageError.message}`);
        return;
      }

      console.log('✅ File uploaded successfully:', storageData);

      // Get the Public URL
      console.log('🔗 Getting public URL...');
      const { data: urlData } = supabase.storage
        .from('wardrobe')
        .getPublicUrl(filePath);
      
      const publicUrl = urlData?.publicUrl;
      console.log('🔗 Public URL:', publicUrl);

      if (!publicUrl) {
        console.error('❌ Failed to get public URL');
        alert('Failed to get public URL for uploaded image');
        return;
      }

      setUploadedImageUrl(publicUrl);
      console.log('✅ Upload complete, moving to details step');
      setCurrentStep('details');
      
    } catch (error) {
      console.error('❌ processImageFile ERROR:', {
        error,
        message: (error as any)?.message,
        stack: (error as any)?.stack,
        timestamp: new Date().toISOString()
      });
      alert(`Upload failed: ${(error as any)?.message || 'Unknown error'}`);
    }
    
    console.log('🔄 processImageFile END');
  };

  const handleAnalyze = async () => {
    console.log('🤖 handleAnalyze START', {
      formData,
      uploadedImageUrl,
      timestamp: new Date().toISOString()
    });
    
    // Check required fields
    if (!uploadedImageUrl) {
      console.error('❌ No uploaded image URL');
      alert('Please upload an image first');
      return;
    }
    
    if (!formData.name) {
      console.error('❌ No item name');
      alert('Please enter an item name');
      return;
    }
    
    setCurrentStep('analyzing');
    
    try {
      // Insert into the 'items' table with status 'processing'
      console.log('💾 Inserting item into database...');
      
      // Using the specific user ID for testing
      const userId = '0a1c549e-e13a-492d-9297-238d7656242a';
      console.log('📝 Using user ID:', userId);
      
      // Insert with all required fields to satisfy TypeScript
      const insertData: Database['public']['Tables']['items']['Insert'] = {
        user_id: userId,
        name: formData.name,
        category: formData.category,
        image_url: uploadedImageUrl,
        // Include all fields with defaults to satisfy the type
        subcategory: null,
        color: null,
        brand: formData.brand || null,
        size: formData.size || null,
        embedding: null,
        metadata: {},
        tags: [],
        occasions: [],
        seasons: [],
        last_worn: null,
        wear_count: 0,
        cost: null
      };
      
      console.log('💾 Insert data:', insertData);
      console.log('💾 About to call supabase.insert...');
      
      const { data: insertedItem, error: dbError } = await (supabase
        .from('items')
        .insert([insertData] as any)
        .select()
        .single()) as { 
          data: Database['public']['Tables']['items']['Row'] | null; 
          error: any 
        };

      console.log('💾 Database response:', {
        success: !dbError,
        data: insertedItem,
        error: dbError,
        timestamp: new Date().toISOString()
      });

      if (dbError) {
        console.error('❌ Database error details:', {
          message: dbError.message,
          code: dbError.code,
          details: dbError.details,
          hint: dbError.hint,
          fullError: JSON.stringify(dbError, null, 2)
        });
        alert(`Database error: ${dbError.message}`);
        setCurrentStep('details');
        return;
      }

      console.log('✅ Item inserted successfully:', insertedItem);

      // Poll for AI analysis results
      console.log('🔄 Starting polling for AI results...');
      let pollAttempts = 0;
      const maxAttempts = 30;
      
      // Clear any existing interval before starting a new one
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      
      pollIntervalRef.current = setInterval(async () => {
        pollAttempts++;
        console.log(`🔄 Poll attempt ${pollAttempts}/${maxAttempts}`);
        
        const { data: updatedItem, error } = await supabase
          .from('items')
          .select('*')
          .eq('id', insertedItem!.id)
          .single() as {
            data: Database['public']['Tables']['items']['Row'] | null;
            error: any
          };
        
        if (error) {
          console.error('❌ Polling error:', error);
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
          }
          setCurrentStep('review');
          return;
        }
        
        console.log('🔄 Poll result:', {
          hasTags: !!(updatedItem?.tags && updatedItem.tags.length > 0),
          tags: updatedItem?.tags,
          updatedItem
        });
        
        // Check if AI analysis is complete
        if (updatedItem?.tags && updatedItem.tags.length > 0) {
          console.log('✅ AI analysis complete');
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
          }
          
          setAiAnalysis({
            suggestedTags: updatedItem?.tags || ['minimalist', 'casual', 'versatile'],
            suggestedOccasions: updatedItem?.occasions || ['work', 'brunch', 'date night'],
            colorDetected: updatedItem?.color || '#2C3E50',
            styleNotes: (updatedItem?.metadata as any)?.styleNotes || 'Perfect for smart-casual occasions.'
          });
          
          setFormData(prev => ({
            ...prev,
            color: updatedItem?.color || null,
            tags: updatedItem?.tags || [],
            occasions: updatedItem?.occasions || [],
            image_url: uploadedImageUrl
          }));
          
          setCurrentStep('review');
        } else if (pollAttempts >= maxAttempts) {
          console.log('⏱️ Polling timeout, using fallback data');
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
          }
          
          setAiAnalysis({
            suggestedTags: ['minimalist', 'casual', 'versatile'],
            suggestedOccasions: ['work', 'brunch', 'date night'],
            colorDetected: '#2C3E50',
            styleNotes: 'Perfect for smart-casual occasions.'
          });
          
          setFormData(prev => ({
            ...prev,
            color: '#2C3E50',
            tags: ['minimalist', 'casual', 'versatile'],
            occasions: ['work', 'brunch', 'date night'],
            image_url: uploadedImageUrl
          }));
          
          setCurrentStep('review');
        }
      }, 1000);
      
    } catch (error) {
      console.error('❌ handleAnalyze ERROR:', {
        error,
        message: (error as any)?.message,
        stack: (error as any)?.stack,
        timestamp: new Date().toISOString()
      });
      alert(`Analysis failed: ${(error as any)?.message || 'Unknown error'}`);
      setCurrentStep('details');
      
      // Log additional debugging info
      console.error('❌ Debug info:', {
        uploadedImageUrl,
        formData,
        supabaseClient: !!supabase,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL
      });
    }
    
    console.log('🤖 handleAnalyze END');
  };

  const handleSave = () => {
    console.log('💾 handleSave triggered', formData);
    onSave?.(formData);
    handleClose();
  };

  const handleClose = () => {
    console.log('🚪 handleClose triggered');
    
    // Clean up any running polling interval
    if (pollIntervalRef.current) {
      console.log('🧹 Cleaning up polling interval on close');
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    
    setCurrentStep('upload');
    setImageFile(null);
    setImagePreview('');
    setUploadedImageUrl('');
    setFormData({
      name: '',
      category: 'tops',
      subcategory: null,
      color: null,
      brand: null,
      size: null,
      image_url: null,
      tags: [],
      occasions: [],
      seasons: [],
      metadata: {}
    });
    onClose();
  };

  // Debug: Log when input ref changes
  useEffect(() => {
    console.log('📎 File input ref:', {
      exists: !!fileInputRef.current,
      element: fileInputRef.current,
      isConnected: fileInputRef.current?.isConnected
    });
  }, [currentStep]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="drawer-overlay" onClick={handleClose} />

      {/* Drawer */}
      <div className="drawer-content">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-[#E5E5E5]">
            <h2 className="text-xl">Add to Wardrobe</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-[#F9F9F9] rounded-full transition-colors"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {currentStep === 'upload' && (
              <div className="h-full flex flex-col justify-center">
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => {
                    e.preventDefault();
                    console.log('🎯 Drag over');
                  }}
                  className="border-2 border-dashed border-[#E5E5E5] rounded-sm p-12 text-center hover:border-[#999999] transition-colors cursor-pointer"
                  onClick={() => {
                    console.log('🖱️ Upload area clicked');
                    console.log('🖱️ Input ref:', fileInputRef.current);
                    fileInputRef.current?.click();
                  }}
                >
                  <Upload className="w-12 h-12 mx-auto mb-4 text-[#999999]" />
                  <h3 className="mb-2">Upload Image</h3>
                  <p className="text-sm text-[#666666]">
                    Drag and drop or click to browse
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      console.log('📁 File input onChange triggered');
                      handleImageUpload(e);
                    }}
                    className="hidden"
                  />
                </div>
              </div>
            )}

            {currentStep === 'details' && (
              <div className="space-y-6">
                {imagePreview && (
                  <div className="aspect-[3/4] max-w-xs mx-auto rounded-sm overflow-hidden bg-[#F9F9F9]">
                    <img src={imagePreview} alt="Upload preview" className="w-full h-full object-cover" />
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
                      console.log('📝 Name changed:', e.target.value);
                      setFormData(prev => ({ ...prev, name: e.target.value }));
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
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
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
                      value={formData.brand || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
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
                      value={formData.size || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))}
                      className="w-full px-0 py-2 border-0 border-b border-[#E5E5E5] focus:border-[#1A1A1A] focus:outline-none transition-colors"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <button
                  onClick={async () => {
                    console.log('🤖 Analyze button clicked');
                    console.log('🤖 Button state:', {
                      hasName: !!formData.name,
                      hasImageUrl: !!uploadedImageUrl,
                      formData,
                      uploadedImageUrl
                    });
                    try {
                      await handleAnalyze();
                    } catch (error) {
                      console.error('❌ Button click error:', error);
                      alert('An error occurred. Check console for details.');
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

            {currentStep === 'analyzing' && (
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

            {currentStep === 'review' && (
              <div className="space-y-6">
                {imagePreview && (
                  <div className="aspect-[3/4] max-w-xs mx-auto rounded-sm overflow-hidden bg-[#F9F9F9]">
                    <img src={imagePreview} alt="Upload preview" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="p-4 bg-[#F9F9F9] rounded-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-[#666666]" />
                    <h3>AI Analysis</h3>
                  </div>
                  <p className="text-sm text-[#666666] mb-4">{aiAnalysis.styleNotes}</p>
                  
                  <div className="space-y-3">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#999999]">Suggested Tags</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {aiAnalysis.suggestedTags.map((tag, i) => (
                          <span key={i} className="metadata-badge">{tag}</span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#999999]">Best For</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {aiAnalysis.suggestedOccasions.map((occasion, i) => (
                          <span key={i} className="metadata-badge">{occasion}</span>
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
          <div className="p-6 border-t border-[#E5E5E5]">
            <div className="flex items-center justify-between">
              {['upload', 'details', 'analyzing', 'review'].map((step, index) => (
                <div
                  key={step}
                  className={`flex items-center ${
                    index < 3 ? 'flex-1' : ''
                  }`}
                >
                  <div
                    className={`w-2 h-2 rounded-full transition-colors ${
                      currentStep === step || 
                      ['upload', 'details', 'analyzing', 'review'].indexOf(currentStep) > index
                        ? 'bg-[#1A1A1A]'
                        : 'bg-[#E5E5E5]'
                    }`}
                  />
                  {index < 3 && (
                    <div
                      className={`flex-1 h-px mx-2 transition-colors ${
                        ['upload', 'details', 'analyzing', 'review'].indexOf(currentStep) > index
                          ? 'bg-[#1A1A1A]'
                          : 'bg-[#E5E5E5]'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}