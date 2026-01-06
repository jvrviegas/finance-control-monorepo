import React, { useState } from "react";
import { View, Text, ActivityIndicator, Alert } from "react-native";
import { useAuth } from "../../src/contexts/AuthContext";
import { Button } from "../../src/components";

export default function LoginScreen() {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
    } catch (error) {
      console.error("Sign in error:", error);
      Alert.alert("Error", "Failed to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 32,
        }}
      >
        <View style={{ marginBottom: 48 }}>
          <Text
            style={{
              fontSize: 36,
              fontWeight: "bold",
              color: "#000000",
              marginBottom: 8,
            }}
          >
            Finance Control
          </Text>
          <Text style={{ fontSize: 16, color: "#3C3C43", textAlign: "center" }}>
            Manage your finances with ease
          </Text>
        </View>

        <View style={{ width: "100%", maxWidth: 384 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: "#000000",
              marginBottom: 24,
              textAlign: "center",
            }}
          >
            Sign in to continue
          </Text>

          <Button
            title={loading ? "Signing in..." : "Continue with Google"}
            variant="primary"
            onPress={handleSignIn}
            disabled={loading}
            loading={loading}
          />

          {loading && (
            <View style={{ marginTop: 24 }}>
              <ActivityIndicator size="large" color="#007AFF" />
            </View>
          )}
        </View>

        <View style={{ position: "absolute", bottom: 48 }}>
          <Text
            style={{ fontSize: 12, color: "#3C3C4399", textAlign: "center" }}
          >
            By continuing, you agree to our Terms of Service{"\n"}
            and Privacy Policy
          </Text>
        </View>
      </View>
    </View>
  );
}
