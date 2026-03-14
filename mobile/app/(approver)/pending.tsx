import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, RefreshControl, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../hooks/useTheme";
import { useWebSocket } from "../../hooks/useWebSocket";
import { typography } from "../../theme/typography";
import { apiFetch } from "../../services/api";
import { ApprovalCard } from "../../components/ApprovalCard";
import { ThemeToggle } from "../../components/ThemeToggle";
import { ApprovalRequest, Decision, WSMessage } from "../../types";

export default function PendingScreen() {
  const { colors } = useTheme();
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPending = useCallback(async () => {
    try {
      const data = await apiFetch<ApprovalRequest[]>("/api/approval/pending");
      setRequests(data);
    } catch (err) {
      console.error("Failed to fetch pending:", err);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  // Listen for new requests via WebSocket
  const handleWSMessage = useCallback(
    (msg: WSMessage) => {
      if (msg.type === "new_request") {
        // Refetch the pending list to get the full request object
        fetchPending();
      }
    },
    [fetchPending],
  );

  useWebSocket(handleWSMessage);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPending();
    setRefreshing(false);
  }, [fetchPending]);

  const handleRespond = useCallback(
    async (requestId: string, decision: Decision) => {
      const action = decision === "approve" ? "Approve" : "Reject";
      Alert.alert(
        `${action} Purchase?`,
        `Are you sure you want to ${decision} this purchase?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: action,
            style: decision === "reject" ? "destructive" : "default",
            onPress: async () => {
              try {
                await apiFetch("/api/approval/respond", {
                  method: "POST",
                  body: JSON.stringify({
                    request_id: requestId,
                    decision,
                  }),
                });
                // Remove from pending list
                setRequests((prev) => prev.filter((r) => r.id !== requestId));
              } catch (err: any) {
                Alert.alert("Error", err.message || "Failed to respond");
              }
            },
          },
        ],
      );
    },
    [],
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <View>
          <Text style={[typography.h2, { color: colors.text }]}>Approvals</Text>
          <Text style={[typography.bodySmall, { color: colors.textMuted }]}>
            {requests.length} pending
          </Text>
        </View>
        <ThemeToggle />
      </View>
      <FlatList
        data={requests}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ApprovalCard request={item} showActions onRespond={handleRespond} />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.violet} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>{"\u2705"}</Text>
            <Text style={[typography.h3, { color: colors.text, marginTop: 16 }]}>
              All clear!
            </Text>
            <Text style={[typography.body, { color: colors.textMuted, marginTop: 4, textAlign: "center" }]}>
              No pending purchase requests.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  list: { paddingHorizontal: 16 },
  empty: { alignItems: "center", marginTop: 80 },
});
