import React, { createContext, useContext, useState, useEffect } from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import api from "../services/api";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";

WebBrowser.maybeCompleteAuthSession();

interface User {
  id: string;
  email: string;
  displayName: string;
  photoUrl?: string;
}

interface AuthContextData {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        loadUserProfile();
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        loadUserProfile();
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async () => {
    try {
      // Call backend to sync user and get profile
      const response = await api.get("/auth/me");
      setUser(response.data);
    } catch (error) {
      console.error("Error loading user profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      // Create redirect URL for Expo (using the scheme from app.json)
      // Use a specific path instead of "/" to make Supabase validation happy
      const redirectUrl = Linking.createURL("auth/callback");
      console.log("📱 Redirect URL:", redirectUrl);
      console.log("⚠️  IMPORTANT: Make sure this URL is added to Supabase dashboard:");
      console.log("   Settings → Authentication → URL Configuration → Redirect URLs");
      console.log("   Add:", redirectUrl);
      
      // Get the OAuth URL from Supabase
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true,
        },
      });

      if (error) {
        console.error("❌ Error getting OAuth URL:", error);
        throw error;
      }

      if (!data?.url) {
        throw new Error("No OAuth URL returned");
      }

      console.log("🌐 Opening OAuth URL in browser...");

      // Open the OAuth URL in the browser
      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectUrl
      );

      console.log("📊 WebBrowser result type:", result.type);

      if (result.type === "success" && result.url) {
        console.log("✅ OAuth success! Callback URL:", result.url);
        
        // Parse the URL to extract tokens
        const url = result.url;
        
        // Supabase returns tokens in the URL hash
        const hashParams = new URLSearchParams(url.split("#")[1]);
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        console.log("🔑 Access token found:", !!accessToken);
        console.log("🔑 Refresh token found:", !!refreshToken);

        if (accessToken && refreshToken) {
          // Set the session manually
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            console.error("❌ Error setting session:", sessionError);
            throw sessionError;
          }

          console.log("✅ Session set successfully!");
        } else {
          console.error("❌ No tokens found in callback URL");
          console.log("Full URL:", url);
        }
      } else if (result.type === "cancel") {
        console.log("⚠️  User cancelled OAuth");
      } else if (result.type === "dismiss") {
        console.log("⚠️  User dismissed OAuth");
      } else {
        console.log("⚠️  Unexpected result type:", result.type);
      }
    } catch (error) {
      console.error("❌ Error in signInWithGoogle:", error);
      throw error;
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Error signing out:", error);
      throw error;
    }
    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        signInWithGoogle,
        signOut,
        isAuthenticated: !!session && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
