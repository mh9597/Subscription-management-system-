 "use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function AuthLayout({ children }) {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white/60">
        Checking authentication...
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Atmospheric Background Glows */}
      <div className="ethereal-glow bg-primary-container top-[-200px] left-[-100px]" />
      <div className="ethereal-glow bg-secondary bottom-[-200px] right-[-100px]" />

      {/* Light Leak Overlay */}
      <div className="fixed inset-0 light-leak pointer-events-none z-0" />

      {/* Content */}
      <div className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
}
