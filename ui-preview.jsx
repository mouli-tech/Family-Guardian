import { useState, useEffect, useRef, useCallback } from "react";

const product = {
  name: "Prestige Electric Kettle 1.5L",
  price: "₹1,249",
  originalPrice: "₹1,899",
  discount: "34%",
  platform: "Flipkart",
  rating: "4.3",
  reviews: "12.8k",
};

const pastRequests = [
  { name: "Wireless Earbuds", price: "₹899", status: "approved", time: "2h ago", platform: "Amazon" },
  { name: "Yoga Mat Premium", price: "₹1,450", status: "rejected", time: "Yesterday", platform: "Flipkart" },
  { name: "Kitchen Towel Set", price: "₹349", status: "approved", time: "Yesterday", platform: "Amazon" },
  { name: "Copper Bottle", price: "₹799", status: "approved", time: "2d ago", platform: "Flipkart" },
  { name: "Air Fryer 4.5L", price: "₹4,999", status: "rejected", time: "3d ago", platform: "Amazon" },
];

const SCREENS = {
  HOME: "home", BROWSING: "browsing", WAITING: "waiting",
  APPROVED: "approved", REJECTED: "rejected",
  APPROVER_HOME: "approver_home", APPROVER_DETAIL: "approver_detail",
};

const themes = {
  dark: {
    bg: "#09090b", card: "rgba(255,255,255,0.03)", cardBorder: "rgba(255,255,255,0.06)",
    cardHighlight: "linear-gradient(135deg, rgba(255,165,50,0.08), rgba(255,120,50,0.04))",
    cardHighlightBorder: "rgba(255,165,50,0.15)",
    text: "#fff", textMuted: "rgba(255,255,255,0.6)", textFaint: "rgba(255,255,255,0.25)",
    textGhost: "rgba(255,255,255,0.15)", textSubtle: "rgba(255,255,255,0.35)",
    phoneBg: "#09090b", phoneFrame: "linear-gradient(145deg, #1a1a1a, #0d0d0d)",
    phoneInner: "rgba(255,255,255,0.08)", phoneFrameBorder: "rgba(255,255,255,0.06)",
    notchBg: "#0d0d0d", statusColor: "rgba(255,255,255,0.7)",
    inputBg: "rgba(255,255,255,0.04)", inputBorder: "rgba(255,255,255,0.04)",
    sectionBorder: "rgba(255,255,255,0.04)", pillBg: "rgba(255,255,255,0.06)",
    pillText: "rgba(255,255,255,0.5)", pillBorder: "rgba(255,255,255,0.08)",
    navActive: "#ff8c00", navInactive: "rgba(255,255,255,0.15)",
    approverAccent: "#a78bfa", approverAccentFaint: "rgba(124,100,255,0.5)",
    approverAccentBg: "rgba(124,100,255,0.15)",
    brandGradient: "linear-gradient(135deg, #ff8c00, #ff5500)",
    flipkartGlow: "rgba(99,140,255,0.06)", amazonGlow: "rgba(255,170,50,0.06)",
    flipkartBorder: "rgba(99,140,255,0.12)", amazonBorder: "rgba(255,170,50,0.12)",
    flipkartColor: "#638cff", amazonColor: "#ffaa33",
    glowOrange: "rgba(255,140,0,0.03)", glowPurple: "rgba(124,100,255,0.02)",
    productImageBg: "linear-gradient(145deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))",
    productImageBorder: "rgba(255,255,255,0.05)",
    productImageGlow: "rgba(255,165,50,0.04)",
    shadowPhone: "0 40px 100px -20px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.05)",
    shadowPhoneInactive: "0 10px 40px rgba(0,0,0,0.2)",
    approved: { bg: "rgba(52,199,89,0.12)", color: "#4ade80", border: "rgba(52,199,89,0.15)" },
    rejected: { bg: "rgba(255,69,58,0.1)", color: "#ff6b6b", border: "rgba(255,69,58,0.12)" },
    pending: { bg: "rgba(255,175,60,0.1)", color: "#ffb347", border: "rgba(255,175,60,0.12)" },
    platformBadge: { bg: "rgba(99,140,255,0.1)", color: "#7da1ff", border: "rgba(99,140,255,0.12)" },
    newBadge: { bg: "rgba(255,165,50,0.12)", color: "#ffaa33", border: "rgba(255,165,50,0.15)" },
    approveBtn: "linear-gradient(135deg, #22c55e, #16a34a)",
    approveShadow: "0 8px 32px -8px rgba(34,197,94,0.3)",
    declineBg: "rgba(255,69,58,0.06)", declineBorder: "rgba(255,100,100,0.15)", declineColor: "#ff6b6b",
    buyBtn: "linear-gradient(135deg, #ff8c00, #ff6200)",
    buyShadow: "0 8px 32px -8px rgba(255,120,0,0.4), inset 0 1px 0 rgba(255,255,255,0.15)",
    secondaryBtn: "rgba(255,255,255,0.03)", secondaryBtnBorder: "rgba(255,255,255,0.08)",
    secondaryBtnColor: "rgba(255,255,255,0.6)",
    progressTrack: "rgba(255,255,255,0.05)", progressFill: "linear-gradient(90deg, #ff8c00, #ffaa33)",
    avatarMom: { bg: "linear-gradient(135deg, rgba(255,140,0,0.15), rgba(255,100,0,0.05))", border: "rgba(255,140,0,0.1)", color: "#ff8c00" },
    avatarK: { bg: "linear-gradient(135deg, rgba(124,100,255,0.15), rgba(124,100,255,0.05))", border: "rgba(124,100,255,0.12)", color: "#a78bfa" },
    avatarR: { bg: "linear-gradient(135deg, rgba(52,199,89,0.15), rgba(52,199,89,0.05))", border: "rgba(52,199,89,0.12)", color: "#4ade80" },
    waitSpinnerGradient: "url(#wg-dark)",
    waitSpinnerBorder: "rgba(255,165,50,0.15)",
    approvedGlow: "rgba(52,199,89,0.08)", approvedIconBg: "rgba(52,199,89,0.08)", approvedIconBorder: "rgba(52,199,89,0.12)",
    rejectedGlow: "rgba(255,69,58,0.06)", rejectedIconBg: "rgba(255,69,58,0.06)", rejectedIconBorder: "rgba(255,69,58,0.1)",
    budgetBg: "linear-gradient(135deg, rgba(255,165,50,0.08), rgba(255,120,50,0.04))",
    budgetBorder: "rgba(255,165,50,0.15)", budgetAccent: "#ffaa33",
    stepActiveBg: "rgba(255,140,0,0.1)", stepActiveBorder: "rgba(255,140,0,0.08)",
    stepActiveColor: "#ffaa33", stepBg: "rgba(255,255,255,0.03)", stepBorder: "rgba(255,255,255,0.04)",
    discountColor: "#4ade80", discountBg: "rgba(52,199,89,0.1)",
  },
  light: {
    bg: "#f7f6f3", card: "rgba(255,255,255,0.75)", cardBorder: "rgba(0,0,0,0.06)",
    cardHighlight: "linear-gradient(135deg, rgba(255,165,50,0.06), rgba(255,120,50,0.02))",
    cardHighlightBorder: "rgba(255,150,50,0.18)",
    text: "#1a1a18", textMuted: "rgba(0,0,0,0.6)", textFaint: "rgba(0,0,0,0.35)",
    textGhost: "rgba(0,0,0,0.12)", textSubtle: "rgba(0,0,0,0.4)",
    phoneBg: "#f7f6f3", phoneFrame: "linear-gradient(145deg, #e8e7e3, #d4d3cf)",
    phoneInner: "rgba(0,0,0,0.04)", phoneFrameBorder: "rgba(0,0,0,0.08)",
    notchBg: "#d4d3cf", statusColor: "rgba(0,0,0,0.7)",
    inputBg: "rgba(0,0,0,0.03)", inputBorder: "rgba(0,0,0,0.06)",
    sectionBorder: "rgba(0,0,0,0.06)", pillBg: "rgba(0,0,0,0.04)",
    pillText: "rgba(0,0,0,0.45)", pillBorder: "rgba(0,0,0,0.06)",
    navActive: "#e06800", navInactive: "rgba(0,0,0,0.2)",
    approverAccent: "#7c5cbf", approverAccentFaint: "rgba(100,70,180,0.5)",
    approverAccentBg: "rgba(100,70,180,0.1)",
    brandGradient: "linear-gradient(135deg, #e06800, #cc5500)",
    flipkartGlow: "rgba(50,90,200,0.04)", amazonGlow: "rgba(200,130,0,0.04)",
    flipkartBorder: "rgba(50,90,200,0.12)", amazonBorder: "rgba(200,130,0,0.12)",
    flipkartColor: "#3b5fcc", amazonColor: "#cc8800",
    glowOrange: "rgba(255,140,0,0.04)", glowPurple: "rgba(100,70,180,0.03)",
    productImageBg: "linear-gradient(145deg, rgba(0,0,0,0.02), rgba(0,0,0,0.01))",
    productImageBorder: "rgba(0,0,0,0.06)",
    productImageGlow: "rgba(255,165,50,0.05)",
    shadowPhone: "0 40px 100px -20px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)",
    shadowPhoneInactive: "0 10px 40px rgba(0,0,0,0.06)",
    approved: { bg: "rgba(22,163,74,0.08)", color: "#16a34a", border: "rgba(22,163,74,0.15)" },
    rejected: { bg: "rgba(220,38,38,0.07)", color: "#dc2626", border: "rgba(220,38,38,0.12)" },
    pending: { bg: "rgba(200,130,0,0.08)", color: "#b47d00", border: "rgba(200,130,0,0.12)" },
    platformBadge: { bg: "rgba(50,90,200,0.07)", color: "#3b5fcc", border: "rgba(50,90,200,0.12)" },
    newBadge: { bg: "rgba(200,120,0,0.08)", color: "#b47000", border: "rgba(200,120,0,0.15)" },
    approveBtn: "linear-gradient(135deg, #16a34a, #15803d)",
    approveShadow: "0 8px 32px -8px rgba(22,163,74,0.25)",
    declineBg: "rgba(220,38,38,0.05)", declineBorder: "rgba(220,38,38,0.15)", declineColor: "#dc2626",
    buyBtn: "linear-gradient(135deg, #e06800, #cc5500)",
    buyShadow: "0 8px 32px -8px rgba(224,104,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
    secondaryBtn: "rgba(0,0,0,0.02)", secondaryBtnBorder: "rgba(0,0,0,0.1)",
    secondaryBtnColor: "rgba(0,0,0,0.5)",
    progressTrack: "rgba(0,0,0,0.06)", progressFill: "linear-gradient(90deg, #e06800, #cc8800)",
    avatarMom: { bg: "linear-gradient(135deg, rgba(224,104,0,0.12), rgba(224,80,0,0.04))", border: "rgba(224,104,0,0.15)", color: "#cc5500" },
    avatarK: { bg: "linear-gradient(135deg, rgba(100,70,180,0.1), rgba(100,70,180,0.04))", border: "rgba(100,70,180,0.12)", color: "#7c5cbf" },
    avatarR: { bg: "linear-gradient(135deg, rgba(22,163,74,0.1), rgba(22,163,74,0.04))", border: "rgba(22,163,74,0.12)", color: "#16a34a" },
    waitSpinnerGradient: "url(#wg-light)",
    waitSpinnerBorder: "rgba(224,104,0,0.2)",
    approvedGlow: "rgba(22,163,74,0.06)", approvedIconBg: "rgba(22,163,74,0.08)", approvedIconBorder: "rgba(22,163,74,0.15)",
    rejectedGlow: "rgba(220,38,38,0.04)", rejectedIconBg: "rgba(220,38,38,0.06)", rejectedIconBorder: "rgba(220,38,38,0.12)",
    budgetBg: "linear-gradient(135deg, rgba(255,165,50,0.06), rgba(255,120,50,0.02))",
    budgetBorder: "rgba(255,150,50,0.18)", budgetAccent: "#b47000",
    stepActiveBg: "rgba(224,104,0,0.08)", stepActiveBorder: "rgba(224,104,0,0.12)",
    stepActiveColor: "#cc5500", stepBg: "rgba(0,0,0,0.02)", stepBorder: "rgba(0,0,0,0.04)",
    discountColor: "#16a34a", discountBg: "rgba(22,163,74,0.08)",
  },
};

