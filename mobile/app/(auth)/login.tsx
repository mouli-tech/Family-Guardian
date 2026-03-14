import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { useAuth } from "../../hooks/useAuth";
import { typography } from "../../theme/typography";
import { ThemeToggle } from "../../components/ThemeToggle";

export default function LoginScreen() {
  const { colors } = useTheme();
  const { signIn, signUp, setRole } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"info" | "otp" | "role">("info");

  const handleSendOtp = () => {
    if (!name.trim()) {
      setError("Please enter your name");
      return;
    }
    if (phone.length < 10) {
      setError("Enter a valid phone number");
      return;
    }
    setError("");
    setStep("otp");
  };

  const handleVerify = async () => {
    if (otp.length < 6) {
      setError("Enter the 6-digit OTP");
      return;
    }
    setLoading(true);
    setError("");
    try {
      // Try login first, auto-register if user doesn't exist
      try {
        await signIn(phone, otp);
      } catch (loginErr: any) {
        if (loginErr.message?.includes("not found") || loginErr.message?.includes("Register")) {
          await signUp(phone, name, otp);
        } else {
          throw loginErr;
        }
      }
      setStep("role");
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <ThemeToggle />
      </View>

      <View style={styles.content}>
        <Text style={[typography.h1, { color: colors.text }]}>Family Guardian</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 8 }]}>
          Smart spending, family approved.
        </Text>

        {error ? (
          <Text style={[typography.bodySmall, { color: colors.danger, marginTop: 16 }]}>
            {error}
          </Text>
        ) : null}

        {step === "info" && (
          <View style={styles.form}>
            <Text style={[typography.label, { color: colors.textMuted, marginBottom: 8 }]}>
              Your Name
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.bgInput, color: colors.text, borderColor: colors.border }]}
              placeholder="Enter your name"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
            />
            <Text style={[typography.label, { color: colors.textMuted, marginBottom: 8 }]}>
              Phone Number
            </Text>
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
              onPress={handleSendOtp}
            >
              <Text style={[typography.body, { color: "#fff", fontWeight: "600" }]}>Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === "otp" && (
          <View style={styles.form}>
            <Text style={[typography.bodySmall, { color: colors.success, marginBottom: 12 }]}>
              Dev mode — use OTP: 000000
            </Text>
            <Text style={[typography.label, { color: colors.textMuted, marginBottom: 8 }]}>
              Enter OTP
            </Text>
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
              onPress={handleVerify}
              disabled={loading}
            >
              <Text style={[typography.body, { color: "#fff", fontWeight: "600" }]}>
                {loading ? "Verifying..." : "Verify & Login"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setStep("info"); setError(""); }} style={{ marginTop: 16 }}>
              <Text style={[typography.body, { color: colors.textMuted, textAlign: "center" }]}>
                Go back
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {step === "role" && (
          <View style={styles.form}>
            <Text style={[typography.h3, { color: colors.text, marginBottom: 16 }]}>
              How will you use this app?
            </Text>
            <TouchableOpacity
              style={[styles.roleCard, { backgroundColor: colors.accentMuted, borderColor: colors.accent }]}
              onPress={() => setRole("shopper")}
            >
              <Text style={{ fontSize: 28 }}>{"\uD83D\uDED2"}</Text>
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={[typography.h3, { color: colors.accentText }]}>Shopper</Text>
                <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
                  Browse and buy with family approval
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.roleCard, { backgroundColor: colors.violetMuted, borderColor: colors.violet }]}
              onPress={() => setRole("approver")}
            >
              <Text style={{ fontSize: 28 }}>{"\uD83D\uDEE1\uFE0F"}</Text>
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={[typography.h3, { color: colors.violetText }]}>Approver</Text>
                <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
                  Review and approve family purchases
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: "flex-end", padding: 16, paddingTop: 56 },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 40 },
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
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
});
