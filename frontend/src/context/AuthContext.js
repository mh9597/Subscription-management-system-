"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { auth as authAPI } from "@/lib/api";

const AuthContext = createContext(null);

function getStoredAuth() {
  if (typeof window === "undefined") {
    return { token: null, user: null };
  }

  const token = localStorage.getItem("token");
  const savedUser = localStorage.getItem("user");

  return {
    token,
    user: savedUser ? JSON.parse(savedUser) : null,
  };
}

export function AuthProvider({ children }) {
  const [storedAuth] = useState(getStoredAuth);
  const [user, setUser] = useState(storedAuth.user);
  const [token, setToken] = useState(storedAuth.token);
  const [loading] = useState(false);

  const login = async (email, password) => {
    const res = await authAPI.login(email, password);
    const { token: jwt, user: userData } = res.data;
    localStorage.setItem("token", jwt);
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    return res;
  };

  const signup = async (name, email, password) => {
    const res = await authAPI.signup(name, email, password);
    const { token: jwt, user: userData } = res.data;
    localStorage.setItem("token", jwt);
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    return res;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    window.location.href = "/sign-in";
  };

  useEffect(() => {
    const handleForcedLogout = () => {
      setToken(null);
      setUser(null);
    };

    const handleUserRefresh = () => {
      const nextUser = getStoredAuth().user;
      setUser(nextUser);
    };

    const handleStorage = (event) => {
      if (event.key === "user") {
        handleUserRefresh();
      }
    };

    window.addEventListener("auth:logout", handleForcedLogout);
    window.addEventListener("auth:user-updated", handleUserRefresh);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("auth:logout", handleForcedLogout);
      window.removeEventListener("auth:user-updated", handleUserRefresh);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{ user, token, loading, isAuthenticated, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
