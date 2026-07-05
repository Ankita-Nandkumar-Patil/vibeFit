'use client';

import OutfitCanvas from '@/features/styling-engine/components/OutfitCanvas';
import Link from 'next/link';
import { Shirt, Sparkles, LayoutGrid, User } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="studio-container">
      {/* Quick Access Cards */}
      <div className="mb-8 lg:mb-12">
        <h2 className="text-2xl lg:text-3xl font-light mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-2 gap-4">
          {/* grid grid-cols-2 lg:grid-cols-4 gap-4 */}
          <Link
            href="/closet"
            className="group p-4 lg:p-6 bg-white border border-[#E5E5E5] rounded-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <Shirt className="w-6 h-6 lg:w-8 lg:h-8 mb-3 text-[#666666] group-hover:text-[#1A1A1A] transition-colors" />
            <h3 className="text-sm lg:text-base font-medium mb-1">My Closet</h3>
            <p className="text-xs text-[#999999]">Manage your wardrobe</p>
          </Link>
          
          <Link
            href="/style-engine"
            className="group p-4 lg:p-6 bg-white border border-[#E5E5E5] rounded-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <Sparkles className="w-6 h-6 lg:w-8 lg:h-8 mb-3 text-[#666666] group-hover:text-[#1A1A1A] transition-colors" />
            <h3 className="text-sm lg:text-base font-medium mb-1">AI Stylist</h3>
            <p className="text-xs text-[#999999]">Get outfit suggestions</p>
          </Link>
          
          {/* <Link
            href="/onboarding"
            className="group p-4 lg:p-6 bg-white border border-[#E5E5E5] rounded-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <User className="w-6 h-6 lg:w-8 lg:h-8 mb-3 text-[#666666] group-hover:text-[#1A1A1A] transition-colors" />
            <h3 className="text-sm lg:text-base font-medium mb-1">Profile</h3>
            <p className="text-xs text-[#999999]">Update preferences</p>
          </Link> */}
          
          {/* <Link
            href="/dashboard"
            className="group p-4 lg:p-6 bg-white border border-[#E5E5E5] rounded-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <LayoutGrid className="w-6 h-6 lg:w-8 lg:h-8 mb-3 text-[#666666] group-hover:text-[#1A1A1A] transition-colors" />
            <h3 className="text-sm lg:text-base font-medium mb-1">Overview</h3>
            <p className="text-xs text-[#999999]">View statistics</p>
          </Link> */}
        </div>
      </div>

      {/* Main Content */}
      <OutfitCanvas />
    </div>
  );
}