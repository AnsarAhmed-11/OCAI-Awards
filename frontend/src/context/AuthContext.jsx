import { useCallback, useEffect, useMemo, useState } from "react";
import * as auth from "../services/authService.js";
import { AuthContext } from "./authContext.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try { setUser(await auth.getMe()); } catch { setUser(null); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  const value = useMemo(() => ({
    user, loading,
    signIn: async (values) => { const next = await auth.login(values); setUser(next); return next; },
    signUp: async (values) => { const next = await auth.register(values); setUser(next); return next; },
    signOut: async () => { try { await auth.logout(); } finally { setUser(null); } },
    refresh,
  }), [user, loading, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

