'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import FeatureCard from './FeatureCard';

export default function DashboardLayout() {
  const router = useRouter();

  const features = [
    {
      id: 'closet',
      title: 'My Closet',
      description: 'View and organize your digital wardrobe',
      onClick: () => router.push('/closet')
    },
    {
      id: 'style',
      title: 'Style Me',
      description: 'Get AI-powered outfit recommendations',
      onClick: () => router.push('/style')
    },
    {
      id: 'add',
      title: 'Add Items',
      description: 'Expand your wardrobe collection',
      onClick: () => router.push('/closet/add')
    },
    {
      id: 'profile',
      title: 'My Profile',
      description: 'Manage your style preferences',
      onClick: () => router.push('/profile')
    }
  ];

  // Placeholder stats - will be dynamic with backend
  const stats = {
    items: 12,
    outfits: 0,
    favorites: 0
  };

  return (
    <div className="w-full">
      <div className="mb-16">
        <h1 className="text-5xl font-extralight tracking-tighter mb-4">
          Welcome to your Almirah
        </h1>
        <p className="text-sm text-zinc-500">
          Your personal AI fashion designer & digital closet
        </p>
      </div>

      <div className="grid grid-cols-3 gap-8 mb-16 p-8 bg-zinc-50">
        <div className="text-center">
          <div className="text-3xl font-extralight mb-2">{stats.items}</div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-600">
            Wardrobe Items
          </div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-extralight mb-2">{stats.outfits}</div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-600">
            Outfits Created
          </div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-extralight mb-2">{stats.favorites}</div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-600">
            Favorites
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {features.map((feature) => (
          <FeatureCard
            key={feature.id}
            title={feature.title}
            description={feature.description}
            onClick={feature.onClick}
          />
        ))}
      </div>

      <div className="mt-16 pt-8 border-t border-zinc-100">
        <button
          onClick={() => router.push('/')}
          className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 hover:text-zinc-600 transition-colors duration-300"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}