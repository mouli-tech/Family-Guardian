import React, { useRef, useCallback, useState } from "react";
import { View, StyleSheet } from "react-native";
import { WebView, WebViewNavigation } from "react-native-webview";
import { useTheme } from "../hooks/useTheme";
import { apiFetch } from "../services/api";
import { WaitingApproval } from "./WaitingApproval";
import { ApprovalRequest, RequestStatus } from "../types";

// JavaScript injected into the webview to intercept checkout and scrape product data
const INJECTED_JS = `
(function() {
  if (window.__familyGuardianInjected) return;
  window.__familyGuardianInjected = true;

  function scrapeProduct() {
    const data = { name: '', price: 0, image: '', url: window.location.href, platform: '' };

    if (window.location.hostname.includes('flipkart')) {
      data.platform = 'flipkart';
      const nameEl = document.querySelector('span.VU-ZEz') || document.querySelector('h1 span');
      data.name = nameEl ? nameEl.textContent.trim() : document.title;
      const priceEl = document.querySelector('div.Nx9bqj.CxhGGd') || document.querySelector('div._30jeq3');
      if (priceEl) {
        data.price = parseInt(priceEl.textContent.replace(/[^0-9]/g, ''), 10) || 0;
      }
      const imgEl = document.querySelector('img._396cs4') || document.querySelector('img.DByuf4');
      data.image = imgEl ? imgEl.src : '';
    }
    else if (window.location.hostname.includes('amazon')) {
      data.platform = 'amazon';
      const nameEl = document.getElementById('productTitle') || document.querySelector('#title span');
      data.name = nameEl ? nameEl.textContent.trim() : document.title;
      const priceEl = document.querySelector('.a-price .a-offscreen') || document.querySelector('#priceblock_ourprice');
      if (priceEl) {
        data.price = parseInt(priceEl.textContent.replace(/[^0-9]/g, ''), 10) || 0;
      }
      const imgEl = document.getElementById('landingImage') || document.querySelector('#imgBlkFront');
      data.image = imgEl ? imgEl.src : '';
    }

    return data;
  }

  // Watch for navigation to checkout URLs
  const checkoutPatterns = [
    /flipkart\\.com\\/checkout/,
    /flipkart\\.com\\/viewcart/,
    /amazon\\.in\\/gp\\/buy/,
    /amazon\\.in\\/gp\\/cart/,
  ];

  let lastCheck = '';
  const observer = new MutationObserver(function() {
    const url = window.location.href;
    if (url === lastCheck) return;
    lastCheck = url;

    for (const pattern of checkoutPatterns) {
      if (pattern.test(url)) {
        const product = scrapeProduct();
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'checkout_intercepted',
          ...product,
        }));
        return;
      }
    }
  });

  observer.observe(document, { subtree: true, childList: true });

  // Also check on initial load
  const url = window.location.href;
  for (const pattern of checkoutPatterns) {
    if (pattern.test(url)) {
      const product = scrapeProduct();
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'checkout_intercepted',
        ...product,
      }));
      break;
    }
  }
})();
true;
`;

interface InterceptedProduct {
  name: string;
  price: number;
  image: string;
  url: string;
  platform: "flipkart" | "amazon";
}

export function ShopperWebView() {
  const { colors } = useTheme();
  const webViewRef = useRef<WebView>(null);
  const [pendingRequest, setPendingRequest] = useState<ApprovalRequest | null>(null);

  const handleMessage = useCallback(async (event: { nativeEvent: { data: string } }) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type !== "checkout_intercepted") return;

      const product: InterceptedProduct = data;

      // Send approval request to backend
      const request = await apiFetch<ApprovalRequest>("/api/approval/request", {
        method: "POST",
        body: JSON.stringify({
          product_name: product.name || "Unknown Product",
          product_price: product.price || 0,
          product_image_url: product.image || null,
          product_url: product.url,
          platform: product.platform,
        }),
      });

      setPendingRequest(request);
    } catch (err) {
      console.error("Failed to create approval request:", err);
    }
  }, []);

  const handleDismiss = useCallback(() => {
    if (pendingRequest?.status === "approved") {
      // Let the webview continue to checkout
      webViewRef.current?.goForward();
    } else {
      // Go back to browsing
      webViewRef.current?.goBack();
    }
    setPendingRequest(null);
  }, [pendingRequest]);

  // Called from WebSocket updates (parent passes updated request)
  const updateRequestStatus = useCallback((status: RequestStatus) => {
    setPendingRequest((prev) => (prev ? { ...prev, status } : null));
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <WebView
        ref={webViewRef}
        source={{ uri: "https://www.flipkart.com" }}
        style={styles.webview}
        injectedJavaScript={INJECTED_JS}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        allowsBackForwardNavigationGestures
      />

      {pendingRequest && (
        <WaitingApproval
          productName={pendingRequest.product_name}
          productPrice={pendingRequest.product_price}
          status={pendingRequest.status}
          onDismiss={handleDismiss}
        />
      )}
    </View>
  );
}

// Expose the updater for parent components to call on WS messages
ShopperWebView.updateRequestStatus = null as ((status: RequestStatus) => void) | null;

const styles = StyleSheet.create({
  container: { flex: 1 },
  webview: { flex: 1 },
});
