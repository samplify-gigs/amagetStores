"use client";

import { createContext, useContext, useEffect, useState } from "react";

type User = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  email_verified: boolean;
  roles: string[];
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function refreshUser() {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASEURL}/auth/me`,
        {
          method: "GET",
          credentials: "include",
        },
      );

      if (!response.ok) {
        setUser(null);
        return;
      }

      const data = await response.json();
      console.log("auth data:", data);
      setUser(data);
    } catch (error) {
      console.error("Authentication error:", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }

  async function logout() {
    await fetch(`${process.env.NEXT_PUBLIC_BASEURL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    setUser(null);
  }
  useEffect(() => {
    refreshUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