function CelestialAnimation({ isDark, isAnimating }) {
  if (!isAnimating) return null;
  const particles = Array.from({ length: isDark ? 30 : 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: isDark ? (Math.random() * 3 + 1) : (Math.random() * 6 + 3),
    delay: Math.random() * 0.6,
    duration: Math.random() * 1 + 0.8,
  }));

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999, pointerEvents: "none",
      animation: "celestialFade 1.4s ease-out forwards",
    }}>
      <style>{`
        @keyframes celestialFade { 0% { opacity: 1; } 70% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes starPop { 0% { transform: scale(0); opacity: 0; } 40% { transform: scale(1.5); opacity: 1; } 100% { transform: scale(0); opacity: 0; } }
        @keyframes rayBurst { 0% { transform: scale(0.3); opacity: 0; } 50% { opacity: 0.6; } 100% { transform: scale(2.5); opacity: 0; } }
        @keyframes moonRise { 0% { transform: translate(-50%, 60px) scale(0.5); opacity: 0; } 50% { transform: translate(-50%, -10px) scale(1.1); opacity: 1; } 100% { transform: translate(-50%, 0) scale(1); opacity: 0.8; } }
        @keyframes sunRise { 0% { transform: translate(-50%, 60px) scale(0.5); opacity: 0; } 50% { transform: translate(-50%, -10px) scale(1.1); opacity: 1; } 100% { transform: translate(-50%, 0) scale(1); opacity: 0.7; } }
        @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
      `}</style>

      {isDark && (
        <div style={{
          position: "absolute", top: "25%", left: "50%",
          transform: "translate(-50%, 60px)", width: "80px", height: "80px",
          animation: "moonRise 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        }}>
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="28" fill="#e8e0c8" opacity="0.25" />
            <circle cx="34" cy="40" r="28" fill="#09090b" />
            <circle cx="40" cy="40" r="28" fill="none" stroke="rgba(232,224,200,0.1)" strokeWidth="1" />
          </svg>
        </div>
      )}

      {!isDark && (
        <div style={{
          position: "absolute", top: "25%", left: "50%",
          transform: "translate(-50%, 60px)", width: "100px", height: "100px",
          animation: "sunRise 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        }}>
          <div style={{
            position: "absolute", inset: "-30px", borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,180,50,0.15) 0%, transparent 70%)",
            animation: "rayBurst 1s ease-out forwards",
          }} />
          <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="22" fill="rgba(255,200,80,0.2)" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const x1 = 50 + 30 * Math.cos(rad);
              const y1 = 50 + 30 * Math.sin(rad);
              const x2 = 50 + 42 * Math.cos(rad);
              const y2 = 50 + 42 * Math.sin(rad);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,200,80,0.2)" strokeWidth="2" strokeLinecap="round" />;
            })}
          </svg>
        </div>
      )}

      {particles.map((p) => (
        <div key={p.id} style={{
          position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
          width: `${p.size}px`, height: `${p.size}px`,
          borderRadius: "50%",
          background: isDark ? "rgba(255,255,255,0.8)" : "rgba(255,200,80,0.6)",
          boxShadow: isDark
            ? `0 0 ${p.size * 2}px rgba(255,255,255,0.3)`
            : `0 0 ${p.size * 3}px rgba(255,180,50,0.4)`,
          animation: `starPop ${p.duration}s ease-out ${p.delay}s both`,
        }} />
      ))}

      <div style={{
        position: "absolute", top: "48%", left: 0, right: 0, height: "2px",
        background: isDark
          ? "linear-gradient(90deg, transparent, rgba(180,180,255,0.15), transparent)"
          : "linear-gradient(90deg, transparent, rgba(255,200,80,0.2), transparent)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1s ease-out forwards",
      }} />
    </div>
  );
}

