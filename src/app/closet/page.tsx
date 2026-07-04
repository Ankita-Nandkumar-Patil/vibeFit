'use client';

import React, { useState } from 'react';
import ClosetGrid from '@/features/closet/components/ClosetGrid';
// import SearchBar from '@/features/closet/components/SearchBar';
import AddItemDrawer from '@/features/closet/components/AddItemDrawer';
// import StyleSuggestions from '@/features/closet/components/StyleSuggestions';
import { Plus } from 'lucide-react';
import type { Database } from '@/types/database.types';

type WardrobeItem = Database['public']['Tables']['items']['Row'];

export default function ClosetPage() {
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAISearch, setIsAISearch] = useState(false);

  const handleSearch = (query: string, isAI: boolean) => {
    setSearchQuery(query);
    setIsAISearch(isAI);
    // Implement search logic here
    console.log('Searching:', { query, isAI });
  };

  const handleAddItem = () => {
    setIsAddDrawerOpen(true);
  };

  const handleSaveItem = (item: any) => {
    // Implement save logic with Supabase
    console.log('Saving item:', item);
  };

  const handleEditItem = (item: WardrobeItem) => {
    // Implement edit logic
    console.log('Editing item:', item);
  };

  return (
    <div className="min-h-screen bg-[#F9F9F9]">
      {/* Header with Search */}
      <div className="sticky top-0 z-10 bg-[#F9F9F9]/95 backdrop-blur-sm border-b border-[#E5E5E5]">
        <div className="studio-container py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <h1 className="text-4xl md:text-5xl">My Closet</h1>
            <div className="flex items-center gap-4">
              {/* <SearchBar onSearch={handleSearch} /> */}
              <button
                onClick={handleAddItem}
                className="btn-primary flex items-center gap-2 whitespace-nowrap"
                aria-label="Add new item"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Item</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="studio-container">
        <ClosetGrid 
          onAddItem={handleAddItem}
          onEditItem={handleEditItem}
        />
      </div>

      {/* Add Item Drawer */}
      <AddItemDrawer
        isOpen={isAddDrawerOpen}
        onClose={() => setIsAddDrawerOpen(false)}
        // onSave={handleSaveItem}
      />

      {/* Style Suggestions Sidebar */}
      {/* <StyleSuggestions wardrobeCount={0} /> */}

      {/* Floating Action Button for Mobile */}
      <button
        onClick={handleAddItem}
        className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-[#1A1A1A] text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform z-20"
        aria-label="Add new item"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}