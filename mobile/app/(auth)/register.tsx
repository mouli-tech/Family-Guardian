import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { Link } from "expo-router";
import { useTheme } from "../../hooks/useTheme";
import { useAuth } from "../../hooks/useAuth";
import { typography } from "../../theme/typography";

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"info" | "otp">("info");

  const handleNext = () => {
    if (!name.trim()) {
      Alert.alert("Required", "Enter your name");
      return;
    }
    if (phone.length < 10) {
      Alert.alert("Invalid", "Enter a valid phone number");
      return;
    }
    setStep("otp");
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      await signUp(phone, name, otp);
      // Auth gate will redirect to role selection
    } catch (err: any) {
      Alert.alert("Error", err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.content}>
        <Text style={[typography.h1, { color: colors.text }]}>Create Account</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 8 }]}>
          Join your family's spending guardian.
        </Text>

        {step === "info" && (
          <View style={styles.form}>
            <Text style={[typography.label, { color: colors.textMuted, marginBottom: 8 }]}>Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.bgInput, color: colors.text, borderColor: colors.border }]}
              placeholder="Your name"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
            />
            <Text style={[typography.label, { color: colors.textMuted, marginBottom: 8 }]}>Phone</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.bgInput, color: colors.text, borderColor: colors.border }]}
              placeholder="+91 98765 43210"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.accent }]}
              onPress={handleNext}
            >
              <Text style={[typography.body, { color: "#fff", fontWeight: "600" }]}>
                Send OTP
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {step === "otp" && (
          <View style={styles.form}>
            <Text style={[typography.label, { color: colors.textMuted, marginBottom: 8 }]}>Enter OTP</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.bgInput, color: colors.text, borderColor: colors.border }]}
              placeholder="000000"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
            />
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.accent, opacity: loading ? 0.6 : 1 }]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={[typography.body, { color: "#fff", fontWeight: "600" }]}>
                {loading ? "Creating..." : "Create Account"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Link href="/(auth)/login" style={{ marginTop: 24 }}>
          <Text style={[typography.body, { color: colors.accent }]}>
            Already have an account? Login
          </Text>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 96 },
  form: { marginTop: 32 },
  input: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  btn: {
    height: 52,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});
