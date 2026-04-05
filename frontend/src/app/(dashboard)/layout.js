"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import NotificationCenter from "@/components/NotificationCenter";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({ children }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/sign-in");
    }
  }, [isAuthenticated, loading, router]);

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white/60">
        Checking authentication...
      </div>
    );
  }

  return (
    <>
      <Sidebar />
      <Topbar onOpenNotifications={() => setNotificationsOpen(true)} />
      <NotificationCenter
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
      {children}
    </>
  );
}
