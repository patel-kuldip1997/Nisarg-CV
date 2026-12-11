"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Cloud,
  Code2,
  Download,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Menu,
  Quote,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  User,
  X,
} from "lucide-react";
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_SERVICES,
  DEFAULT_TESTIMONIALS,
  DesignThemeSpec,
} from "@/lib/designThemes";
import { parseProfileMeta } from "@/lib/profileMeta";

export type ViewportMode = "desktop" | "tablet" | "mobile";

interface ThemeRendererProps {
  theme: DesignThemeSpec;
  viewport: ViewportMode;
  profile: any;
  skills: any[];
  experience: any[];
  education: any[];
  projects: any[];
}

export default function ThemeRenderer({
  theme,
  viewport,
  profile,
  skills,
  experience,
  education,
  projects,
}: ThemeRendererProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const isMobile = viewport === "mobile";
  const isTablet = viewport === "tablet";
  const isCompact = isMobile || isTablet;

  // Dynamically load theme's Google Fonts so every template renders authentically
  useEffect(() => {
    const fonts = Array.from(
      new Set([theme.headingFont, theme.bodyFont, theme.monoFont].filter(Boolean))
    );
    const id = "theme-studio-google-fonts";
    let link = document.getElementById(id) as HTMLLinkElement | null;
    const families = fonts
      .map((f) => `family=${f.replace(/ /g, "+")}:wght@400;500;600;700;800`)
      .join("&");
    const href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if (link.href !== href) link.href = href;
  }, [theme.headingFont, theme.bodyFont, theme.monoFont]);

  const { stats, photoConfig } = parseProfileMeta(profile);
  const visibleStats = stats.filter((s) => s.visible);

  const displayName = profile?.name || "Nisarg Patel";
  const displayRole = profile?.primaryTitle || "Senior Technical Support Engineer";
  const displayIntro =
    profile?.introduction ||
    "Specializing in enterprise application support, cloud reliability, API troubleshooting, and high-performance full-stack engineering.";
  const displayAbout =
    profile?.aboutSummary ||
    "Focused on resolving mission-critical infrastructure incidents, automating cloud workflows, and crafting reliable full-stack applications with zero-downtime discipline.";

  const parsedSecondaryRoles: string[] = (() => {
    try {
      if (profile?.secondaryTitle) {
        const parsed = JSON.parse(profile.secondaryTitle);
        if (Array.isArray(parsed?.roles)) return parsed.roles;
      }
    } catch {}
    return profile?.secondaryTitle
      ? String(profile.secondaryTitle).split("•").map((s) => s.trim())
      : ["Application Support", "Cloud & DevOps", "Full-Stack Web"];
  })();

  const groupedSkills = skills.reduce((acc: Record<string, any[]>, skill: any) => {
    const cat = skill.category?.name || "Core Technologies";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const fallbackSkills =
    Object.keys(groupedSkills).length > 0
      ? groupedSkills
      : {
          "Cloud & DevOps": [
            { id: 1, name: "Linux / Ubuntu VPS", level: 92 },
            { id: 2, name: "Nginx & SSL Security", level: 90 },
            { id: 3, name: "Docker & CI/CD", level: 84 },
          ],
          "Full-Stack Engineering": [
            { id: 4, name: "Next.js & React", level: 88 },
            { id: 5, name: "Node.js & REST APIs", level: 86 },
            { id: 6, name: "MySQL & Prisma", level: 85 },
          ],
        };

  const c = theme.colors;
  const headingStyle: React.CSSProperties = {
    fontFamily: `"${theme.headingFont}", sans-serif`,
  };
  const bodyStyle: React.CSSProperties = {
    fontFamily: `"${theme.bodyFont}", sans-serif`,
    backgroundColor: c.background,
    color: c.text,
  };
  const monoStyle: React.CSSProperties = {
    fontFamily: `"${theme.monoFont}", monospace`,
  };

  // Archetype-aware card styling
  const getCardStyle = (extra?: React.CSSProperties): React.CSSProperties => {
    const base: React.CSSProperties = {
      background: c.surface,
      borderColor: c.border,
      borderRadius: theme.cardRadius,
      boxShadow: c.shadow,
      borderWidth: theme.archetype === "swiss-poster" || theme.archetype === "bold-brutalist" ? "2px" : "1px",
      borderStyle: "solid",
    };
    if (theme.archetype === "glass-aurora") {
      base.backdropFilter = "blur(18px)";
      base.WebkitBackdropFilter = "blur(18px)";
    }
    if (theme.archetype === "neumorphic-soft") {
      base.borderWidth = "1px";
      base.borderColor = "rgba(255,255,255,0.6)";
    }
    if (theme.archetype === "interactive-3d") {
      base.transform = "perspective(900px) translateZ(0)";
    }
    return { ...base, ...extra };
  };

  const getPrimaryBtnStyle = (): React.CSSProperties => {
    const usesGradient =
      theme.archetype === "glass-aurora" ||
      theme.archetype === "modern-gradient" ||
      theme.archetype === "interactive-3d" ||
      theme.archetype === "kinetic-animated";
    return {
      background: usesGradient ? c.gradient : c.primary,
      color: c.onPrimary,
      borderRadius: theme.buttonRadius,
      boxShadow:
        theme.archetype === "neumorphic-soft"
          ? "5px 5px 12px #c3cad6, -5px -5px 12px #ffffff"
          : theme.archetype === "swiss-poster" || theme.archetype === "bold-brutalist"
            ? `4px 4px 0px ${theme.archetype === "swiss-poster" ? c.secondary : c.accent}`
            : undefined,
    };
  };

  const getOutlineBtnStyle = (): React.CSSProperties => ({
    background: theme.archetype === "neumorphic-soft" ? c.surface : "transparent",
    color: c.text,
    borderColor: c.border,
    borderWidth: "1px",
    borderStyle: "solid",
    borderRadius: theme.buttonRadius,
    boxShadow:
      theme.archetype === "neumorphic-soft"
        ? "inset 3px 3px 6px #c3cad6, inset -3px -3px 6px #ffffff"
        : undefined,
  });

  const renderIcon = (name: string, size = 20) => {
    switch (name) {
      case "ShieldCheck":
        return <ShieldCheck size={size} />;
      case "Cloud":
        return <Cloud size={size} />;
      default:
        return <Code2 size={size} />;
    }
  };

  const navItems = ["About", "Skills", "Experience", "Projects", "Services", "Contact"];

  const sectionTitle = (eyebrow: string, title: string) => (
    <div className={theme.archetype === "luxury-serif" || theme.archetype === "white-gallery" || theme.archetype === "monochrome-studio" ? "text-center mb-10" : "mb-8"}>
      <div
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-2"
        style={{ ...monoStyle, color: c.primary }}
      >
        {theme.archetype === "swiss-poster" && <span className="inline-block w-3 h-3" style={{ background: c.primary }} />}
        {eyebrow}
      </div>
      <h2
        className={`${isMobile ? "text-2xl" : "text-3xl"} font-extrabold tracking-tight`}
        style={{
          ...headingStyle,
          color: c.text,
          textTransform:
            theme.archetype === "bold-brutalist" || theme.archetype === "swiss-poster"
              ? "uppercase"
              : "none",
          letterSpacing: theme.archetype === "luxury-serif" ? "0.02em" : undefined,
        }}
      >
        {title}
      </h2>
    </div>
  );

  // Portrait block reused cleanly with theme-specific framing
  const PortraitFrame = ({ compact = false }: { compact?: boolean }) => {
    const baseLarge =
      photoConfig.size === "small"
        ? 170
        : photoConfig.size === "medium"
          ? 215
          : photoConfig.size === "xlarge"
            ? 300
            : 260;
    const dim = compact ? (isMobile ? 120 : 150) : isMobile ? Math.min(baseLarge, 210) : baseLarge;
    const isCircle =
      theme.archetype === "glass-aurora" ||
      theme.archetype === "neumorphic-soft" ||
      theme.archetype === "kinetic-animated" ||
      theme.archetype === "modern-gradient";
    return (
      <div
        className="relative flex items-center justify-center shrink-0 overflow-hidden"
        style={{
          width: dim,
          height: dim,
          borderRadius:
            theme.archetype === "creative-editorial"
              ? "9999px 9999px 24px 24px"
              : isCircle
                ? "9999px"
                : theme.cardRadius,
          border: `2px solid ${c.border}`,
          background: c.surfaceAlt,
          boxShadow: c.shadow,
        }}
      >
        {profile?.profileImage ? (
          <img
            src={profile.profileImage}
            alt={displayName}
            className={`w-full h-full object-cover ${
              photoConfig.position === "center" ? "object-center" : "object-top"
            } ${theme.archetype === "monochrome-studio" || theme.archetype === "swiss-poster" ? "grayscale contrast-125" : ""}`}
          />
        ) : (
          <span className="text-5xl font-black opacity-30" style={headingStyle}>
            {displayName.charAt(0)}
          </span>
        )}
      </div>
    );
  };

  // Wrapper for Dashboard sidebar mode
  const isDashboard = theme.archetype === "dashboard-telemetry" && !isMobile;

  return (
    <div
      className="relative w-full overflow-x-hidden transition-colors duration-300"
      style={bodyStyle}
    >
      {/* Background atmospheric decoration per archetype */}
      {(theme.archetype === "glass-aurora" ||
        theme.archetype === "modern-gradient" ||
        theme.archetype === "kinetic-animated") && (
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage: `radial-gradient(circle at 15% 15%, ${c.primary}44, transparent 40%), radial-gradient(circle at 85% 25%, ${c.secondary}44, transparent 38%), radial-gradient(circle at 50% 80%, ${c.accent}28, transparent 45%)`,
          }}
        />
      )}
      {(theme.archetype === "futuristic-hud" || theme.archetype === "developer-terminal") && (
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(${c.border} 1px, transparent 1px), linear-gradient(90deg, ${c.border} 1px, transparent 1px)`,
            backgroundSize: "36px 36px",
          }}
        />
      )}

      <div className={isDashboard ? "flex min-h-full" : ""}>
        {/* Dashboard Left Rail Navigation */}
        {isDashboard && (
          <aside
            className="w-56 shrink-0 border-r p-5 flex flex-col justify-between"
            style={{ background: c.surface, borderColor: c.border }}
          >
            <div>
              <div className="flex items-center gap-2.5 mb-8">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm"
                  style={{ background: c.primary, color: c.onPrimary }}
                >
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">{displayName}</p>
                  <p className="text-[11px]" style={{ color: c.textMuted }}>
                    OS v2.6 Online
                  </p>
                </div>
              </div>
              <div className="space-y-1">
                {navItems.map((item, idx) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setActiveTab(item.toLowerCase())}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors"
                    style={{
                      background:
                        (idx === 0 && activeTab === "overview") ||
                        activeTab === item.toLowerCase()
                          ? `${c.primary}20`
                          : "transparent",
                      color:
                        (idx === 0 && activeTab === "overview") ||
                        activeTab === item.toLowerCase()
                          ? c.primary
                          : c.textMuted,
                    }}
                  >
                    <Layers size={14} /> {item}
                  </button>
                ))}
              </div>
            </div>
            <div
              className="p-3 rounded-lg border text-xs"
              style={{ borderColor: c.border, background: c.surfaceAlt }}
            >
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 mr-1.5" />
              Available for work
            </div>
          </aside>
        )}

        <div className="flex-1 relative z-10">
          {/* 1. NAVBAR */}
          {!isDashboard && (
            <header
              className={`sticky top-0 z-30 border-b backdrop-blur-md ${isMobile ? "px-4 py-3" : "px-8 py-4"}`}
              style={{
                background:
                  theme.mode === "dark" ? "rgba(8, 10, 18, 0.78)" : "rgba(255, 255, 255, 0.85)",
                borderColor: c.border,
              }}
            >
              <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 flex items-center justify-center font-extrabold text-sm"
                    style={{
                      background: c.primary,
                      color: c.onPrimary,
                      borderRadius: theme.radius,
                    }}
                  >
                    {displayName
                      .split(" ")
                      .map((w: string) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <span className="font-bold text-sm tracking-tight" style={headingStyle}>
                    {theme.archetype === "developer-terminal"
                      ? `~/dev/${displayName.toLowerCase().replace(/\s+/g, "-")}`
                      : displayName}
                  </span>
                </div>

                {!isMobile ? (
                  <nav className="flex items-center gap-5">
                    {navItems.slice(0, isTablet ? 4 : 6).map((item) => (
                      <span
                        key={item}
                        className="text-xs font-semibold cursor-pointer hover:opacity-80"
                        style={{ color: c.textMuted }}
                      >
                        {item}
                      </span>
                    ))}
                    <span
                      className="px-4 py-1.5 text-xs font-bold cursor-pointer"
                      style={getPrimaryBtnStyle()}
                    >
                      Hire Me
                    </span>
                  </nav>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="p-1.5 rounded border"
                    style={{ borderColor: c.border, color: c.text }}
                  >
                    {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                  </button>
                )}
              </div>

              {isMobile && mobileMenuOpen && (
                <div
                  className="mt-3 pt-3 border-t flex flex-col gap-2"
                  style={{ borderColor: c.border }}
                >
                  {navItems.map((item) => (
                    <span key={item} className="text-xs font-semibold py-1" style={{ color: c.textMuted }}>
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </header>
          )}

          {/* MAIN CONTENT CONTAINER */}
          <div className={`max-w-6xl mx-auto ${isMobile ? "px-4 py-8 space-y-12" : "px-8 py-12 space-y-16"}`}>
            {/* 2. HERO SECTION (Distinct Structural Archetypes) */}
            {theme.archetype === "bento-grid" ? (
              <section className={`grid gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                <div
                  className={`${isMobile ? "" : "col-span-8"} p-7 flex flex-col justify-between`}
                  style={getCardStyle()}
                >
                  <div>
                    <span
                      className="inline-flex items-center gap-2 px-3 py-1 text-xs font-bold mb-4"
                      style={{
                        background: `${c.secondary}22`,
                        color: c.secondary,
                        borderRadius: "9999px",
                      }}
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> Open for Engineering & Support Roles
                    </span>
                    <h1
                      className={`${isMobile ? "text-3xl" : "text-5xl"} font-black tracking-tight mb-3`}
                      style={headingStyle}
                    >
                      {displayName}
                    </h1>
                    <p className="text-lg font-semibold mb-3" style={{ color: c.primary }}>
                      {displayRole}
                    </p>
                    <p className="text-sm leading-relaxed max-w-xl" style={{ color: c.textMuted }}>
                      {displayIntro}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-6">
                    <span className="px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2" style={getPrimaryBtnStyle()}>
                      Explore Work <ArrowRight size={14} />
                    </span>
                    <span className="px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2" style={getOutlineBtnStyle()}>
                      <Download size={14} /> Resume
                    </span>
                  </div>
                </div>

                <div
                  className={`${isMobile ? "" : "col-span-4"} p-6 flex flex-col items-center justify-center text-center`}
                  style={getCardStyle({ background: c.surfaceAlt })}
                >
                  <PortraitFrame compact />
                  <p className="text-xs font-semibold mt-4" style={monoStyle}>
                    {parsedSecondaryRoles[0]}
                  </p>
                </div>

                {visibleStats.slice(0, 4).map((st) => (
                  <div
                    key={st.id}
                    className={`${isMobile ? "" : "col-span-3"} p-5`}
                    style={getCardStyle()}
                  >
                    <p className="text-2xl font-black" style={{ ...headingStyle, color: c.primary }}>
                      {st.value}
                    </p>
                    <p className="text-xs font-semibold uppercase tracking-wider mt-1" style={{ color: c.textMuted }}>
                      {st.label}
                    </p>
                  </div>
                ))}
              </section>
            ) : theme.archetype === "developer-terminal" ? (
              <section className={`grid gap-6 items-center ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                <div className={`${isMobile ? "" : "col-span-7"} space-y-5`}>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-bold border" style={{ ...monoStyle, borderColor: c.border, color: c.primary, background: c.surface }}>
                    <Terminal size={14} /> $ whoami --role=senior
                  </div>
                  <h1 className={`${isMobile ? "text-3xl" : "text-5xl"} font-extrabold tracking-tight`} style={headingStyle}>
                    {displayName}
                  </h1>
                  <p className="text-base font-semibold" style={{ ...monoStyle, color: c.secondary }}>
                    &gt; {displayRole}
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: c.textMuted }}>
                    {displayIntro}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <span className="px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2" style={getPrimaryBtnStyle()}>
                      view_projects() <ArrowRight size={14} />
                    </span>
                    <span className="px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2" style={getOutlineBtnStyle()}>
                      download_cv.pdf
                    </span>
                  </div>
                </div>
                <div className={`${isMobile ? "" : "col-span-5"} overflow-hidden`} style={getCardStyle()}>
                  <div className="flex items-center gap-2 px-4 py-2.5 border-b text-xs" style={{ borderColor: c.border, background: c.surfaceAlt, ...monoStyle }}>
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 opacity-70">profile.config.ts</span>
                  </div>
                  <div className="p-5 flex items-center gap-4 border-b" style={{ borderColor: c.border }}>
                    <PortraitFrame compact />
                    <pre className="text-xs leading-relaxed overflow-x-auto" style={monoStyle}>
{`const engineer = {
  name: "${displayName}",
  focus: "${parsedSecondaryRoles[0] || "Cloud"}",
  uptime: "99.9%",
};`}
                    </pre>
                  </div>
                  <div className="grid grid-cols-2 divide-x" style={{ borderColor: c.border }}>
                    {visibleStats.slice(0, 2).map((st) => (
                      <div key={st.id} className="p-4">
                        <p className="text-lg font-bold" style={{ ...monoStyle, color: c.primary }}>
                          {st.value}
                        </p>
                        <p className="text-[11px]" style={{ color: c.textMuted }}>
                          {st.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ) : theme.archetype === "swiss-poster" ? (
              <section className="border-2 p-6 sm:p-10" style={{ borderColor: c.border, background: c.surface }}>
                <div className="flex justify-between items-center border-b-2 pb-4 mb-6 text-xs font-bold uppercase tracking-widest" style={{ borderColor: c.border, ...monoStyle }}>
                  <span>EDITION 07 · SWISS GRID</span>
                  <span style={{ color: c.primary }}>INDEX / PORTFOLIO</span>
                </div>
                <div className={`grid gap-8 items-end ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                  <div className={isMobile ? "" : "col-span-8"}>
                    <h1 className={`${isMobile ? "text-4xl" : "text-6xl"} font-black uppercase leading-none tracking-tight mb-4`} style={headingStyle}>
                      {displayName}
                    </h1>
                    <p className="text-lg font-bold uppercase tracking-wide mb-4" style={{ color: c.primary }}>
                      {displayRole}
                    </p>
                    <p className="text-sm leading-relaxed max-w-xl mb-6" style={{ color: c.textMuted }}>
                      {displayIntro}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <span className="px-6 py-3 text-xs font-bold uppercase tracking-wider" style={getPrimaryBtnStyle()}>
                        View Projects
                      </span>
                      <span className="px-6 py-3 text-xs font-bold uppercase tracking-wider" style={getOutlineBtnStyle()}>
                        Download CV
                      </span>
                    </div>
                  </div>
                  <div className={`${isMobile ? "" : "col-span-4"} flex flex-col items-end gap-4`}>
                    <PortraitFrame compact />
                  </div>
                </div>
              </section>
            ) : (
              /* Editorial / Centered / Split / HUD / Luxury / Classic Balanced Hero */
              <section
                className={`grid gap-8 items-center ${
                  isMobile ||
                  theme.archetype === "dark-obsidian" ||
                  theme.archetype === "luxury-serif" ||
                  theme.archetype === "white-gallery" ||
                  theme.archetype === "modern-gradient"
                    ? "grid-cols-1 text-center"
                    : "grid-cols-12"
                }`}
              >
                <div
                  className={
                    isMobile ||
                    theme.archetype === "dark-obsidian" ||
                    theme.archetype === "luxury-serif" ||
                    theme.archetype === "white-gallery" ||
                    theme.archetype === "modern-gradient"
                      ? "flex flex-col items-center max-w-3xl mx-auto"
                      : "col-span-7 flex flex-col items-start"
                  }
                >
                  <span
                    className="inline-flex items-center gap-2 px-3.5 py-1 text-xs font-bold mb-5 border"
                    style={{
                      borderColor: c.border,
                      background: c.surfaceAlt,
                      color: c.primary,
                      borderRadius: theme.buttonRadius,
                      ...monoStyle,
                    }}
                  >
                    <Sparkles size={13} /> {parsedSecondaryRoles.slice(0, 2).join(" • ")}
                  </span>
                  <h1
                    className={`${isMobile ? "text-3xl" : theme.archetype === "bold-brutalist" ? "text-6xl" : "text-5xl"} font-black tracking-tight leading-[1.08] mb-3`}
                    style={{
                      ...headingStyle,
                      textTransform: theme.archetype === "bold-brutalist" ? "uppercase" : undefined,
                    }}
                  >
                    {displayName}
                  </h1>
                  <p className="text-lg sm:text-xl font-bold mb-4" style={{ color: c.primary }}>
                    {displayRole}
                  </p>
                  <p className="text-sm sm:text-base leading-relaxed max-w-xl mb-6" style={{ color: c.textMuted }}>
                    {displayIntro}
                  </p>
                  <div className="flex flex-wrap gap-3 justify-center">
                    <span className="px-6 py-3 text-xs font-bold inline-flex items-center gap-2" style={getPrimaryBtnStyle()}>
                      View Portfolio <ArrowRight size={14} />
                    </span>
                    <span className="px-6 py-3 text-xs font-bold inline-flex items-center gap-2" style={getOutlineBtnStyle()}>
                      <Download size={14} /> Download CV
                    </span>
                  </div>
                </div>

                <div
                  className={
                    isMobile ||
                    theme.archetype === "dark-obsidian" ||
                    theme.archetype === "luxury-serif" ||
                    theme.archetype === "white-gallery" ||
                    theme.archetype === "modern-gradient"
                      ? "flex justify-center mt-4"
                      : "col-span-5 flex justify-center"
                  }
                >
                  <PortraitFrame />
                </div>
              </section>
            )}

            {/* 3. ABOUT ME & STATISTICS */}
            <section className={`grid gap-6 ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
              <div className={`${isMobile ? "" : "col-span-7"} p-6 sm:p-8`} style={getCardStyle()}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-2" style={{ ...monoStyle, color: c.primary }}>
                  <User size={14} /> About Me
                </div>
                <h2 className="text-2xl font-bold mb-3" style={headingStyle}>
                  Engineering stability & refined product experiences.
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: c.textMuted }}>
                  {displayAbout}
                </p>
              </div>
              <div className={`${isMobile ? "grid-cols-2" : "col-span-5 grid-cols-2"} grid gap-4`}>
                {visibleStats.slice(0, 4).map((st) => (
                  <div key={st.id} className="p-5 flex flex-col justify-center" style={getCardStyle({ background: c.surfaceAlt })}>
                    <p className="text-2xl font-black" style={{ ...headingStyle, color: c.primary }}>
                      {st.value}
                    </p>
                    <p className="text-[11px] font-bold uppercase tracking-wider mt-1" style={{ color: c.textMuted }}>
                      {st.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. SKILLS & EXPERTISE */}
            <section>
              {sectionTitle("02 · Capabilities", "Skills & Technical Expertise")}
              <div className={`grid gap-5 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
                {Object.entries(fallbackSkills)
                  .slice(0, 4)
                  .map(([cat, list]) => (
                    <div key={cat} className="p-6" style={getCardStyle()}>
                      <h3 className="text-lg font-bold mb-5 flex items-center justify-between" style={headingStyle}>
                        <span>{cat}</span>
                        <span className="text-xs px-2.5 py-0.5 font-semibold" style={{ background: c.surfaceAlt, color: c.primary, borderRadius: theme.radius }}>
                          {list.length} Skills
                        </span>
                      </h3>
                      <div className="space-y-4">
                        {list.slice(0, 5).map((sk: any) => (
                          <div key={sk.id}>
                            <div className="flex justify-between text-xs font-semibold mb-1.5">
                              <span>{sk.name}</span>
                              <span style={{ ...monoStyle, color: c.primary }}>{sk.level}%</span>
                            </div>
                            <div className="w-full h-2 overflow-hidden" style={{ background: c.surfaceAlt, borderRadius: theme.buttonRadius }}>
                              <div
                                className="h-full"
                                style={{
                                  width: `${sk.level}%`,
                                  background: c.gradient,
                                  borderRadius: theme.buttonRadius,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </section>

            {/* 5. EXPERIENCE & EDUCATION TIMELINE */}
            <section className={`grid gap-8 ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
              <div className={isMobile ? "" : "col-span-7"}>
                {sectionTitle("03 · Career Timeline", "Work Experience")}
                <div className="space-y-4">
                  {(experience.length > 0
                    ? experience
                    : [
                        {
                          id: 1,
                          position: "Senior Technical Support Engineer",
                          company: "Enterprise Cloud Systems",
                          startDate: "2022",
                          endDate: "Present",
                          description: "Leading production triage, API debugging, and Linux VPS infrastructure deployments.",
                          technologies: "Linux, MySQL, Next.js, Nginx",
                        },
                      ]
                  )
                    .slice(0, 3)
                    .map((exp: any) => (
                      <div key={exp.id} className="p-6" style={getCardStyle()}>
                        <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                          <div>
                            <h3 className="text-lg font-bold" style={headingStyle}>
                              {exp.position}
                            </h3>
                            <p className="text-xs font-semibold" style={{ color: c.primary }}>
                              {exp.company}
                            </p>
                          </div>
                          <span
                            className="text-xs font-bold px-3 py-1 whitespace-nowrap"
                            style={{ background: c.surfaceAlt, color: c.primary, borderRadius: theme.buttonRadius }}
                          >
                            {exp.startDate} - {exp.endDate}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed mb-3" style={{ color: c.textMuted }}>
                          {exp.description}
                        </p>
                        {exp.technologies && (
                          <div className="flex flex-wrap gap-1.5">
                            {String(exp.technologies)
                              .split(",")
                              .slice(0, 4)
                              .map((t: string, i: number) => (
                                <span
                                  key={i}
                                  className="text-[11px] px-2 py-0.5 border"
                                  style={{ borderColor: c.border, color: c.textMuted, borderRadius: theme.radius }}
                                >
                                  {t.trim()}
                                </span>
                              ))}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              <div className={isMobile ? "" : "col-span-5"}>
                {sectionTitle("04 · Credentials", "Education")}
                <div className="space-y-4">
                  {(education.length > 0
                    ? education
                    : [
                        {
                          id: 1,
                          degree: "Bachelor of Computer Engineering",
                          institution: "Gujarat Technological University",
                          startDate: "2017",
                          endDate: "2021",
                        },
                      ]
                  )
                    .slice(0, 3)
                    .map((edu: any) => (
                      <div key={edu.id} className="p-6 flex gap-4 items-start" style={getCardStyle()}>
                        <div
                          className="w-10 h-10 shrink-0 flex items-center justify-center"
                          style={{ background: c.surfaceAlt, color: c.primary, borderRadius: theme.radius }}
                        >
                          <GraduationCap size={20} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold" style={headingStyle}>
                            {edu.degree}
                          </h3>
                          <p className="text-xs font-medium mt-0.5" style={{ color: c.primary }}>
                            {edu.institution}
                          </p>
                          <p className="text-[11px] mt-1 whitespace-nowrap" style={{ color: c.textMuted }}>
                            {edu.startDate} - {edu.endDate}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </section>

            {/* 6. PROJECTS / PORTFOLIO */}
            <section>
              {sectionTitle("05 · Selected Work", "Featured Projects")}
              <div className={`grid gap-6 ${isMobile ? "grid-cols-1" : isTablet ? "grid-cols-2" : "grid-cols-3"}`}>
                {(projects.length > 0
                  ? projects
                  : [
                      {
                        id: 1,
                        title: "Cloud Ops Telemetry Hub",
                        category: "DevOps",
                        shortDesc: "Real-time API health monitoring, SSL expiry alerts, and Nginx traffic dashboards.",
                        technologies: "Next.js, Prisma, MySQL",
                      },
                      {
                        id: 2,
                        title: "Automated Support Desk",
                        category: "Full Stack",
                        shortDesc: "SLA triage portal reducing L2 ticket resolution cycles by 42%.",
                        technologies: "React, Node.js, REST",
                      },
                      {
                        id: 3,
                        title: "Portfolio CMS & Studio",
                        category: "Design System",
                        shortDesc: "Dynamic multi-theme engine with live preview and asset optimization.",
                        technologies: "Tailwind, TypeScript, Framer",
                      },
                    ]
                )
                  .slice(0, 3)
                  .map((proj: any, idx: number) => (
                    <div key={proj.id} className="overflow-hidden flex flex-col" style={getCardStyle()}>
                      <div
                        className="h-36 relative flex items-center justify-center overflow-hidden"
                        style={{ background: c.surfaceAlt }}
                      >
                        {proj.imageUrl ? (
                          <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                        ) : (
                          <FolderKanban size={36} style={{ color: c.primary, opacity: 0.4 }} />
                        )}
                        <span
                          className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-0.5"
                          style={{ background: c.primary, color: c.onPrimary, borderRadius: theme.buttonRadius }}
                        >
                          {proj.category || `0${idx + 1}`}
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-base font-bold mb-2" style={headingStyle}>
                            {proj.title}
                          </h3>
                          <p className="text-xs leading-relaxed mb-4" style={{ color: c.textMuted }}>
                            {proj.shortDesc}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t text-xs font-semibold" style={{ borderColor: c.border }}>
                          <span style={{ color: c.primary }}>View Case Study</span>
                          <ExternalLink size={14} style={{ color: c.primary }} />
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </section>

            {/* 7. SERVICES */}
            <section>
              {sectionTitle("06 · Offerings", "Services")}
              <div className={`grid gap-5 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>
                {DEFAULT_SERVICES.map((srv, idx) => (
                  <div key={idx} className="p-6" style={getCardStyle()}>
                    <div
                      className="w-11 h-11 flex items-center justify-center mb-4"
                      style={{ background: c.surfaceAlt, color: c.primary, borderRadius: theme.radius }}
                    >
                      {renderIcon(srv.icon, 22)}
                    </div>
                    <h3 className="text-base font-bold mb-2" style={headingStyle}>
                      {srv.title}
                    </h3>
                    <p className="text-xs leading-relaxed" style={{ color: c.textMuted }}>
                      {srv.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 8. ACHIEVEMENTS & CERTIFICATIONS */}
            <section>
              {sectionTitle("07 · Recognition", "Achievements & Certifications")}
              <div className={`grid gap-5 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>
                {DEFAULT_ACHIEVEMENTS.map((ach, idx) => (
                  <div key={idx} className="p-6" style={getCardStyle({ background: c.surfaceAlt })}>
                    <div className="flex items-center justify-between mb-3">
                      <Award size={20} style={{ color: c.primary }} />
                      <span className="text-xs font-bold" style={monoStyle}>
                        {ach.year}
                      </span>
                    </div>
                    <h3 className="text-base font-bold mb-1" style={headingStyle}>
                      {ach.title}
                    </h3>
                    <p className="text-xs font-semibold mb-2" style={{ color: c.primary }}>
                      {ach.issuer}
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: c.textMuted }}>
                      {ach.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 9. TESTIMONIALS */}
            <section>
              {sectionTitle("08 · Social Proof", "Client & Team Testimonials")}
              <div className={`grid gap-5 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
                {DEFAULT_TESTIMONIALS.map((tst, idx) => (
                  <div key={idx} className="p-6" style={getCardStyle()}>
                    <Quote size={20} className="mb-3 opacity-60" style={{ color: c.primary }} />
                    <p className="text-sm leading-relaxed mb-5" style={{ color: c.text }}>
                      &ldquo;{tst.content}&rdquo;
                    </p>
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: c.primary, color: c.onPrimary }}
                      >
                        {tst.name
                          .split(" ")
                          .map((w) => w[0])
                          .join("")}
                      </div>
                      <div>
                        <p className="text-xs font-bold">{tst.name}</p>
                        <p className="text-[11px]" style={{ color: c.textMuted }}>
                          {tst.role} · {tst.company}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 10. CONTACT & FOOTER */}
            <section className="p-6 sm:p-10" style={getCardStyle()}>
              <div className={`grid gap-8 ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                <div className={isMobile ? "" : "col-span-5"}>
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ ...monoStyle, color: c.primary }}>
                    09 · Get In Touch
                  </span>
                  <h2 className="text-2xl font-extrabold mt-2 mb-3" style={headingStyle}>
                    Let&apos;s build something reliable.
                  </h2>
                  <p className="text-xs leading-relaxed mb-5" style={{ color: c.textMuted }}>
                    Available for full-time technical support leadership, DevOps hardening, and full-stack product engineering.
                  </p>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Mail size={14} style={{ color: c.primary }} /> {profile?.email || "contact@patelnisarg.site"}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} style={{ color: c.primary }} /> India · Remote Worldwide
                    </div>
                  </div>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setContactSent(true);
                    setTimeout(() => setContactSent(false), 3000);
                  }}
                  className={`${isMobile ? "" : "col-span-7"} space-y-3`}
                >
                  <div className={`grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
                    <input
                      type="text"
                      placeholder="Your Name"
                      className="w-full px-3.5 py-2.5 text-xs border outline-none"
                      style={{
                        background: c.surfaceAlt,
                        borderColor: c.border,
                        borderRadius: theme.radius,
                        color: c.text,
                      }}
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      className="w-full px-3.5 py-2.5 text-xs border outline-none"
                      style={{
                        background: c.surfaceAlt,
                        borderColor: c.border,
                        borderRadius: theme.radius,
                        color: c.text,
                      }}
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Tell me about your project or role..."
                    className="w-full px-3.5 py-2.5 text-xs border outline-none"
                    style={{
                      background: c.surfaceAlt,
                      borderColor: c.border,
                      borderRadius: theme.radius,
                      color: c.text,
                    }}
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2"
                    style={getPrimaryBtnStyle()}
                  >
                    {contactSent ? (
                      <>
                        <CheckCircle2 size={14} /> Prototype Message Triggered
                      </>
                    ) : (
                      <>
                        Send Message <Send size={14} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </section>

            {/* Footer */}
            <footer
              className="pt-8 border-t flex flex-wrap justify-between items-center gap-4 text-xs"
              style={{ borderColor: c.border, color: c.textMuted }}
            >
              <div>
                <span className="font-bold" style={{ color: c.text }}>
                  {displayName}
                </span>{" "}
                · Theme #{String(theme.number).padStart(2, "0")} ({theme.name})
              </div>
              <div className="flex items-center gap-4">
                {profile?.githubUrl && (
                  <span className="inline-flex items-center gap-1 cursor-pointer">
                    GitHub <ArrowUpRight size={12} />
                  </span>
                )}
                {profile?.linkedinUrl && (
                  <span className="inline-flex items-center gap-1 cursor-pointer">
                    LinkedIn <ArrowUpRight size={12} />
                  </span>
                )}
              </div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
