import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

function getRoleFromSession(session) {
    const token = session?.access_token;
    if (token) {
        try {
            const payload = token.split(".")[1];
            const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
            const claims = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
            if (claims.app_metadata?.role) return claims.app_metadata.role;
        } catch {
            // Fall back to Supabase user metadata when the access token is unavailable.
        }
    }
    return session?.user?.app_metadata?.role || "user";
}

export function AuthProvider({ children }) {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(Boolean(supabase));

    useEffect(() => {
        if (!supabase) {
            setLoading(false);
            return undefined;
        }

        let active = true;
        supabase.auth.getSession()
            .then(({ data, error }) => {
                if (!active) return;
                if (!error) setSession(data.session);
                setLoading(false);
            })
            .catch(() => {
                if (active) setLoading(false);
            });

        const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
            setSession(nextSession);
            setLoading(false);
        });

        return () => {
            active = false;
            data.subscription.unsubscribe();
        };
    }, []);

    const value = useMemo(() => ({
        session,
        user: session?.user ?? null,
        role: getRoleFromSession(session),
        loading,
        signOut: async () => {
            if (!supabase) return;
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
        },
    }), [session, loading]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
}