function ThemeToggle({ isDark, onToggle }) {
  return (
    <button onClick={onToggle} style={{
      width: "44px", height: "44px", borderRadius: "14px",
      background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
      border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
      transition: "all 0.3s ease", position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: "14px",
        background: isDark
          ? "radial-gradient(circle at 60% 40%, rgba(180,180,255,0.06), transparent 70%)"
          : "radial-gradient(circle at 40% 40%, rgba(255,200,80,0.1), transparent 70%)",
        transition: "all 0.5s ease",
      }} />
      <div style={{
        position: "relative",
        transform: isDark ? "rotate(0deg)" : "rotate(180deg)",
        transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
      }}>
        {isDark ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" stroke="rgba(200,195,255,0.7)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="5" stroke="rgba(200,140,0,0.8)" strokeWidth="1.8" />
            {[[12,1,12,3],[12,21,12,23],[4.22,4.22,5.64,5.64],[18.36,18.36,19.78,19.78],[1,12,3,12],[21,12,23,12],[4.22,19.78,5.64,18.36],[18.36,5.64,19.78,4.22]].map(([x1,y1,x2,y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(200,140,0,0.8)" strokeWidth="1.8" strokeLinecap="round" />
            ))}
          </svg>
        )}
      </div>
    </button>
  );
}

