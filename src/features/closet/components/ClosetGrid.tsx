"use client";

import React, { useState, useEffect, useCallback } from "react";
import EmptyState from "./EmptyState";
import WardrobeCard from "./WardrobeCard";
import { createClient } from "@/utils/supabase/client";
import type { Database } from "@/types/database.types";
import type { User } from "@supabase/supabase-js";

type WardrobeItem = Database["public"]["Tables"]["items"]["Row"];

interface ClosetGridProps {
  onAddItem?: () => void;
  onEditItem?: (item: WardrobeItem) => void;
}

export default function ClosetGrid({ onAddItem, onEditItem }: ClosetGridProps) {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const supabase = createClient();

  // 1. Handle Authentication State
  useEffect(() => {
    const checkUser = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        setUser(user);
      } catch (err) {
        console.error("❌ Auth check failed:", err);
      } finally {
        setAuthLoading(false);
      }
    };

    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  // 2. Fetch initial data
  useEffect(() => {
    const fetchItems = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const { data, error } = await supabase
          .from("items")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(20);

        if (error) {
          console.error("❌ Error fetching items:", error);
          setItems([]);
        } else {
          setItems(data || []);
          setHasMore((data?.length || 0) >= 20);
        }
      } catch (err) {
        console.error("❌ Unexpected error:", err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading) {
      fetchItems();
    }
  }, [user, authLoading, supabase]);

  /** * CHANGE: Added Realtime Subscription
   * This listens for database changes and updates the UI instantly.
   */
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`closet_realtime_${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*", // Listen for INSERT and UPDATE
          schema: "public",
          table: "items",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newItem = payload.new as WardrobeItem;
            setItems((prev) => {
              // Avoid duplicates if fetch and realtime overlap
              if (prev.some((item) => item.id === newItem.id)) return prev;
              return [newItem, ...prev]; // "Pop" the new item to the top
            });
          }

          if (payload.eventType === "UPDATE") {
            const updatedItem = payload.new as WardrobeItem;
            setItems((prev) =>
              prev.map((item) =>
                item.id === updatedItem.id ? updatedItem : item,
              ),
            );
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, supabase]);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !user) return;

    setIsLoadingMore(true);

    try {
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .range(page * 20, (page + 1) * 20 - 1);

      if (error) {
        console.error("❌ Error loading more items:", error);
      } else if (data) {
        setItems((prev) => [...prev, ...data]);
        setPage((prev) => prev + 1);
        setHasMore(data.length >= 20);
      }
    } catch (err) {
      console.error("❌ Unexpected error loading more:", err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, page, user, supabase]);

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 100
      ) {
        loadMore();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadMore]);

  const handleFavorite = (item: WardrobeItem) => {
    console.log("Favorited:", item.id);
  };

  const handleWear = (item: WardrobeItem) => {
    console.log("Worn:", item.id);
  };

  if (authLoading || loading) {
    return (
      <div className="closet-grid">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="wardrobe-card">
            <div className="aspect-[3/4] skeleton" />
            <div className="p-4">
              <div className="h-4 w-3/4 skeleton mb-2" />
              <div className="h-3 w-1/2 skeleton" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h3 className="text-xl font-light mb-4">Your closet is waiting</h3>
        <p className="text-[#666666] mb-8">
          Please sign in to view and manage your wardrobe.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return <EmptyState onAddItem={onAddItem} />;
  }

  return (
    <>
      <div className="closet-grid fade-in">
        {items.map((item) => (
          <WardrobeCard
            key={item.id}
            item={item}
            onEdit={onEditItem}
            onFavorite={handleFavorite}
            onWear={handleWear}
          />
        ))}
      </div>

      {isLoadingMore && (
        <div className="flex justify-center py-8">
          <div className="loading-spinner" />
        </div>
      )}
    </>
  );
}
