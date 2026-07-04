'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';

export default function DebugPage() {
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;

    const checkEnvironment = async () => {
      console.log("🔍 DEBUG PAGE - Checking environment...");

      const supabase = createClient();

      const info: any = {
        timestamp: new Date().toISOString(),
        environment: {
          supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "NOT SET",
          supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
            ? "SET (hidden)"
            : "NOT SET",
          nodeEnv: process.env.NODE_ENV,
        },
        supabaseClient: {
          exists: !!supabase,
          type: typeof supabase,
        },
        connectionTest: {
          status: "pending" as "pending" | "success" | "failed",
          error: null as null | {
            message: string;
            code: string;
            details: string;
            hint: string;
          },
          data: null as any,
        },
        storageBuckets: null,
      };

      // Test connection
      try {
        console.log("🔍 Testing Supabase connection...");
        const { data, error } = await supabase
          .from("items")
          .select("count")
          .limit(1);

        info.connectionTest = {
          status: error ? "failed" : "success",
          error: error
            ? {
                message: error.message,
                code: error.code,
                details: error.details,
                hint: error.hint,
              }
            : null,
          data: data,
        };

        console.log("🔍 Connection test result:", info.connectionTest);
      } catch (err) {
        info.connectionTest = {
          status: "failed",
          error: { message: String(err), code: "", details: "", hint: "" },
          data: null,
        };
        console.error("🔍 Connection test error:", err);
      }

      // Test storage buckets
      try {
        console.log("🔍 Listing storage buckets...");
        const { data: buckets, error: bucketsError } =
          await supabase.storage.listBuckets();

        info.storageBuckets = {
          status: bucketsError ? "failed" : "success",
          error: bucketsError,
          buckets: buckets?.map((b) => b.name) || [],
          hasWardrobeBucket:
            buckets?.some((b) => b.name === "wardrobe") || false,
        };

        console.log("🔍 Storage buckets:", info.storageBuckets);
      } catch (err) {
        info.storageBuckets = {
          status: "error",
          error: String(err),
          buckets: [],
        };
        console.error("🔍 Storage buckets error:", err);
      }

      setDebugInfo(info);
      console.log("🔍 Full debug info:", info);
    };

    checkEnvironment();
  }, []);

  if (process.env.NODE_ENV === 'production') {
    return (
      <div className="studio-container">
        <h1 className="text-3xl mb-4">Not available</h1>
        <p className="text-sm text-[#666666]">Debug diagnostics are disabled in production.</p>
      </div>
    );
  }

  return (
    <div className="studio-container">
      <h1 className="text-3xl mb-8">Debug Information</h1>

      <div className="space-y-6">
        <div className="p-4 bg-white rounded border border-[#E5E5E5]">
          <h2 className="text-lg font-semibold mb-4">Environment Variables</h2>
          <pre className="text-xs bg-[#F9F9F9] p-4 rounded overflow-x-auto">
            {JSON.stringify(debugInfo.environment, null, 2)}
          </pre>
        </div>

        <div className="p-4 bg-white rounded border border-[#E5E5E5]">
          <h2 className="text-lg font-semibold mb-4">Supabase Client</h2>
          <pre className="text-xs bg-[#F9F9F9] p-4 rounded overflow-x-auto">
            {JSON.stringify(debugInfo.supabaseClient, null, 2)}
          </pre>
        </div>

        <div className="p-4 bg-white rounded border border-[#E5E5E5]">
          <h2 className="text-lg font-semibold mb-4">Connection Test</h2>
          <pre className="text-xs bg-[#F9F9F9] p-4 rounded overflow-x-auto">
            {JSON.stringify(debugInfo.connectionTest, null, 2)}
          </pre>
        </div>

        <div className="p-4 bg-white rounded border border-[#E5E5E5]">
          <h2 className="text-lg font-semibold mb-4">Storage Buckets</h2>
          <pre className="text-xs bg-[#F9F9F9] p-4 rounded overflow-x-auto">
            {JSON.stringify(debugInfo.storageBuckets, null, 2)}
          </pre>
        </div>

        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded">
          <h3 className="font-semibold mb-2">Instructions:</h3>
          <ol className="list-decimal list-inside text-sm space-y-1">
            <li>Open browser console (F12) to see detailed logs</li>
            <li>Check if environment variables are set</li>
            <li>Verify 'wardrobe' bucket exists in storage</li>
            <li>Try uploading an image in /closet route</li>
            <li>Watch console for step-by-step debug output</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