function PhoneFrame({ children, label, isActive, t }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", gap: "16px",
      transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
      transform: isActive ? "scale(1)" : "scale(0.92)",
      opacity: isActive ? 1 : 0.35,
      filter: isActive ? "none" : "saturate(0.3) brightness(0.95)",
    }}>
      <div style={{
        width: "340px", height: "680px", borderRadius: "44px",
        background: t.phoneFrame, padding: "10px",
        boxShadow: isActive ? t.shadowPhone : t.shadowPhoneInactive,
        position: "relative", transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
      }}>
        <div style={{
          position: "absolute", top: "10px", left: "50%", transform: "translateX(-50%)",
          width: "120px", height: "32px", background: t.notchBg, borderRadius: "0 0 20px 20px", zIndex: 10,
          display: "flex", alignItems: "center", justifyContent: "center", paddingTop: "4px",
        }}>
          <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: t.phoneBg, border: `2px solid ${t.cardBorder}` }} />
        </div>
        <div style={{ width: "100%", height: "100%", borderRadius: "36px", overflow: "hidden", background: t.phoneBg, position: "relative" }}>
          {children}
        </div>
      </div>
      <span style={{
        fontFamily: "'Inter', sans-serif", fontSize: "11px", fontWeight: 500,
        color: isActive ? t.textMuted : t.textGhost,
        letterSpacing: "0.14em", textTransform: "uppercase", transition: "color 0.4s ease",
      }}>{label}</span>
    </div>
  );
}

function StatusBar({ t }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 24px 8px", fontSize: "13px", fontWeight: 600, color: t.statusColor, fontFamily: "'Inter', sans-serif" }}>
      <span>9:41</span>
      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
        <svg width="16" height="12" viewBox="0 0 16 12"><path d="M1 8h2v4H1zM5 5h2v7H5zM9 2h2v10H9zM13 0h2v12h-2z" fill={t.statusColor} /></svg>
        <svg width="22" height="12" viewBox="0 0 22 12"><rect x="0" y="0" width="20" height="12" rx="2.5" stroke={t.statusColor} strokeWidth="1.2" fill="none" /><rect x="20.5" y="3.5" width="1.5" height="5" rx="0.5" fill={t.statusColor} /><rect x="2" y="2" width="14" height="8" rx="1" fill="#34c759" /></svg>
      </div>
    </div>
  );
}

const GlassCard = ({ children, style = {}, onClick, highlight, t }) => (
  <div onClick={onClick} style={{
    background: highlight ? t.cardHighlight : t.card,
    backdropFilter: "blur(20px)",
    border: `1px solid ${highlight ? t.cardHighlightBorder : t.cardBorder}`,
    borderRadius: "20px", padding: "16px",
    cursor: onClick ? "pointer" : "default", transition: "all 0.4s ease", ...style,
  }}>{children}</div>
);

const PillBadge = ({ children, variant = "default", t }) => {
  const map = { approved: t.approved, rejected: t.rejected, pending: t.pending, platform: t.platformBadge, new: t.newBadge };
  const s = map[variant] || { bg: t.pillBg, color: t.pillText, border: t.pillBorder };
  return (
    <span style={{
      fontFamily: "'Inter', sans-serif", fontSize: "10px", fontWeight: 600,
      letterSpacing: "0.08em", textTransform: "uppercase",
      color: s.color, background: s.bg, border: `1px solid ${s.border}`,
      padding: "4px 10px", borderRadius: "8px", whiteSpace: "nowrap",
    }}>{children}</span>
  );
};

