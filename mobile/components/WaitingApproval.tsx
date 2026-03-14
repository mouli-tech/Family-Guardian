import React, { useEffect, useRef } from "react";
import { View, Text, Animated, StyleSheet } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { typography } from "../theme/typography";

interface Props {
  productName: string;
  productPrice: number;
  status: "pending" | "approved" | "rejected" | "timed_out";
  onDismiss?: () => void;
}

export function WaitingApproval({ productName, productPrice, status, onDismiss }: Props) {
  const { colors } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (status === "pending") {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 0.3, duration: 1000, useNativeDriver: true }),
        ]),
      );
      anim.start();
      return () => anim.stop();
    }
  }, [status, pulseAnim]);

  const isResolved = status !== "pending";
  const icon = status === "approved" ? "\u2705" : status === "rejected" ? "\u274C" : status === "timed_out" ? "\u23F0" : "\u23F3";
  const title = status === "pending"
    ? "Waiting for Approval"
    : status === "approved"
    ? "Purchase Approved!"
    : status === "rejected"
    ? "Purchase Blocked"
    : "Request Timed Out";

  return (
    <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
      <View style={[styles.card, { backgroundColor: colors.bgElevated }]}>
        <Animated.Text style={[styles.icon, { opacity: status === "pending" ? pulseAnim : 1 }]}>
          {icon}
        </Animated.Text>
        <Text style={[typography.h2, { color: colors.text, textAlign: "center", marginTop: 16 }]}>
          {title}
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, textAlign: "center", marginTop: 8 }]}>
          {productName}
        </Text>
        <Text style={[typography.price, { color: colors.accentText, marginTop: 4 }]}>
          {"\u20B9"}{productPrice.toLocaleString("en-IN")}
        </Text>

        {status === "pending" && (
          <Text style={[typography.bodySmall, { color: colors.textMuted, marginTop: 16, textAlign: "center" }]}>
            Your family members have been notified.{"\n"}You'll see the result here in real-time.
          </Text>
        )}

        {isResolved && onDismiss && (
          <Text
            onPress={onDismiss}
            style={[typography.body, { color: colors.accent, marginTop: 20, fontWeight: "600" }]}
          >
            {status === "approved" ? "Continue to Payment" : "Go Back"}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
    zIndex: 100,
  },
  card: {
    width: "100%",
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
  },
  icon: { fontSize: 48 },
});
