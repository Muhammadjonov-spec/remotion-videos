/**
 * src/remotion/components/CustomScenes.tsx
 * 12 bespoke animated UI, device vector, and data-storytelling scenes
 * tailored to "Nega hamma Linuxni maqtaydi, lekin Windows/Mac ishlatadi?"
 */

import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";

export interface CustomSceneProps {
  sceneId: number;
  title: string;
  badgeText: string;
  durationInFrames: number;
}

const FONT_HEAD = "Montserrat, Inter, sans-serif";
const FONT_BODY = "Inter, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Fira Code', Consolas, monospace";

/** Subtle dark grid + top ambient glow matching reference aesthetics */
const GridBackdrop: React.FC<{ accent?: string }> = ({ accent = "#38BDF8" }) => (
  <svg
    viewBox="0 0 1080 1920"
    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
  >
    <defs>
      <pattern id="bgGrid" width="60" height="60" patternUnits="userSpaceOnUse">
        <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1.5" />
      </pattern>
      <radialGradient id="topGlow" cx="50%" cy="22%" r="55%">
        <stop offset="0%" stopColor={accent} stopOpacity="0.16" />
        <stop offset="100%" stopColor="#090B10" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="#090B10" />
    <rect width="1080" height="1920" fill="url(#bgGrid)" />
    <rect width="1080" height="1920" fill="url(#topGlow)" />
  </svg>
);

/** Reusable Top Hook Banner */
const TopHookHeader: React.FC<{
  pill: string;
  pillColor?: string;
  headline: string;
  highlightWord?: string;
  highlightColor?: string;
}> = ({
  pill,
  pillColor = "#EF4444",
  headline,
  highlightWord,
  highlightColor = "#38BDF8",
}) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 12], [-24, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  const parts = highlightWord && headline.includes(highlightWord)
    ? headline.split(highlightWord)
    : [headline];

  return (
    <div
      style={{
        position: "absolute",
        top: 78,
        left: 56,
        right: 56,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
        transform: `translateY(${y}px)`,
        opacity,
        zIndex: 10,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 22px",
          borderRadius: 999,
          backgroundColor: "rgba(255,255,255,0.07)",
          border: `1.5px solid ${pillColor}55`,
          fontFamily: FONT_HEAD,
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: "1.4px",
          color: "#F8FAFC",
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: pillColor,
            display: "inline-block",
          }}
        />
        {pill}
      </div>

      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 44,
          fontWeight: 900,
          color: "#F8FAFC",
          textAlign: "center",
          lineHeight: 1.18,
          letterSpacing: "-0.5px",
        }}
      >
        {parts.length === 2 ? (
          <>
            {parts[0]}
            <span
              style={{
                color: highlightColor,
                border: `2.5px solid ${highlightColor}`,
                backgroundColor: `${highlightColor}1A`,
                padding: "2px 14px",
                borderRadius: 12,
                fontStyle: "italic",
                display: "inline-block",
              }}
            >
              {highlightWord}
            </span>
            {parts[1]}
          </>
        ) : (
          headline
        )}
      </div>
    </div>
  );
};

/** Glassmorphic container card centered in safe zone (y: 280..1450) */
const CenterStageCard: React.FC<{
  children: React.ReactNode;
  borderColor?: string;
  padding?: string;
}> = ({ children, borderColor = "rgba(255,255,255,0.12)", padding = "36px" }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 14], [0.93, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.25)),
  });
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        top: 295,
        left: 64,
        right: 64,
        height: 1120,
        borderRadius: 36,
        backgroundColor: "rgba(17, 21, 31, 0.92)",
        border: `2px solid ${borderColor}`,
        boxShadow: "0 30px 80px rgba(0, 0, 0, 0.75)",
        padding,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        transform: `scale(${scale})`,
        opacity,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};

