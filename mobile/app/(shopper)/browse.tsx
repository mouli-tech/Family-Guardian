import React, { useCallback } from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../hooks/useTheme";
import { useWebSocket } from "../../hooks/useWebSocket";
import { ShopperWebView } from "../../components/ShopperWebView";
import { ThemeToggle } from "../../components/ThemeToggle";
import { WSMessage } from "../../types";

export default function BrowseScreen() {
  const { colors } = useTheme();

  const handleWSMessage = useCallback((msg: WSMessage) => {
    // WebSocket messages will be handled by the ShopperWebView component
    // via the WaitingApproval overlay
    if (msg.type === "request_resolved" || msg.type === "response_received") {
      // These updates are handled through the approval request state
      console.log("WS update:", msg.type, msg.status);
    }
  }, []);

  useWebSocket(handleWSMessage);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]} edges={["top"]}>
      <View style={styles.header}>
        <ThemeToggle />
      </View>
      <ShopperWebView />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    position: "absolute",
    top: 50,
    right: 12,
    zIndex: 10,
  },
});
