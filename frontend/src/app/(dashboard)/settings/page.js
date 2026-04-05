"use client";

import { useEffect, useMemo, useState } from "react";
import { auth as authAPI } from "@/lib/api";
import { getRoleChipClass, getRoleLabel } from "@/lib/role";
import {
  DEFAULT_NOTIFICATION_PREFS,
  loadNotificationPrefs,
  saveNotificationPrefs,
} from "@/lib/preferences";
import { useAppPreferences } from "@/context/AppPreferencesContext";

const SECTIONS = [
  { id: "profile", label: "Profile", icon: "person" },
  { id: "security", label: "Security", icon: "security" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
  { id: "preferences", label: "Preferences", icon: "settings_suggest" },
];

export default function Settings() {
  const { preferences, updatePreferences } = useAppPreferences();
  const [activeSection, setActiveSection] = useState("profile");
  const [profile, setProfile] = useState({ name: "", email: "", bio: "", role: "customer" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [notificationPrefs, setNotificationPrefs] = useState(DEFAULT_NOTIFICATION_PREFS);

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const roleLabel = getRoleLabel(profile.role);

  useEffect(() => {
    const storedNotifications = loadNotificationPrefs();
    setNotificationPrefs(storedNotifications);

    authAPI
      .me()
      .then((res) => {
        setProfile({
          name: res.data?.name || "",
          email: res.data?.email || "",
          role: res.data?.role || "customer",
          bio: "Tech strategist and design enthusiast. Managing digital footprints across multiple services.",
        });
      })
      .catch((err) => setError(err.message || "Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const activeSession = useMemo(
    () => ({
      device: "Current browser session",
      location: Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown timezone",
      state: "Active now",
    }),
    []
  );

  const updateLocalUser = (nextUser) => {
    const previous = JSON.parse(localStorage.getItem("user") || "{}");
    localStorage.setItem("user", JSON.stringify({ ...previous, ...nextUser }));
    window.dispatchEvent(new Event("auth:user-updated"));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setMessage("");
    setError("");
    try {
      const res = await authAPI.updateProfile({ name: profile.name, email: profile.email });
      const updated = {
        name: res.data?.name || profile.name,
        email: res.data?.email || profile.email,
        role: res.data?.role || profile.role || "customer",
      };
      setProfile((prev) => ({ ...prev, ...updated }));
      updateLocalUser(updated);
      setMessage("Profile updated.");
    } catch (err) {
      setError(err.message || "Profile update failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    setMessage("");
    setError("");

    if (passwords.currentPassword === passwords.newPassword) {
      setSavingPassword(false);
      setError("New password must be different from current password.");
      return;
    }

    try {
      await authAPI.changePassword(passwords.currentPassword, passwords.newPassword);
      setPasswords({ currentPassword: "", newPassword: "" });
      setMessage("Password updated.");
    } catch (err) {
      setError(err.message || "Password update failed");
    } finally {
      setSavingPassword(false);
    }
  };

  const toggleNotification = (key) => {
    const next = { ...notificationPrefs, [key]: !notificationPrefs[key] };
    setNotificationPrefs(next);
    saveNotificationPrefs(next);
    setMessage("Notification preferences saved.");
    setError("");
  };

  const updatePreference = (patch) => {
    updatePreferences(patch);
    setMessage("App preferences saved.");
    setError("");
  };

  return (
    <main className="ml-64 min-h-screen pt-24">
      <div className="mx-auto max-w-6xl px-6 pb-12">
        <header className="mb-12">
          <h1 className="mb-2 text-4xl font-extrabold tracking-tight font-headline text-white">Settings</h1>
          <p className="font-body text-white/60">Manage your account configurations and system preferences.</p>
          <span
            className={`mt-4 inline-flex rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${getRoleChipClass(
              roleLabel
            )}`}
          >
            Role: {roleLabel}
          </span>
        </header>

        {error && (
          <div className="mb-6 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-6 rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm text-primary">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <nav className="space-y-1 lg:col-span-3">
            {SECTIONS.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-4 text-left transition-all ${
                    isActive
                      ? "border-l-2 border-primary bg-white/5 text-primary"
                      : "text-white/40 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="material-symbols-outlined">{section.icon}</span>
                  <span className="font-medium">{section.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="space-y-8 lg:col-span-9">
            {activeSection === "profile" ? (
              <section className="glass-card rounded-2xl p-8">
                <h2 className="mb-8 flex items-center gap-2 text-xl font-bold font-headline">
                  <span className="h-6 w-1.5 rounded-full bg-primary" />
                  Profile Information
                </h2>
                {loading ? (
                  <p className="text-white/50">Loading profile...</p>
                ) : (
                  <form onSubmit={handleProfileSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-white/40">Full Name</label>
                        <input
                          type="text"
                          value={profile.name}
                          onChange={(e) => setProfile((prev) => ({ ...prev, name: e.target.value }))}
                          className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-lowest px-4 py-3 text-sm text-white"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-white/40">Email Address</label>
                        <input
                          type="email"
                          value={profile.email}
                          onChange={(e) => setProfile((prev) => ({ ...prev, email: e.target.value }))}
                          className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-lowest px-4 py-3 text-sm text-white"
                          required
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-xs uppercase tracking-widest text-white/40">Bio</label>
                        <textarea
                          rows={3}
                          value={profile.bio}
                          onChange={(e) => setProfile((prev) => ({ ...prev, bio: e.target.value }))}
                          className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-lowest px-4 py-3 text-sm text-white"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="rounded-xl bg-primary-container px-8 py-3 font-bold text-on-primary-container disabled:opacity-50"
                      >
                        {savingProfile ? "Updating..." : "Update Profile"}
                      </button>
                    </div>
                  </form>
                )}
              </section>
            ) : null}

            {activeSection === "security" ? (
              <section className="glass-card rounded-2xl p-8">
                <h2 className="mb-8 flex items-center gap-2 text-xl font-bold font-headline">
                  <span className="h-6 w-1.5 rounded-full bg-primary" />
                  Security And Access
                </h2>
                <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-white/40">Current Password</label>
                    <input
                      type="password"
                      value={passwords.currentPassword}
                      onChange={(e) =>
                        setPasswords((prev) => ({ ...prev, currentPassword: e.target.value }))
                      }
                      className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-lowest px-4 py-3 text-sm text-white"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-white/40">New Password</label>
                    <input
                      type="password"
                      minLength={6}
                      value={passwords.newPassword}
                      onChange={(e) => setPasswords((prev) => ({ ...prev, newPassword: e.target.value }))}
                      className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-lowest px-4 py-3 text-sm text-white"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="rounded-xl border border-outline-variant/20 px-6 py-3 text-sm font-medium text-white disabled:opacity-50"
                    >
                      {savingPassword ? "Updating..." : "Change Password"}
                    </button>
                  </div>
                </form>
                <div className="mt-8 border-t border-white/5 pt-6">
                  <h3 className="mb-4 text-sm font-bold text-white">Active Sessions</h3>
                  <div className="rounded-xl border border-outline-variant/5 bg-surface-container-lowest p-4">
                    <p className="text-sm font-medium text-white">{activeSession.device}</p>
                    <p className="text-[10px] text-white/40">{activeSession.location}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                      {activeSession.state}
                    </p>
                  </div>
                </div>
              </section>
            ) : null}

            {activeSection === "notifications" ? (
              <section className="glass-card rounded-2xl p-8">
                <h2 className="mb-8 flex items-center gap-2 text-xl font-bold font-headline">
                  <span className="h-6 w-1.5 rounded-full bg-primary" />
                  Notification Settings
                </h2>
                <div className="space-y-6">
                  {[
                    { key: "email", title: "Email Notifications", desc: "Receive updates and newsletters via email." },
                    { key: "push", title: "Push Notifications", desc: "Get real-time alerts on your devices." },
                    {
                      key: "billing",
                      title: "Billing Alerts",
                      desc: "Upcoming renewal reminders and payment status notifications.",
                    },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between border-b border-white/5 pb-4 last:border-b-0"
                    >
                      <div>
                        <h3 className="text-sm font-bold text-white">{item.title}</h3>
                        <p className="mt-1 text-xs text-white/40">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleNotification(item.key)}
                        className={`h-6 w-11 rounded-full transition-colors ${
                          notificationPrefs[item.key] ? "bg-primary-container" : "bg-surface-container-high"
                        }`}
                      >
                        <span
                          className={`block h-5 w-5 translate-y-[2px] rounded-full bg-white transition-transform ${
                            notificationPrefs[item.key] ? "translate-x-5" : "translate-x-0.5"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {activeSection === "preferences" ? (
              <section className="glass-card rounded-2xl p-8">
                <h2 className="mb-8 flex items-center gap-2 text-xl font-bold font-headline">
                  <span className="h-6 w-1.5 rounded-full bg-primary" />
                  App Preferences
                </h2>
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                  <div className="space-y-4">
                    <label className="text-xs uppercase tracking-widest text-white/40">Theme Selection</label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: "obsidian", label: "Obsidian", icon: "dark_mode" },
                        { id: "ethereal", label: "Ethereal", icon: "light_mode" },
                        { id: "system", label: "System", icon: "settings_brightness" },
                      ].map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => updatePreference({ theme: theme.id })}
                          className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-[10px] font-bold uppercase ${
                            preferences.theme === theme.id
                              ? "border-primary/40 bg-primary/10 text-primary"
                              : "border-outline-variant/10 text-white/40 hover:text-white"
                          }`}
                        >
                          <span className="material-symbols-outlined">{theme.icon}</span>
                          {theme.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-white/40">Language</label>
                      <select
                        value={preferences.language}
                        onChange={(e) => updatePreference({ language: e.target.value })}
                        className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-lowest px-4 py-3 text-sm text-white"
                      >
                        <option value="en-uk">English (UK)</option>
                        <option value="en-us">English (US)</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-white/40">Currency Display</label>
                      <select
                        value={preferences.currency}
                        onChange={(e) => updatePreference({ currency: e.target.value })}
                        className="w-full rounded-xl border border-outline-variant/10 bg-surface-container-lowest px-4 py-3 text-sm text-white"
                      >
                        <option value="usd">USD ($)</option>
                        <option value="inr">INR (Rs)</option>
                        <option value="eur">EUR (EUR)</option>
                        <option value="gbp">GBP (GBP)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}


