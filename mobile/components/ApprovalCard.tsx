import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { typography } from "../theme/typography";
import { ApprovalRequest, Decision } from "../types";

interface Props {
  request: ApprovalRequest;
  showActions?: boolean;
  onRespond?: (requestId: string, decision: Decision) => void;
}

function formatPrice(price: number): string {
  return `\u20B9${price.toLocaleString("en-IN")}`;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const STATUS_LABELS: Record<string, { label: string; colorKey: "success" | "danger" | "warning" | "textMuted" }> = {
  pending: { label: "Pending", colorKey: "warning" },
  approved: { label: "Approved", colorKey: "success" },
  rejected: { label: "Rejected", colorKey: "danger" },
  timed_out: { label: "Timed Out", colorKey: "textMuted" },
};

export function ApprovalCard({ request, showActions, onRespond }: Props) {
  const { colors } = useTheme();
  const statusInfo = STATUS_LABELS[request.status] ?? STATUS_LABELS.pending;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bgCard,
          borderColor: colors.bgCardBorder,
        },
      ]}
    >
      {/* Product info row */}
      <View style={styles.row}>
        {request.product_image_url ? (
          <Image source={{ uri: request.product_image_url }} style={styles.image} />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: colors.bgInput }]}>
            <Text style={{ fontSize: 24 }}>{request.platform === "flipkart" ? "\uD83D\uDED2" : "\uD83D\uDCE6"}</Text>
          </View>
        )}

        <View style={styles.info}>
          <Text style={[typography.body, { color: colors.text }]} numberOfLines={2}>
            {request.product_name}
          </Text>
          <Text style={[typography.price, { color: colors.accentText, marginTop: 4 }]}>
            {formatPrice(request.product_price)}
          </Text>
          <View style={styles.meta}>
            <Text style={[typography.bodySmall, { color: colors.textMuted }]}>
              {request.platform.charAt(0).toUpperCase() + request.platform.slice(1)}
            </Text>
            <Text style={[typography.bodySmall, { color: colors.textMuted }]}>
              {" \u00B7 "}
              {timeAgo(request.created_at)}
            </Text>
          </View>
        </View>
      </View>

      {/* Status badge */}
      {!showActions && (
        <View style={[styles.badge, { backgroundColor: colors[`${statusInfo.colorKey}Muted` as keyof typeof colors] as string || colors.bgInput }]}>
          <Text style={[typography.label, { color: colors[statusInfo.colorKey] }]}>
            {statusInfo.label}
          </Text>
        </View>
      )}

      {/* Action buttons for approvers */}
      {showActions && request.status === "pending" && onRespond && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.dangerMuted }]}
            onPress={() => onRespond(request.id, "reject")}
          >
            <Text style={[typography.body, { color: colors.danger, fontWeight: "600" }]}>
              Reject
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.successMuted }]}
            onPress={() => onRespond(request.id, "approve")}
          >
            <Text style={[typography.body, { color: colors.success, fontWeight: "600" }]}>
              Approve
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  row: { flexDirection: "row", gap: 12 },
  image: { width: 72, height: 72, borderRadius: 12 },
  imagePlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  info: { flex: 1 },
  meta: { flexDirection: "row", marginTop: 4 },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
});
