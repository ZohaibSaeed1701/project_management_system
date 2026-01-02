import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "../lib/api";
import { User } from "../types";

interface AuthValue {
  user: User | null;
  login: (emailOrPhone: string, password: string) => Promise<void>;
  signup: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: string;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | undefined>(undefined);
const KEY = "authUser";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const login = async (emailOrPhone: string, password: string) => {
    const res = await api.post("/auth/signin", { emailOrPhone, password });
    const u = res.data.user as User;
    setUser(u);
    localStorage.setItem(KEY, JSON.stringify(u));
  };

  const signup = async (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: string;
  }) => {
    const res = await api.post("/auth/signup", payload);
    const u = res.data.user as User;
    setUser(u);
    localStorage.setItem(KEY, JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