function ShopperScreen({ screen, setScreen, onBuyNow, t, isDark }) {
  if (screen === SCREENS.BROWSING) {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: t.phoneBg }}>
        <StatusBar t={t} />
        <div style={{ display: "flex", alignItems: "center", padding: "0 16px 12px", gap: "10px" }}>
          <button onClick={() => setScreen(SCREENS.HOME)} style={{ background: t.inputBg, border: "none", cursor: "pointer", padding: "8px", borderRadius: "12px", display: "flex" }}>
            <svg width="18" height="18" viewBox="0 0 20 20"><path d="M13 4L7 10L13 16" stroke={t.textMuted} strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
          </button>
          <div style={{ flex: 1, background: t.inputBg, borderRadius: "12px", padding: "10px 14px", fontSize: "12px", color: t.textFaint, fontFamily: "'JetBrains Mono', monospace", border: `1px solid ${t.inputBorder}`, display: "flex", alignItems: "center", gap: "8px", overflow: "hidden", whiteSpace: "nowrap" }}>
            <svg width="12" height="12" viewBox="0 0 14 14"><circle cx="6" cy="6" r="5" stroke={t.textGhost} strokeWidth="1.5" fill="none" /><path d="M10 10L13 13" stroke={t.textGhost} strokeWidth="1.5" strokeLinecap="round" /></svg>
            flipkart.com/prestige-kettle
          </div>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 20px" }}>
          <div style={{ width: "100%", height: "220px", borderRadius: "20px", background: t.productImageBg, border: `1px solid ${t.productImageBorder}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 30% 40%, ${t.productImageGlow}, transparent 60%)` }} />
            <span style={{ fontSize: "80px", filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.15))" }}>🫖</span>
          </div>
          <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
            <PillBadge variant="platform" t={t}>{product.platform}</PillBadge>
            <PillBadge t={t}>★ {product.rating} · {product.reviews}</PillBadge>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 600, color: t.text, margin: "0 0 14px", lineHeight: 1.25 }}>{product.name}</h2>
          <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginBottom: "24px" }}>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "30px", fontWeight: 700, color: t.text, letterSpacing: "-0.02em" }}>{product.price}</span>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "15px", color: t.textGhost, textDecoration: "line-through" }}>{product.originalPrice}</span>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px", fontWeight: 600, color: t.discountColor, background: t.discountBg, padding: "4px 8px", borderRadius: "6px" }}>-{product.discount}</span>
          </div>
          <button onClick={onBuyNow} style={{ width: "100%", padding: "16px", borderRadius: "16px", border: "none", background: t.buyBtn, color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: "15px", fontWeight: 600, cursor: "pointer", boxShadow: t.buyShadow, marginBottom: "10px" }}>Buy now</button>
          <button style={{ width: "100%", padding: "16px", borderRadius: "16px", border: `1px solid ${t.secondaryBtnBorder}`, background: t.secondaryBtn, color: t.secondaryBtnColor, fontFamily: "'Inter', sans-serif", fontSize: "15px", fontWeight: 500, cursor: "pointer" }}>Add to cart</button>
        </div>
      </div>
    );
  }
  if (screen === SCREENS.WAITING) {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: t.phoneBg }}>
        <StatusBar t={t} />
        <svg width="0" height="0"><defs><linearGradient id="wg-dark" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ff8c00" /><stop offset="100%" stopColor="#ff5500" /></linearGradient><linearGradient id="wg-light" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#e06800" /><stop offset="100%" stopColor="#cc5500" /></linearGradient></defs></svg>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px", textAlign: "center" }}>
          <div style={{ width: "88px", height: "88px", borderRadius: "50%", marginBottom: "28px", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `2px solid ${t.waitSpinnerBorder}` }} />
            <svg width="88" height="88" viewBox="0 0 88 88" style={{ position: "absolute" }}>
              <circle cx="44" cy="44" r="40" stroke={t.waitSpinnerGradient} strokeWidth="2.5" fill="none" strokeDasharray="60 200" strokeLinecap="round"><animateTransform attributeName="transform" type="rotate" from="0 44 44" to="360 44 44" dur="1.2s" repeatCount="indefinite" /></circle>
            </svg>
            <span style={{ fontSize: "32px" }}>🫖</span>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 600, color: t.text, margin: "0 0 8px" }}>Awaiting approval</h2>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "13px", color: t.textSubtle, margin: "0 0 32px" }}>Your family has been notified</p>
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
            {[{ name: "Kirti", avatar: t.avatarK }, { name: "Rahul", avatar: t.avatarR }].map(({ name, avatar }) => (
              <GlassCard key={name} t={t} style={{ padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "12px", background: avatar.bg, border: `1px solid ${avatar.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', sans-serif", fontSize: "13px", fontWeight: 600, color: avatar.color }}>{name[0]}</div>
                  <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "14px", fontWeight: 500, color: t.textMuted }}>{name}</span>
                </div>
                <PillBadge variant="pending" t={t}>Pending</PillBadge>
              </GlassCard>
            ))}
          </div>
          <button onClick={() => setScreen(SCREENS.BROWSING)} style={{ marginTop: "24px", background: "none", border: "none", fontFamily: "'Inter', sans-serif", fontSize: "13px", color: t.textFaint, cursor: "pointer" }}>Cancel request</button>
        </div>
      </div>
    );
  }
  if (screen === SCREENS.APPROVED) {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: t.phoneBg, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-60px", left: "50%", transform: "translateX(-50%)", width: "300px", height: "300px", borderRadius: "50%", background: `radial-gradient(circle, ${t.approvedGlow}, transparent 70%)`, pointerEvents: "none" }} />
        <StatusBar t={t} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px", textAlign: "center", position: "relative" }}>
          <div style={{ width: "88px", height: "88px", borderRadius: "50%", marginBottom: "28px", background: t.approvedIconBg, border: `1px solid ${t.approvedIconBorder}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="36" height="36" viewBox="0 0 36 36"><path d="M10 18L16 24L26 12" stroke={t.approved.color} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", fontWeight: 600, color: t.approved.color, margin: "0 0 8px" }}>Approved</h2>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "13px", color: t.textSubtle, margin: "0 0 36px" }}>Kirti approved your purchase</p>
          <button onClick={() => setScreen(SCREENS.HOME)} style={{ width: "100%", padding: "16px", borderRadius: "16px", border: "none", background: t.approveBtn, color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: "15px", fontWeight: 600, cursor: "pointer", boxShadow: t.approveShadow }}>Proceed to checkout</button>
        </div>
      </div>
    );
  }
  if (screen === SCREENS.REJECTED) {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: t.phoneBg, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-60px", left: "50%", transform: "translateX(-50%)", width: "300px", height: "300px", borderRadius: "50%", background: `radial-gradient(circle, ${t.rejectedGlow}, transparent 70%)`, pointerEvents: "none" }} />
        <StatusBar t={t} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px", textAlign: "center", position: "relative" }}>
          <div style={{ width: "88px", height: "88px", borderRadius: "50%", marginBottom: "28px", background: t.rejectedIconBg, border: `1px solid ${t.rejectedIconBorder}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="32" height="32" viewBox="0 0 36 36"><path d="M13 13L23 23M23 13L13 23" stroke={t.rejected.color} strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", fontWeight: 600, color: t.rejected.color, margin: "0 0 8px" }}>Not this time</h2>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "13px", color: t.textSubtle, margin: "0 0 6px" }}>Kirti declined this purchase</p>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px", color: t.textGhost, margin: "0 0 36px", fontStyle: "italic" }}>"We already have a kettle at home"</p>
          <button onClick={() => setScreen(SCREENS.BROWSING)} style={{ width: "100%", padding: "16px", borderRadius: "16px", border: `1px solid ${t.secondaryBtnBorder}`, background: t.secondaryBtn, color: t.secondaryBtnColor, fontFamily: "'Inter', sans-serif", fontSize: "15px", fontWeight: 500, cursor: "pointer" }}>Continue browsing</button>
        </div>
      </div>
    );
  }
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: t.phoneBg, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: "-100px", right: "-80px", width: "280px", height: "280px", borderRadius: "50%", background: `radial-gradient(circle, ${t.glowOrange}, transparent 70%)`, pointerEvents: "none" }} />
      <StatusBar t={t} />
      <div style={{ padding: "8px 24px 20px" }}>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "10px", fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color: isDark ? "rgba(255,165,50,0.5)" : "rgba(200,120,0,0.5)", marginBottom: "6px" }}>Family guardian</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", fontWeight: 600, color: t.text, margin: "0 0 2px" }}>Good morning</h1>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "13px", color: t.textFaint, margin: 0 }}>What would you like to shop?</p>
      </div>
      <div style={{ padding: "0 20px 20px", display: "flex", gap: "10px" }}>
        {[{ name: "Flipkart", color: t.flipkartColor, glow: t.flipkartGlow, border: t.flipkartBorder }, { name: "Amazon", color: t.amazonColor, glow: t.amazonGlow, border: t.amazonBorder }].map(({ name, color, glow, border }) => (
          <button key={name} onClick={() => setScreen(SCREENS.BROWSING)} style={{ flex: 1, padding: "20px 16px", borderRadius: "18px", border: `1px solid ${border}`, background: `linear-gradient(145deg, ${glow}, transparent)`, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px" }}>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "15px", fontWeight: 600, color }}>{name}</span>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "11px", color: t.textGhost }}>Open store →</span>
          </button>
        ))}
      </div>
      <div style={{ padding: "0 20px", flex: 1, overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "11px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: t.textFaint }}>Recent</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {pastRequests.map((req, i) => (
            <GlassCard key={i} t={t} style={{ padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", borderRadius: "14px" }}>
              <div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "13px", fontWeight: 500, color: t.textMuted }}>{req.name}</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "11px", color: t.textGhost, marginTop: "3px" }}>{req.price} · {req.platform} · {req.time}</div>
              </div>
              <PillBadge variant={req.status} t={t}>{req.status}</PillBadge>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}

function ApproverScreen({ screen, setScreen, onDecision, t, isDark }) {
  if (screen === SCREENS.APPROVER_DETAIL) {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: t.phoneBg }}>
        <StatusBar t={t} />
        <div style={{ display: "flex", alignItems: "center", padding: "0 16px 12px", gap: "10px" }}>
          <button onClick={() => setScreen(SCREENS.APPROVER_HOME)} style={{ background: t.inputBg, border: "none", cursor: "pointer", padding: "8px", borderRadius: "12px", display: "flex" }}>
            <svg width="18" height="18" viewBox="0 0 20 20"><path d="M13 4L7 10L13 16" stroke={t.textMuted} strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
          </button>
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "14px", fontWeight: 600, color: t.textMuted }}>Review request</span>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 20px" }}>
          <div style={{ width: "100%", height: "180px", borderRadius: "20px", background: t.productImageBg, border: `1px solid ${t.productImageBorder}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px", position: "relative" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "20px", background: `radial-gradient(circle at 30% 40%, ${t.productImageGlow}, transparent 60%)` }} />
            <span style={{ fontSize: "72px", filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.15))" }}>🫖</span>
          </div>
          <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
            <PillBadge variant="platform" t={t}>{product.platform}</PillBadge>
            <PillBadge variant="new" t={t}>New request</PillBadge>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 600, color: t.text, margin: "0 0 10px" }}>{product.name}</h2>
          <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginBottom: "20px" }}>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "28px", fontWeight: 700, color: t.text }}>{product.price}</span>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "14px", color: t.textGhost, textDecoration: "line-through" }}>{product.originalPrice}</span>
          </div>
          <GlassCard t={t} style={{ marginBottom: "12px" }}>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "10px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: t.textGhost, marginBottom: "12px" }}>Requested by</div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: t.avatarMom.bg, border: `1px solid ${t.avatarMom.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', sans-serif", fontSize: "16px", fontWeight: 600, color: t.avatarMom.color }}>M</div>
              <div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "15px", fontWeight: 600, color: t.text }}>Mom</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px", color: t.textFaint, marginTop: "2px" }}>Shopper · Just now</div>
              </div>
            </div>
          </GlassCard>
          <GlassCard highlight t={t} style={{ marginBottom: "24px" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0, marginTop: "1px" }}><path d="M8 1L1 15H15Z" stroke={t.budgetAccent} strokeWidth="1.5" fill="none" /><path d="M8 6V9M8 11.5V12" stroke={t.budgetAccent} strokeWidth="1.5" strokeLinecap="round" /></svg>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px", fontWeight: 600, color: t.budgetAccent, marginBottom: "4px" }}>Budget insight</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px", color: t.textSubtle, lineHeight: 1.5 }}>Spent ₹2,497 this week · ₹5,000 monthly limit</div>
                <div style={{ marginTop: "10px", height: "4px", borderRadius: "2px", background: t.progressTrack, overflow: "hidden" }}>
                  <div style={{ width: "50%", height: "100%", borderRadius: "2px", background: t.progressFill }} />
                </div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: t.textGhost, marginTop: "6px" }}>50% of monthly budget used</div>
              </div>
            </div>
          </GlassCard>
          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={() => onDecision("rejected")} style={{ flex: 1, padding: "16px", borderRadius: "16px", border: `1px solid ${t.declineBorder}`, background: t.declineBg, fontFamily: "'Inter', sans-serif", fontSize: "15px", fontWeight: 600, color: t.declineColor, cursor: "pointer" }}>Decline</button>
            <button onClick={() => onDecision("approved")} style={{ flex: 1, padding: "16px", borderRadius: "16px", border: "none", background: t.approveBtn, fontFamily: "'Inter', sans-serif", fontSize: "15px", fontWeight: 600, color: "#fff", cursor: "pointer", boxShadow: t.approveShadow }}>Approve</button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: t.phoneBg, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: "-100px", left: "-80px", width: "280px", height: "280px", borderRadius: "50%", background: `radial-gradient(circle, ${t.glowPurple}, transparent 70%)`, pointerEvents: "none" }} />
      <StatusBar t={t} />
      <div style={{ padding: "8px 24px 20px" }}>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "10px", fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color: t.approverAccentFaint, marginBottom: "6px" }}>Family guardian</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", fontWeight: 600, color: t.text, margin: "0 0 2px" }}>Approvals</h1>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "13px", color: t.textFaint, margin: 0 }}>1 request needs your attention</p>
      </div>
      <div style={{ padding: "0 20px 16px", display: "flex", gap: "8px" }}>
        {[{ label: "Pending", count: 1, active: true }, { label: "History", count: null, active: false }].map(({ label, count, active }) => (
          <button key={label} style={{ padding: "9px 18px", borderRadius: "12px", border: active ? "none" : `1px solid ${t.cardBorder}`, background: active ? t.phoneInner : "transparent", fontFamily: "'Inter', sans-serif", fontSize: "12px", fontWeight: 500, color: active ? t.text : t.textFaint, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
            {label}
            {count && <span style={{ background: "#ff6200", color: "#fff", fontSize: "10px", fontWeight: 700, width: "18px", height: "18px", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center" }}>{count}</span>}
          </button>
        ))}
      </div>
      <div style={{ padding: "0 20px", flex: 1, overflowY: "auto" }}>
        <GlassCard highlight t={t} onClick={() => setScreen(SCREENS.APPROVER_DETAIL)} style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
            <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: t.productImageBg, border: `1px solid ${t.productImageBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0 }}>🫖</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "14px", fontWeight: 600, color: t.text }}>{product.name}</div>
                <PillBadge variant="new" t={t}>New</PillBadge>
              </div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "13px", color: t.textFaint, marginTop: "4px" }}>{product.price} · {product.platform}</div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px", color: t.textGhost, marginTop: "4px" }}>From Mom · Just now</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
            <button onClick={(e) => { e.stopPropagation(); onDecision("rejected"); }} style={{ flex: 1, padding: "11px", borderRadius: "12px", border: `1px solid ${t.declineBorder}`, background: t.declineBg, fontFamily: "'Inter', sans-serif", fontSize: "13px", fontWeight: 600, color: t.declineColor, cursor: "pointer" }}>Decline</button>
            <button onClick={(e) => { e.stopPropagation(); onDecision("approved"); }} style={{ flex: 1, padding: "11px", borderRadius: "12px", border: "none", background: t.approveBtn, fontFamily: "'Inter', sans-serif", fontSize: "13px", fontWeight: 600, color: "#fff", cursor: "pointer" }}>Approve</button>
          </div>
        </GlassCard>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "10px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: t.textGhost, marginBottom: "12px" }}>Recent decisions</div>
        {pastRequests.slice(0, 4).map((req, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: i < 3 ? `1px solid ${t.sectionBorder}` : "none" }}>
            <div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "13px", fontWeight: 500, color: t.textMuted }}>{req.name}</div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "11px", color: t.textGhost, marginTop: "3px" }}>{req.price} · {req.time}</div>
            </div>
            <div style={{ width: "24px", height: "24px", borderRadius: "8px", background: req.status === "approved" ? t.approved.bg : t.rejected.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {req.status === "approved"
                ? <svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 6L5 8.5L9.5 3.5" stroke={t.approved.color} strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>
                : <svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 3L9 9M9 3L3 9" stroke={t.rejected.color} strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>
              }
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shopperScreen, setShopperScreen] = useState(SCREENS.HOME);
  const [approverScreen, setApproverScreen] = useState(SCREENS.APPROVER_HOME);
  const [activePhone, setActivePhone] = useState("shopper");

  const t = isDark ? themes.dark : themes.light;

  const toggleTheme = useCallback(() => {
    setIsAnimating(true);
    setIsDark((prev) => !prev);
    setTimeout(() => setIsAnimating(false), 1500);
  }, []);

  const handleBuyNow = () => { setShopperScreen(SCREENS.WAITING); setActivePhone("approver"); };
  const handleDecision = (decision) => {
    setActivePhone("shopper"); setApproverScreen(SCREENS.APPROVER_HOME);
    setTimeout(() => { setShopperScreen(decision === "approved" ? SCREENS.APPROVED : SCREENS.REJECTED); }, 400);
  };

  const steps = [
    { label: "Browse", active: shopperScreen === SCREENS.HOME || shopperScreen === SCREENS.BROWSING },
    { label: "Intercept", active: shopperScreen === SCREENS.WAITING },
    { label: "Decide", active: approverScreen === SCREENS.APPROVER_DETAIL },
    { label: "Result", active: shopperScreen === SCREENS.APPROVED || shopperScreen === SCREENS.REJECTED },
  ];
  const currentStep = shopperScreen === SCREENS.HOME || shopperScreen === SCREENS.BROWSING ? 0
    : shopperScreen === SCREENS.WAITING ? 1
    : approverScreen === SCREENS.APPROVER_DETAIL ? 2 : 3;

  return (
    <div style={{
      minHeight: "100vh", background: t.bg,
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "48px 20px", position: "relative", overflow: "hidden",
      transition: "background 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />

      <CelestialAnimation isDark={isDark} isAnimating={isAnimating} />

      <div style={{ position: "absolute", top: "-200px", left: "50%", transform: "translateX(-50%)", width: "800px", height: "600px", borderRadius: "50%", background: `radial-gradient(circle, ${t.glowOrange}, transparent 60%)`, pointerEvents: "none", transition: "all 0.6s ease" }} />
      <div style={{ position: "absolute", bottom: "-200px", right: "-100px", width: "600px", height: "600px", borderRadius: "50%", background: `radial-gradient(circle, ${t.glowPurple}, transparent 60%)`, pointerEvents: "none", transition: "all 0.6s ease" }} />

      <div style={{ position: "absolute", top: "48px", right: "40px", zIndex: 100 }}>
        <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
      </div>

      <div style={{ textAlign: "center", marginBottom: "12px", position: "relative" }}>
        <div style={{
          fontFamily: "'Inter', sans-serif", fontSize: "10px", fontWeight: 600,
          letterSpacing: "0.2em", textTransform: "uppercase",
          background: t.brandGradient,
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          marginBottom: "12px",
        }}>Family spending guardian</div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif", fontSize: "34px", fontWeight: 600,
          color: t.text, margin: "0 0 8px", letterSpacing: "-0.02em",
          transition: "color 0.6s ease",
        }}>Smart shopping,<br />family approved</h1>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "13px", color: t.textFaint, margin: 0, transition: "color 0.6s ease" }}>
          Experience the approval flow live
        </p>
      </div>

      <div style={{
        display: "flex", justifyContent: "center", gap: "4px", marginBottom: "40px", marginTop: "20px",
        padding: "6px 8px", background: t.stepBg, borderRadius: "14px",
        border: `1px solid ${t.stepBorder}`, transition: "all 0.6s ease",
      }}>
        {steps.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            <div style={{
              padding: "6px 14px", borderRadius: "10px",
              background: currentStep >= i ? t.stepActiveBg : "transparent",
              border: `1px solid ${currentStep >= i ? t.stepActiveBorder : "transparent"}`,
              transition: "all 0.4s ease",
            }}>
              <span style={{
                fontFamily: "'Inter', sans-serif", fontSize: "11px", fontWeight: 600,
                color: currentStep >= i ? t.stepActiveColor : t.textGhost,
                transition: "color 0.4s ease",
              }}>{s.label}</span>
            </div>
            {i < 3 && <div style={{
              width: "20px", height: "1px",
              background: currentStep > i ? t.stepActiveBorder : t.sectionBorder,
              transition: "background 0.4s ease",
            }} />}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: "48px", alignItems: "flex-start", flexWrap: "wrap", justifyContent: "center" }}>
        <div onClick={() => setActivePhone("shopper")} style={{ cursor: "pointer" }}>
          <PhoneFrame label="Mom's phone" isActive={activePhone === "shopper"} t={t}>
            <ShopperScreen screen={shopperScreen} setScreen={(s) => { setShopperScreen(s); setActivePhone("shopper"); }} onBuyNow={handleBuyNow} t={t} isDark={isDark} />
          </PhoneFrame>
        </div>
        <div onClick={() => setActivePhone("approver")} style={{ cursor: "pointer" }}>
          <PhoneFrame label="Your phone" isActive={activePhone === "approver"} t={t}>
            <ApproverScreen screen={approverScreen} setScreen={(s) => { setApproverScreen(s); setActivePhone("approver"); }} onDecision={handleDecision} t={t} isDark={isDark} />
          </PhoneFrame>
        </div>
      </div>

      <div style={{
        marginTop: "36px", padding: "14px 28px",
        background: t.card, borderRadius: "14px",
        border: `1px solid ${t.cardBorder}`, maxWidth: "460px", textAlign: "center",
        transition: "all 0.6s ease",
      }}>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px", color: t.textFaint, margin: 0, lineHeight: 1.6, transition: "color 0.6s ease" }}>
          <span style={{ color: t.textMuted, fontWeight: 600, transition: "color 0.6s ease" }}>Try it →</span> Open Flipkart on Mom's phone, tap Buy now, then approve or decline from your phone.
        </p>
      </div>
    </div>
  );
}