/** Scene 1: Hamma Linuxni maqtaydi — Laptop device + 3 praise badges */
const Scene1LinuxPraise: React.FC = () => {
  const frame = useCurrentFrame();
  const badges = [
    { label: "TEZ ISHLAYDI", sub: "Minimal resurs", color: "#38BDF8", icon: "⚡", delay: 16 },
    { label: "MUTLAQO BEPUL", sub: "0$ litsenziya", color: "#22C55E", icon: "💎", delay: 32 },
    { label: "XAVFSIZ TIZIM", sub: "Ochiq kod", color: "#FACC15", icon: "🛡️", delay: 48 },
  ];

  return (
    <>
      <GridBackdrop accent="#38BDF8" />
      <TopHookHeader
        pill="MUHOKAMA"
        pillColor="#38BDF8"
        headline="Hamma Linuxni maqtaydi"
        highlightWord="Linuxni"
        highlightColor="#38BDF8"
      />
      <CenterStageCard borderColor="rgba(56,189,248,0.3)">
        {/* Vector Laptop Drawing running Linux */}
        <svg viewBox="0 0 840 430" style={{ width: "100%", height: 420 }}>
          <rect x="130" y="30" width="580" height="330" rx="22" fill="#0B1120" stroke="#475569" strokeWidth="6" />
          <rect x="152" y="52" width="536" height="286" rx="12" fill="#0F172A" />
          {/* Terminal header dots */}
          <circle cx="182" cy="78" r="7" fill="#EF4444" />
          <circle cx="206" cy="78" r="7" fill="#FACC15" />
          <circle cx="230" cy="78" r="7" fill="#22C55E" />
          <text x="420" y="84" fill="#94A3B8" fontSize="20" fontFamily={FONT_MONO} textAnchor="middle">
            linux-kernel 6.12 LTS
          </text>
          {/* Stylized Penguin / Tux geometric badge */}
          <circle cx="420" cy="195" r="72" fill="#1E293B" stroke="#38BDF8" strokeWidth="4" />
          <text x="420" y="218" fontSize="72" textAnchor="middle">🐧</text>
          <text x="420" y="305" fill="#38BDF8" fontSize="26" fontWeight="800" fontFamily={FONT_MONO} textAnchor="middle">
            $ uname -a  # FAST & FREE
          </text>
          {/* Laptop base */}
          <path d="M 70 362 L 770 362 L 800 398 L 40 398 Z" fill="#334155" />
          <rect x="355" y="368" width="130" height="10" rx="5" fill="#64748B" />
        </svg>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {badges.map((b, i) => {
            const p = interpolate(frame, [b.delay, b.delay + 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.back(1.4)),
            });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "24px 30px",
                  borderRadius: 22,
                  backgroundColor: "rgba(30, 41, 59, 0.78)",
                  border: `2px solid ${b.color}55`,
                  transform: `translateY(${(1 - p) * 28}px)`,
                  opacity: p,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <span style={{ fontSize: 42 }}>{b.icon}</span>
                  <div>
                    <div style={{ fontFamily: FONT_HEAD, fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>
                      {b.label}
                    </div>
                    <div style={{ fontFamily: FONT_BODY, fontSize: 22, color: "#94A3B8" }}>{b.sub}</div>
                  </div>
                </div>
                <div
                  style={{
                    padding: "8px 18px",
                    borderRadius: 12,
                    backgroundColor: `${b.color}22`,
                    color: b.color,
                    fontFamily: FONT_HEAD,
                    fontSize: 22,
                    fontWeight: 800,
                  }}
                >
                  ✓ TASDIQLANGAN
                </div>
              </div>
            );
          })}
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 2: Lekin nega ko'pchilik Windows yoki Mac ishlatadi? — 3 Devices + Usage Bars */
const Scene2MarketDevices: React.FC = () => {
  const frame = useCurrentFrame();
  const bars = [
    { name: "Windows PC", pct: 72, color: "#38BDF8", sub: "Monitor + Desktop", icon: "monitor" },
    { name: "macOS (MacBook)", pct: 16, color: "#A78BFA", sub: "Laptop Setup", icon: "laptop" },
    { name: "Linux Desktop", pct: 4, color: "#FACC15", sub: "Oddiy foydalanuvchilar", icon: "terminal" },
  ];

  return (
    <>
      <GridBackdrop accent="#F59E0B" />
      <TopHookHeader
        pill="SAVOL"
        pillColor="#F59E0B"
        headline="Nega hamma Windows yoki Mac ishlatadi?"
        highlightWord="Windows yoki Mac"
        highlightColor="#F59E0B"
      />
      <CenterStageCard borderColor="rgba(245,158,11,0.32)">
        {/* 3 Device SVG Illustrations side by side */}
        <svg viewBox="0 0 860 320" style={{ width: "100%", height: 310 }}>
          {/* Windows Desktop Monitor */}
          <g transform="translate(30, 20)">
            <rect x="0" y="0" width="240" height="170" rx="14" fill="#0F172A" stroke="#38BDF8" strokeWidth="4" />
            <rect x="75" y="45" width="40" height="40" rx="4" fill="#38BDF8" />
            <rect x="125" y="45" width="40" height="40" rx="4" fill="#38BDF8" />
            <rect x="75" y="95" width="40" height="40" rx="4" fill="#38BDF8" />
            <rect x="125" y="95" width="40" height="40" rx="4" fill="#38BDF8" />
            <rect x="100" y="170" width="40" height="34" fill="#475569" />
            <rect x="65" y="204" width="110" height="14" rx="7" fill="#64748B" />
            <text x="120" y="255" fill="#F8FAFC" fontSize="24" fontWeight="800" fontFamily={FONT_HEAD} textAnchor="middle">
              WINDOWS
            </text>
          </g>

          {/* MacBook Laptop */}
          <g transform="translate(310, 20)">
            <rect x="20" y="10" width="200" height="150" rx="14" fill="#0F172A" stroke="#A78BFA" strokeWidth="4" />
            <circle cx="120" cy="85" r="32" fill="#A78BFA" fillOpacity="0.2" stroke="#A78BFA" strokeWidth="3" />
            <text x="120" y="95" fill="#E9D5FF" fontSize="34" fontWeight="900" fontFamily={FONT_HEAD} textAnchor="middle">
              
            </text>
            <path d="M 0 162 L 240 162 L 255 186 L -15 186 Z" fill="#475569" />
            <text x="120" y="255" fill="#F8FAFC" fontSize="24" fontWeight="800" fontFamily={FONT_HEAD} textAnchor="middle">
              MACBOOK
            </text>
          </g>

          {/* Linux Terminal Box */}
          <g transform="translate(590, 20)">
            <rect x="10" y="10" width="230" height="175" rx="14" fill="#020617" stroke="#FACC15" strokeWidth="4" />
            <text x="35" y="60" fill="#FACC15" fontSize="26" fontWeight="800" fontFamily={FONT_MONO}>
              root@pc:~#
            </text>
            <text x="35" y="105" fill="#94A3B8" fontSize="22" fontFamily={FONT_MONO}>
              sudo apt...
            </text>
            <rect x="35" y="128" width="18" height="28" fill="#FACC15" opacity={frame % 20 < 10 ? 1 : 0.2} />
            <text x="125" y="255" fill="#F8FAFC" fontSize="24" fontWeight="800" fontFamily={FONT_HEAD} textAnchor="middle">
              LINUX
            </text>
          </g>
        </svg>

        {/* Market Share Comparison Bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 24, fontWeight: 800, color: "#94A3B8", letterSpacing: "1px" }}>
            SHAXSIY KOMPYUTERLAR ULUSHI (DESKTOP OS)
          </div>
          {bars.map((bar, idx) => {
            const w = interpolate(frame, [15 + idx * 10, 55 + idx * 10], [0, bar.pct], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            return (
              <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontFamily: FONT_HEAD, fontSize: 30, fontWeight: 800, color: "#FFFFFF" }}>
                    {bar.name}
                  </span>
                  <span style={{ fontFamily: FONT_HEAD, fontSize: 36, fontWeight: 900, color: bar.color }}>
                    {Math.round(w)}%
                  </span>
                </div>
                <div style={{ width: "100%", height: 28, borderRadius: 14, backgroundColor: "#1E293B", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${Math.max(4, w)}%`,
                      height: "100%",
                      borderRadius: 14,
                      backgroundColor: bar.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            padding: "20px 28px",
            borderRadius: 18,
            backgroundColor: "rgba(245,158,11,0.14)",
            border: "1.5px solid rgba(245,158,11,0.45)",
            fontFamily: FONT_HEAD,
            fontSize: 26,
            fontWeight: 800,
            color: "#FDE68A",
            textAlign: "center",
          }}
        >
          ❓ Agar Linux zo‘r bo‘lsa, nega desktopda atigi ~4%?
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 3: Keling ochig'ini gaplashamiz — Quote Card (like reference screenshot 3) */
const Scene3MoshQuote: React.FC = () => {
  const frame = useCurrentFrame();
  const cardPop = interpolate(frame, [15, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <>
      <GridBackdrop accent="#22C55E" />
      <TopHookHeader
        pill="OCHIQ SUHBAT"
        pillColor="#22C55E"
        headline="Keling, ochig‘ini gaplashamiz"
        highlightWord="ochig‘ini"
        highlightColor="#22C55E"
      />
      <CenterStageCard borderColor="rgba(34,197,94,0.3)" padding="48px">
        <div style={{ display: "flex", flexDirection: "column", gap: 34, marginTop: 20 }}>
          <div
            style={{
              alignSelf: "flex-start",
              padding: "10px 22px",
              borderRadius: 12,
              backgroundColor: "rgba(255,255,255,0.06)",
              fontFamily: FONT_BODY,
              fontSize: 22,
              color: "#94A3B8",
            }}
          >
            💬 Mosh amakining xulosasi · real tajriba
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div
              style={{
                width: 110,
                height: 110,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #22C55E, #38BDF8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 56,
              }}
            >
              👨‍💻
            </div>
            <div>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 38, fontWeight: 900, color: "#FFFFFF" }}>
                Mosh Amaki
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 24, color: "#94A3B8" }}>
                Dasturlash va tizimlar bo‘yicha mentor
              </div>
            </div>
          </div>

          <div
            style={{
              fontFamily: "Georgia, serif",
              fontSize: 48,
              lineHeight: 1.38,
              color: "#F8FAFC",
              fontStyle: "italic",
              padding: "20px 0",
            }}
          >
            “Linux — haqiqatan ham zo‘r tizim. Lekin har bir vositaning o‘z o‘rni bor.”
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            opacity: cardPop,
            transform: `translateY(${(1 - cardPop) * 20}px)`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "24px 28px",
              borderRadius: 20,
              backgroundColor: "rgba(34, 197, 94, 0.14)",
              border: "2px solid rgba(34, 197, 94, 0.45)",
            }}
          >
            <span style={{ fontFamily: FONT_HEAD, fontSize: 28, fontWeight: 800, color: "#4ADE80" }}>
              ✓ Linuxning kuchli tomoni
            </span>
            <span style={{ fontFamily: FONT_BODY, fontSize: 24, color: "#CBD5E1" }}>Serverlar & Kod</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "24px 28px",
              borderRadius: 20,
              backgroundColor: "rgba(239, 68, 68, 0.14)",
              border: "2px solid rgba(239, 68, 68, 0.45)",
            }}
          >
            <span style={{ fontFamily: FONT_HEAD, fontSize: 28, fontWeight: 800, color: "#F87171" }}>
              ✕ Zaif tomoni
            </span>
            <span style={{ fontFamily: FONT_BODY, fontSize: 24, color: "#CBD5E1" }}>Kundalik ofis</span>
          </div>
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 4: 90% Serverlar & Superkompyuterlar — Server Rack SVG + 90% Precision Dial */
const Scene4Server90: React.FC = () => {
  const frame = useCurrentFrame();
  const pct = Math.round(
    interpolate(frame, [8, 52], [0, 90], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    })
  );
  const r = 135;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);

  return (
    <>
      <GridBackdrop accent="#F59E0B" />
      <TopHookHeader
        pill="GLOBAL STATISTIKA"
        pillColor="#F59E0B"
        headline="Dunyodagi serverlarning 90% i"
        highlightWord="90% i"
        highlightColor="#F59E0B"
      />
      <CenterStageCard borderColor="rgba(245,158,11,0.35)">
        {/* Server Rack & Supercomputer Cluster SVG */}
        <svg viewBox="0 0 840 340" style={{ width: "100%", height: 330 }}>
          {[0, 1, 2].map((col) => {
            const x = 65 + col * 245;
            return (
              <g key={col} transform={`translate(${x}, 20)`}>
                <rect x="0" y="0" width="210" height="270" rx="18" fill="#0B1120" stroke="#334155" strokeWidth="4" />
                {[0, 1, 2, 3].map((unit) => {
                  const uy = 24 + unit * 60;
                  const blink = (frame + col * 5 + unit * 3) % 18 < 10;
                  return (
                    <g key={unit}>
                      <rect x="18" y={uy} width="174" height="44" rx="8" fill="#1E293B" />
                      <circle cx="40" cy={uy + 22} r="6" fill={blink ? "#22C55E" : "#15803D"} />
                      <circle cx="62" cy={uy + 22} r="6" fill="#38BDF8" />
                      <rect x="90" y={uy + 17} width="84" height="10" rx="5" fill="#475569" />
                    </g>
                  );
                })}
              </g>
            );
          })}
          <text x="420" y="325" fill="#94A3B8" fontSize="24" fontWeight="700" fontFamily={FONT_MONO} textAnchor="middle">
            CLOUD SERVERS · TOP500 SUPERCOMPUTERS
          </text>
        </svg>

        {/* Precision Golden Gauge (matching screenshot 2) */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <svg viewBox="0 0 380 380" style={{ width: 380, height: 380 }}>
            <defs>
              <linearGradient id="amberDial" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#F97316" />
              </linearGradient>
            </defs>
            <circle cx="190" cy="190" r={r} fill="none" stroke="#1E293B" strokeWidth="22" />
            <circle
              cx="190"
              cy="190"
              r={r}
              fill="none"
              stroke="url(#amberDial)"
              strokeWidth="22"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              transform="rotate(-90 190 190)"
            />
            <text x="190" y="130" fill="#FACC15" fontSize="34" textAnchor="middle">🖥️</text>
            <text x="190" y="218" fill="#FFFFFF" fontSize="86" fontWeight="900" fontFamily={FONT_HEAD} textAnchor="middle">
              {pct}%
            </text>
            <text x="190" y="262" fill="#94A3B8" fontSize="22" fontWeight="700" fontFamily={FONT_BODY} textAnchor="middle">
              Linux Serverlar
            </text>
          </svg>
        </div>

        <div
          style={{
            padding: "20px 26px",
            borderRadius: 18,
            backgroundColor: "rgba(30,41,59,0.7)",
            fontFamily: FONT_HEAD,
            fontSize: 26,
            fontWeight: 800,
            color: "#F8FAFC",
            textAlign: "center",
          }}
        >
          Google, Amazon, NASA — hammasi Linuxda ishlaydi
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 5: Virus yo'q, tizim yengil, o'zgartirasiz — 3-Step Checklist Card (like screenshot 4) */
const Scene5LinuxPillars: React.FC = () => {
  const frame = useCurrentFrame();
  const rules = [
    { num: 1, title: "Virus deyarli yo‘q", desc: "Kuchli ruxsatlar tizimi va ochiq audit", tag: "100% himoya", delay: 8 },
    { num: 2, title: "Tizim juda yengil", desc: "Eski noutbukda ham uchib ishlaydi (~1 GB RAM)", tag: "Tezlik", delay: 28 },
    { num: 3, title: "Xohlagancha o‘zgartirasiz", desc: "Interfeysdan yadrogacha to‘liq nazorat", tag: "Ochiq kod", delay: 48 },
  ];

  return (
    <>
      <GridBackdrop accent="#10B981" />
      <TopHookHeader
        pill="3 TA ASOSIY KUCHI"
        pillColor="#10B981"
        headline="Nima uchun Linux bu qadar zo‘r?"
        highlightWord="Linux"
        highlightColor="#10B981"
      />
      <CenterStageCard borderColor="rgba(16,185,129,0.32)">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 16, borderBottom: "1.5px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: "#10B981", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>
              🐧
            </div>
            <div>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>Linux Kernel</div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: "#94A3B8" }}>/etc/system/capabilities</div>
            </div>
          </div>
          <div style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: "rgba(16,185,129,0.16)", color: "#34D399", fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700 }}>
            ● active
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26, margin: "10px 0" }}>
          {rules.map((r) => {
            const active = frame >= r.delay;
            const prog = interpolate(frame, [r.delay, r.delay + 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            return (
              <div
                key={r.num}
                style={{
                  padding: "28px 30px",
                  borderRadius: 24,
                  backgroundColor: active ? "rgba(16, 185, 129, 0.1)" : "rgba(30, 41, 59, 0.45)",
                  border: active ? "2px solid #10B981" : "2px solid rgba(255,255,255,0.08)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  opacity: interpolate(frame, [r.delay - 6, r.delay + 6], [0.45, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        backgroundColor: active ? "#FFFFFF" : "#334155",
                        color: active ? "#090B10" : "#CBD5E1",
                        fontFamily: FONT_HEAD,
                        fontSize: 24,
                        fontWeight: 900,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {r.num}
                    </div>
                    <span style={{ fontFamily: FONT_HEAD, fontSize: 30, fontWeight: 800, color: "#FFFFFF" }}>
                      {r.title}
                    </span>
                  </div>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      backgroundColor: active ? "#10B981" : "#1E293B",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFFFFF",
                      fontSize: 22,
                      fontWeight: 900,
                    }}
                  >
                    ✓
                  </div>
                </div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 23, color: "#CBD5E1", paddingLeft: 62 }}>
                  {r.desc}
                </div>
                <div style={{ marginLeft: 62, height: 10, borderRadius: 6, backgroundColor: "#1E293B", overflow: "hidden" }}>
                  <div style={{ width: `${prog * 100}%`, height: "100%", backgroundColor: "#22C55E", borderRadius: 6 }} />
                </div>
              </div>
            );
          })}
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 6: Lekin kundalik ishga kelganda muammo boshlanadi — Alert Monitor SVG */
const Scene6DailyProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.25) * 0.03;
  const issues = ["Drayverlar mos emas", "Tanish dasturlar yo‘q", "Sozlashga ko‘p vaqt"];

  return (
    <>
      <GridBackdrop accent="#EF4444" />
      <TopHookHeader
        pill="BURILISH NUQTASI"
        pillColor="#EF4444"
        headline="Kundalik ishda muammo boshlanadi"
        highlightWord="muammo"
        highlightColor="#EF4444"
      />
      <CenterStageCard borderColor="rgba(239,68,68,0.45)">
        {/* Warning Desktop Monitor SVG */}
        <svg viewBox="0 0 840 420" style={{ width: "100%", height: 420 }}>
          <rect x="110" y="25" width="620" height="320" rx="24" fill="#180B0E" stroke="#EF4444" strokeWidth="6" />
          <g transform={`translate(420, 165) scale(${pulse}) translate(-420, -165)`}>
            <polygon points="420,75 510,235 330,235" fill="rgba(239,68,68,0.22)" stroke="#EF4444" strokeWidth="8" strokeLinejoin="round" />
            <text x="420" y="212" fill="#EF4444" fontSize="92" fontWeight="900" fontFamily={FONT_HEAD} textAnchor="middle">
              !
            </text>
          </g>
          <text x="420" y="302" fill="#FCA5A5" fontSize="28" fontWeight="800" fontFamily={FONT_MONO} textAnchor="middle">
            SYSTEM ALERT: DESKTOP FRICTION
          </text>
          <rect x="370" y="345" width="100" height="40" fill="#475569" />
          <rect x="300" y="385" width="240" height="16" rx="8" fill="#64748B" />
        </svg>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {issues.map((txt, idx) => {
            const p = interpolate(frame, [8 + idx * 10, 20 + idx * 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: "24px 30px",
                  borderRadius: 20,
                  backgroundColor: "rgba(239,68,68,0.14)",
                  border: "2px solid rgba(239,68,68,0.45)",
                  opacity: p,
                  transform: `translateX(${(1 - p) * -30}px)`,
                }}
              >
                <span style={{ fontSize: 34 }}>⚠️</span>
                <span style={{ fontFamily: FONT_HEAD, fontSize: 30, fontWeight: 800, color: "#FEE2E2" }}>
                  {txt}
                </span>
              </div>
            );
          })}
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 7: Oddiy ofis ishlari uchun Linux terminali og'irlik qiladi — Office Docs vs Heavy Terminal */
const Scene7OfficeTerminal: React.FC = () => {
  const frame = useCurrentFrame();
  const tilt = interpolate(frame, [10, 40], [0, 6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <>
      <GridBackdrop accent="#F59E0B" />
      <TopHookHeader
        pill="OFIS ISHLARI"
        pillColor="#F59E0B"
        headline="Oddiy ofisga terminal og‘irlik qiladi"
        highlightWord="terminal"
        highlightColor="#F59E0B"
      />
      <CenterStageCard borderColor="rgba(245,158,11,0.35)">
        {/* Top: Office Laptop & Documents */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "28px 32px",
            borderRadius: 24,
            backgroundColor: "rgba(56,189,248,0.1)",
            border: "2px solid rgba(56,189,248,0.35)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 900, color: "#FFFFFF" }}>
              Oddiy ofis vazifalari
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 24, color: "#94A3B8" }}>
              Word, Excel, PDF, Printer, Zoom...
            </div>
          </div>
          <div style={{ display: "flex", gap: 14, fontSize: 52 }}>
            <span>📄</span>
            <span>📊</span>
            <span>🖨️</span>
          </div>
        </div>

        {/* Middle: Animated Balance / Weight SVG */}
        <svg viewBox="0 0 840 240" style={{ width: "100%", height: 230 }}>
          <line x1="420" y1="210" x2="420" y2="55" stroke="#64748B" strokeWidth="10" strokeLinecap="round" />
          <rect x="330" y="205" width="180" height="18" rx="9" fill="#64748B" />
          <g transform={`rotate(${tilt} 420 65)`}>
            <line x1="150" y1="65" x2="690" y2="65" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
            <rect x="60" y="85" width="210" height="90" rx="16" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
            <text x="165" y="138" fill="#38BDF8" fontSize="24" fontWeight="800" fontFamily={FONT_HEAD} textAnchor="middle">
              OFIS ISHI
            </text>
            <rect x="570" y="85" width="220" height="90" rx="16" fill="#1F1215" stroke="#EF4444" strokeWidth="3" />
            <text x="680" y="138" fill="#F87171" fontSize="24" fontWeight="800" fontFamily={FONT_HEAD} textAnchor="middle">
              TERMINAL 🏋️
            </text>
          </g>
        </svg>

        {/* Bottom: Heavy Terminal Box */}
        <div
          style={{
            padding: "28px 32px",
            borderRadius: 24,
            backgroundColor: "#020617",
            border: "2px solid #EF4444",
            fontFamily: FONT_MONO,
            fontSize: 24,
            lineHeight: 1.6,
            color: "#CBD5E1",
          }}
        >
          <div style={{ color: "#94A3B8", marginBottom: 8 }}>bash — oddiy ofis foydalanuvchisi</div>
          <div style={{ color: "#FACC15" }}>$ sudo apt-get install cups-driver</div>
          <div style={{ color: "#F87171" }}>E: Dependency conflict: libprinter-dev</div>
          <div style={{ marginTop: 12, color: "#FCA5A5", fontFamily: FONT_HEAD, fontWeight: 800 }}>
            ❌ Oddiy xodimga bu ortiqcha bosh og‘rig‘i!
          </div>
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 8: Sizga Photoshop, Premiere yoki sevimli o'yiningiz kerakmi? — Apps + Gaming Device SVGs */
const Scene8AppsGaming: React.FC = () => {
  const frame = useCurrentFrame();
  const apps = [
    { code: "Ps", name: "Photoshop", color: "#31A8FF", bg: "#001E36", delay: 6 },
    { code: "Pr", name: "Premiere Pro", color: "#9999FF", bg: "#00005B", delay: 20 },
    { code: "🎮", name: "AAA O‘yinlar", color: "#22C55E", bg: "#052E16", delay: 34 },
  ];

  return (
    <>
      <GridBackdrop accent="#A855F7" />
      <TopHookHeader
        pill="DASTURLAR VA O‘YINLAR"
        pillColor="#A855F7"
        headline="Photoshop, Premiere yoki o‘yin kerakmi?"
        highlightWord="Photoshop, Premiere"
        highlightColor="#A855F7"
      />
      <CenterStageCard borderColor="rgba(168,85,247,0.35)">
        {/* Creative Workstation + Gamepad SVG */}
        <svg viewBox="0 0 840 310" style={{ width: "100%", height: 300 }}>
          {/* Ultrawide Monitor */}
          <rect x="80" y="20" width="440" height="220" rx="18" fill="#0F172A" stroke="#A855F7" strokeWidth="5" />
          <rect x="108" y="48" width="260" height="145" rx="10" fill="#1E1B4B" />
          <rect x="385" y="48" width="110" height="145" rx="10" fill="#312E81" />
          <rect x="125" y="150" width="225" height="22" rx="6" fill="#A855F7" fillOpacity="0.6" />
          <rect x="275" y="240" width="50" height="32" fill="#475569" />
          <rect x="215" y="272" width="170" height="14" rx="7" fill="#64748B" />

          {/* Game Controller Vector */}
          <g transform="translate(565, 85)">
            <rect x="0" y="30" width="210" height="115" rx="52" fill="#1E293B" stroke="#22C55E" strokeWidth="5" />
            <circle cx="62" cy="88" r="18" fill="#334155" stroke="#94A3B8" strokeWidth="3" />
            <circle cx="152" cy="72" r="9" fill="#22C55E" />
            <circle cx="172" cy="92" r="9" fill="#EF4444" />
            <circle cx="132" cy="92" r="9" fill="#38BDF8" />
            <circle cx="152" cy="112" r="9" fill="#FACC15" />
          </g>
        </svg>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {apps.map((app, i) => {
            const p = interpolate(frame, [app.delay, app.delay + 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.back(1.3)),
            });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "24px 30px",
                  borderRadius: 24,
                  backgroundColor: "rgba(30, 41, 59, 0.72)",
                  border: `2px solid ${app.color}66`,
                  transform: `scale(${0.9 + p * 0.1})`,
                  opacity: p,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <div
                    style={{
                      width: 78,
                      height: 78,
                      borderRadius: 20,
                      backgroundColor: app.bg,
                      border: `3px solid ${app.color}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: FONT_HEAD,
                      fontSize: 34,
                      fontWeight: 900,
                      color: app.color,
                    }}
                  >
                    {app.code}
                  </div>
                  <span style={{ fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 800, color: "#FFFFFF" }}>
                    {app.name}
                  </span>
                </div>
                <span style={{ fontFamily: FONT_MONO, fontSize: 22, color: "#FCA5A5", fontWeight: 700 }}>
                  Linuxda muammo!
                </span>
              </div>
            );
          })}
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 9: Windows yoki Mac'da — bitta klik, tayyor — Store Window + Cursor Click Animation */
const Scene9OneClick: React.FC = () => {
  const frame = useCurrentFrame();
  const cursorX = interpolate(frame, [0, 22], [650, 430], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const cursorY = interpolate(frame, [0, 22], [680, 445], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const clicked = frame >= 26;

  return (
    <>
      <GridBackdrop accent="#22C55E" />
      <TopHookHeader
        pill="QULAYLIK"
        pillColor="#22C55E"
        headline="Windows va Mac‘da — bitta klik, tayyor"
        highlightWord="bitta klik"
        highlightColor="#22C55E"
      />
      <CenterStageCard borderColor="rgba(34,197,94,0.4)">
        {/* App Installer Window Mockup */}
        <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 20, borderBottom: "1.5px solid rgba(255,255,255,0.1)" }}>
            <div style={{ display: "flex", gap: 12 }}>
              <span style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#EF4444", display: "inline-block" }} />
              <span style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#FACC15", display: "inline-block" }} />
              <span style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#22C55E", display: "inline-block" }} />
            </div>
            <span style={{ fontFamily: FONT_HEAD, fontSize: 24, fontWeight: 800, color: "#94A3B8" }}>
              Windows / macOS App Installer
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, margin: "40px 0" }}>
            <div style={{ display: "flex", gap: 36 }}>
              <div style={{ padding: "24px 36px", borderRadius: 24, backgroundColor: "#0F172A", border: "2px solid #38BDF8", fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 900, color: "#38BDF8" }}>
                🪟 Windows
              </div>
              <div style={{ padding: "24px 36px", borderRadius: 24, backgroundColor: "#0F172A", border: "2px solid #A78BFA", fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 900, color: "#E9D5FF" }}>
                 macOS
              </div>
            </div>

            {/* Animated 1-Click Button */}
            <div
              style={{
                padding: "36px 86px",
                borderRadius: 28,
                backgroundColor: clicked ? "#16A34A" : "#2563EB",
                border: "3px solid rgba(255,255,255,0.35)",
                boxShadow: clicked ? "0 0 60px rgba(34,197,94,0.55)" : "0 0 40px rgba(37,99,235,0.45)",
                fontFamily: FONT_HEAD,
                fontSize: 44,
                fontWeight: 900,
                color: "#FFFFFF",
                transform: frame >= 24 && frame <= 29 ? "scale(0.94)" : "scale(1)",
              }}
            >
              {clicked ? "✓ O‘RNATILDI (TAYYOR!)" : "⬇ O‘RNATISH (1 KLIK)"}
            </div>
          </div>

          <div
            style={{
              padding: "24px 30px",
              borderRadius: 20,
              backgroundColor: "rgba(34,197,94,0.12)",
              border: "1.5px solid rgba(34,197,94,0.4)",
              fontFamily: FONT_HEAD,
              fontSize: 28,
              fontWeight: 800,
              color: "#86EFAC",
              textAlign: "center",
            }}
          >
            Hech qanday terminal yoki kod kerak emas!
          </div>

          {/* Animated Mouse Cursor SVG */}
          <svg
            viewBox="0 0 60 60"
            style={{
              position: "absolute",
              left: cursorX,
              top: cursorY,
              width: 72,
              height: 72,
              pointerEvents: "none",
              filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.6))",
            }}
          >
            <path d="M10 6 L10 48 L22 36 L34 52 L42 47 L30 31 L46 31 Z" fill="#FFFFFF" stroke="#090B10" strokeWidth="3" />
          </svg>
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 10: Linuxda drayver/dastur uchun terminal ochib yarim soat kod terish — Live Typing Terminal + 30m Clock */
const Scene10TerminalTyping: React.FC = () => {
  const frame = useCurrentFrame();
  const cmd1 = "$ sudo apt update && sudo apt install linux-headers";
  const cmd2 = "$ git clone https://github.com/driver/wifi-fix.git";
  const cmd3 = "$ make && sudo make install  # compiling...";
  const typed1 = cmd1.slice(0, Math.min(cmd1.length, Math.floor(frame * 1.4)));
  const typed2 = frame > 35 ? cmd2.slice(0, Math.min(cmd2.length, Math.floor((frame - 35) * 1.3))) : "";
  const typed3 = frame > 75 ? cmd3.slice(0, Math.min(cmd3.length, Math.floor((frame - 75) * 1.2))) : "";
  const mins = Math.min(30, Math.round(interpolate(frame, [0, 150], [1, 30], { extrapolateRight: "clamp" })));

  return (
    <>
      <GridBackdrop accent="#FACC15" />
      <TopHookHeader
        pill="LINUX REALITI"
        pillColor="#FACC15"
        headline="Terminalda yarim soat kod terish"
        highlightWord="yarim soat"
        highlightColor="#FACC15"
      />
      <CenterStageCard borderColor="rgba(250,204,21,0.38)">
        {/* Top Timer & Driver Chip Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 44 }}>🔌</span>
            <div>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>Wi-Fi / GPU Drayver</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 22, color: "#94A3B8" }}>Qo‘lda kompilatsiya talab qilinmoqda</div>
            </div>
          </div>
          <div
            style={{
              padding: "14px 26px",
              borderRadius: 18,
              backgroundColor: "rgba(250,204,21,0.16)",
              border: "2px solid #FACC15",
              fontFamily: FONT_MONO,
              fontSize: 32,
              fontWeight: 900,
              color: "#FACC15",
            }}
          >
            ⏱ 00:{mins < 10 ? `0${mins}` : mins}:00
          </div>
        </div>

        {/* Realistic Linux Terminal Window */}
        <div
          style={{
            flex: 1,
            margin: "24px 0",
            padding: "30px",
            borderRadius: 24,
            backgroundColor: "#020617",
            border: "2px solid #334155",
            fontFamily: FONT_MONO,
            fontSize: 23,
            lineHeight: 1.75,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
            <span style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#EF4444" }} />
            <span style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#FACC15" }} />
            <span style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#22C55E" }} />
            <span style={{ color: "#64748B", marginLeft: 12 }}>mosh@ubuntu:~/drivers</span>
          </div>

          <div style={{ color: "#38BDF8" }}>{typed1}</div>
          {typed2 && <div style={{ color: "#E2E8F0" }}>{typed2}</div>}
          {typed3 && <div style={{ color: "#FACC15" }}>{typed3}</div>}

          {frame > 110 && (
            <div style={{ marginTop: 12, padding: "16px 20px", borderRadius: 14, backgroundColor: "rgba(239,68,68,0.15)", border: "1.5px solid #EF4444", color: "#FCA5A5" }}>
              [ERROR] Module build failed for kernel 6.12!
            </div>
          )}
          {frame > 140 && (
            <div style={{ color: "#94A3B8" }}># Forumdan yechim qidirilmoqda...</div>
          )}
        </div>

        <div style={{ fontFamily: FONT_HEAD, fontSize: 26, fontWeight: 800, color: "#FDE047", textAlign: "center" }}>
          Oddiy foydalanuvchi uchun 30 daqiqa vaqt ketadi!
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 11: Qoida oddiy: Linux server/texnik, Windows & Mac qulaylik — 2 Device Cards Comparison */
const Scene11RuleComparison: React.FC = () => {
  const frame = useCurrentFrame();
  const focusRight = frame >= 135;

  return (
    <>
      <GridBackdrop accent="#38BDF8" />
      <TopHookHeader
        pill="OLTIN QOIDA"
        pillColor="#38BDF8"
        headline="Qaysi birini qachon tanlash kerak?"
        highlightWord="qachon"
        highlightColor="#38BDF8"
      />
      <CenterStageCard borderColor="rgba(56,189,248,0.35)">
        <div style={{ display: "flex", flexDirection: "column", gap: 30, height: "100%", justifyContent: "space-between" }}>
          {/* Card 1: Linux -> Servers & Deep Tech */}
          <div
            style={{
              flex: 1,
              padding: "32px",
              borderRadius: 28,
              backgroundColor: !focusRight ? "rgba(56,189,248,0.14)" : "rgba(30,41,59,0.5)",
              border: !focusRight ? "3px solid #38BDF8" : "2px solid rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
              <span style={{ fontFamily: FONT_HEAD, fontSize: 22, fontWeight: 900, color: "#38BDF8", letterSpacing: "1px" }}>
                1-QISM · TEXNIK KUCH
              </span>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 42, fontWeight: 900, color: "#FFFFFF" }}>LINUX 🐧</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 26, color: "#CBD5E1", lineHeight: 1.4 }}>
                Serverlar, DevOps, backend va chuqur texnik ishlar uchun
              </div>
            </div>
            <svg viewBox="0 0 180 180" style={{ width: 170, height: 170, flexShrink: 0 }}>
              <rect x="20" y="15" width="140" height="150" rx="16" fill="#0B1120" stroke="#38BDF8" strokeWidth="4" />
              <rect x="36" y="36" width="108" height="28" rx="6" fill="#1E293B" />
              <circle cx="52" cy="50" r="5" fill="#22C55E" />
              <rect x="36" y="76" width="108" height="28" rx="6" fill="#1E293B" />
              <circle cx="52" cy="90" r="5" fill="#38BDF8" />
              <rect x="36" y="116" width="108" height="28" rx="6" fill="#1E293B" />
              <circle cx="52" cy="130" r="5" fill="#FACC15" />
            </svg>
          </div>

          {/* Card 2: Windows & Mac -> Speed & Daily Comfort */}
          <div
            style={{
              flex: 1,
              padding: "32px",
              borderRadius: 28,
              backgroundColor: focusRight ? "rgba(34,197,94,0.14)" : "rgba(30,41,59,0.5)",
              border: focusRight ? "3px solid #22C55E" : "2px solid rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
              <span style={{ fontFamily: FONT_HEAD, fontSize: 22, fontWeight: 900, color: "#22C55E", letterSpacing: "1px" }}>
                2-QISM · QULAYLIK
              </span>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 40, fontWeight: 900, color: "#FFFFFF" }}>WINDOWS & MAC</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 26, color: "#CBD5E1", lineHeight: 1.4 }}>
                Vaqtingizni tejaydigan kundalik ish, dizayn va ofis uchun
              </div>
            </div>
            <svg viewBox="0 0 180 180" style={{ width: 170, height: 170, flexShrink: 0 }}>
              <rect x="18" y="30" width="144" height="96" rx="12" fill="#0B1120" stroke="#22C55E" strokeWidth="4" />
              <path d="M 6 128 L 174 128 L 180 144 L 0 144 Z" fill="#475569" />
              <text x="90" y="90" fill="#22C55E" fontSize="42" textAnchor="middle">⚡</text>
            </svg>
          </div>
        </div>
      </CenterStageCard>
    </>
  );
};

/** Scene 12: Obuna bo'ling, qaysi birini qachon ishlatishni aytaman — Social Follow Card (like yangisi.mp4) */
const Scene12SubscribeCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const clicked = frame >= 34;
  const cursorX = interpolate(frame, [0, 28], [680, 440], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const cursorY = interpolate(frame, [0, 28], [840, 565], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <>
      <GridBackdrop accent="#38BDF8" />
      <TopHookHeader
        pill="KEYINGI QADAM"
        pillColor="#22C55E"
        headline="Obuna bo‘ling — batafsil o‘rgataman!"
        highlightWord="Obuna bo‘ling"
        highlightColor="#22C55E"
      />
      <CenterStageCard borderColor="rgba(56,189,248,0.35)" padding="48px">
        <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {/* Profile Header */}
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <div
              style={{
                width: 136,
                height: 136,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #38BDF8, #22C55E)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 68,
              }}
            >
              👨‍💻
            </div>
            <div>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 40, fontWeight: 900, color: "#FFFFFF" }}>
                Mosh Amaki
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 25, color: "#94A3B8", marginTop: 6 }}>
                IT · Linux · Windows · Mac maslahatlari
              </div>
            </div>
          </div>

          {/* Interactive Follow Button */}
          <div
            style={{
              padding: "32px",
              borderRadius: 24,
              backgroundColor: clicked ? "#1E293B" : "#2563EB",
              border: clicked ? "2.5px solid #22C55E" : "2.5px solid #60A5FA",
              textAlign: "center",
              fontFamily: FONT_HEAD,
              fontSize: 38,
              fontWeight: 900,
              color: clicked ? "#4ADE80" : "#FFFFFF",
              boxShadow: clicked ? "0 0 40px rgba(34,197,94,0.25)" : "0 18px 45px rgba(37,99,235,0.45)",
            }}
          >
            {clicked ? "✓ OBUNA BO‘LINDI" : "+ OBUNA BO‘LING"}
          </div>

          {/* Next Topics Preview */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 24, fontWeight: 800, color: "#94A3B8" }}>
              KEYINGI VIDEOLARDA:
            </div>
            <div style={{ display: "flex", gap: 16 }}>
              {["🐧 Qaysi Linux?", "🪟 Windows tezlashtirish", " Mac kimlar uchun?"].map((t, idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    padding: "20px 14px",
                    borderRadius: 18,
                    backgroundColor: "rgba(30,41,59,0.8)",
                    border: "1.5px solid rgba(255,255,255,0.12)",
                    fontFamily: FONT_HEAD,
                    fontSize: 21,
                    fontWeight: 800,
                    color: "#F8FAFC",
                    textAlign: "center",
                  }}
                >
                  {t}
                </div>
              ))}
            </div>
          </div>

          <svg
            viewBox="0 0 60 60"
            style={{
              position: "absolute",
              left: cursorX,
              top: cursorY,
              width: 72,
              height: 72,
              pointerEvents: "none",
            }}
          >
            <path d="M10 6 L10 48 L22 36 L34 52 L42 47 L30 31 L46 31 Z" fill="#FFFFFF" stroke="#090B10" strokeWidth="3" />
          </svg>
        </div>
      </CenterStageCard>
    </>
  );
};

export const CustomSceneRenderer: React.FC<CustomSceneProps> = ({ sceneId }) => {
  switch (sceneId) {
    case 1:
      return <Scene1LinuxPraise />;
    case 2:
      return <Scene2MarketDevices />;
    case 3:
      return <Scene3MoshQuote />;
    case 4:
      return <Scene4Server90 />;
    case 5:
      return <Scene5LinuxPillars />;
    case 6:
      return <Scene6DailyProblem />;
    case 7:
      return <Scene7OfficeTerminal />;
    case 8:
      return <Scene8AppsGaming />;
    case 9:
      return <Scene9OneClick />;
    case 10:
      return <Scene10TerminalTyping />;
    case 11:
      return <Scene11RuleComparison />;
    case 12:
    default:
      return <Scene12SubscribeCTA />;
  }
};
