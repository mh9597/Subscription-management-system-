"use client";

import { useEffect, useState } from "react";
import { auth as authAPI, dashboard as dashboardAPI } from "@/lib/api";
import { getRoleChipClass, getRoleLabel } from "@/lib/role";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [teamUsers, setTeamUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const meRes = await authAPI.me();
        const meData = meRes.data;
        setProfile(meData);

        if (String(meData?.role || "").toLowerCase() === "admin") {
          const usersRes = await dashboardAPI.getUsers();
          setTeamUsers(usersRes.data || []);
        }
      } catch (err) {
        setError(err.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const joinedDate = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "--";
  const roleLabel = getRoleLabel(profile?.role);

  return (
    <main className="ml-64 min-h-screen px-8 pb-12 pt-28">
      <header className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-white/40">User Profile</p>
        <h1 className="text-3xl font-bold text-white">Account Overview</h1>
      </header>

      {error ? (
        <div className="mb-6 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">
          {error}
        </div>
      ) : null}

      <section className="glass-panel mb-8 rounded-3xl border border-white/10 p-8">
        {loading ? (
          <p className="text-white/50">Loading profile...</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold text-white">{profile?.name}</h2>
              <p className="mt-1 text-sm text-white/60">{profile?.email}</p>
              <p className="mt-4 max-w-xl text-sm text-white/60">
                Profile access for subscriptions, invoices, and payment workflows. Role-based features are enabled based on your backend user role.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-widest text-white/40">Role Label</p>
              <span className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest ${getRoleChipClass(roleLabel)}`}>
                {roleLabel}
              </span>
              <p className="mt-4 text-xs uppercase tracking-widest text-white/40">Member Since</p>
              <p className="mt-1 text-sm font-semibold text-white">{joinedDate}</p>
            </div>
          </div>
        )}
      </section>

      {roleLabel === "admin" ? (
        <section className="glass-panel rounded-3xl border border-white/10 p-8">
          <h2 className="mb-4 text-xl font-bold text-white">Team Roles</h2>
          <p className="mb-6 text-sm text-white/50">Role labels reflected as `customer`, `admin`, and `internal_user`.</p>
          <div className="space-y-3">
            {teamUsers.length === 0 ? (
              <p className="text-sm text-white/40">No users found.</p>
            ) : (
              teamUsers.map((user) => {
                const userRole = getRoleLabel(user.role);
                return (
                  <div key={user.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                    <div>
                      <p className="text-sm font-semibold text-white">{user.name}</p>
                      <p className="text-xs text-white/50">{user.email}</p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${getRoleChipClass(userRole)}`}>
                      {userRole}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>
      ) : null}
    </main>
  );
}
