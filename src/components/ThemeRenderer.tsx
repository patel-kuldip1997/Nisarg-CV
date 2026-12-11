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
  Terminal,
  User,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  DEFAULT_CERTIFICATIONS,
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
  isLiveSite?: boolean;
}

export default function ThemeRenderer({
  theme,
  viewport,
  profile,
  skills,
  experience,
  education,
  projects,
  isLiveSite = false,
}: ThemeRendererProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [activeSidebarNav, setActiveSidebarNav] = useState("about");

  const isMobile = viewport === "mobile";
  const isTablet = viewport === "tablet";

  // Dynamically load complementary Google Font pairing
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
    "Delivering high-availability cloud operations, thorough API diagnostics, and resilient modern web applications tailored for enterprise scale.";
  const displayAbout =
    profile?.aboutSummary ||
    "Experienced technical specialist bridging customer-facing escalation engineering with DevOps server reliability and full-stack software delivery.";

  const parsedSecondaryRoles: string[] = (() => {
    try {
      if (profile?.secondaryTitle) {
        const parsed = JSON.parse(profile.secondaryTitle);
        if (Array.isArray(parsed?.roles)) return parsed.roles;
      }
    } catch {}
    return profile?.secondaryTitle
      ? String(profile.secondaryTitle)
          .split("•")
          .map((s) => s.trim())
      : ["Application Support", "Cloud Infrastructure", "Full-Stack Web"];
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
          "Cloud & Reliability": [
            { id: 1, name: "Linux / Ubuntu Server", level: 92 },
            { id: 2, name: "Nginx & SSL Security", level: 90 },
            { id: 3, name: "CI/CD & Automation", level: 85 },
          ],
          "Engineering & Data": [
            { id: 4, name: "Next.js & React", level: 88 },
            { id: 5, name: "REST APIs & Node.js", level: 86 },
            { id: 6, name: "MySQL & Prisma ORM", level: 84 },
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
    fontFamily: `"${theme.monoFont}", sans-serif`,
  };

  const isSharp = theme.archetype === "swiss-editorial";

  const getCardStyle = (extra?: React.CSSProperties): React.CSSProperties => ({
    background: c.surface,
    borderColor: c.border,
    borderRadius: theme.cardRadius,
    boxShadow: c.shadow,
    borderWidth: "1px",
    borderStyle: "solid",
    ...extra,
  });

  const getPrimaryBtnStyle = (): React.CSSProperties => ({
    background: c.primary,
    color: c.onPrimary,
    borderRadius: theme.buttonRadius,
    boxShadow: isSharp ? `3px 3px 0px ${c.accent}` : undefined,
  });

  const getOutlineBtnStyle = (): React.CSSProperties => ({
    background: "transparent",
    color: c.text,
    borderColor: c.border,
    borderWidth: "1px",
    borderStyle: "solid",
    borderRadius: theme.buttonRadius,
  });

  const renderServiceIcon = (name: string, size = 20) => {
    switch (name) {
      case "ShieldCheck":
        return <ShieldCheck size={size} />;
      case "Cloud":
        return <Cloud size={size} />;
      default:
        return <Code2 size={size} />;
    }
  };

  const navItems = ["Home", "About", "Skills", "Experience", "Projects", "Certifications", "Contact"];

  const sectionHeader = (
    eyebrow: string,
    title: string,
    centered = false
  ) => (
    <div className={centered ? "text-center mb-10" : "mb-8"}>
      <div
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-2"
        style={{ ...monoStyle, color: c.secondary }}
      >
        {isSharp && (
          <span
            className="inline-block w-2.5 h-2.5"
            style={{ background: c.secondary }}
          />
        )}
        {eyebrow}
      </div>
      <h2
        className={`${isMobile ? "text-2xl" : "text-3xl"} font-extrabold tracking-tight`}
        style={{
          ...headingStyle,
          color: c.text,
          textTransform: isSharp ? "uppercase" : undefined,
        }}
      >
        {title}
      </h2>
    </div>
  );

  const PortraitFrame = ({ compact = false }: { compact?: boolean }) => {
    const baseLarge =
      photoConfig.size === "small"
        ? 176
        : photoConfig.size === "medium"
          ? 224
          : photoConfig.size === "xlarge"
            ? 300
            : 264;
    const dim = compact ? (isMobile ? 128 : 156) : isMobile ? Math.min(baseLarge, 210) : baseLarge;
    const isCircle =
      theme.archetype === "centered-minimal" ||
      theme.archetype === "indigo-soft" ||
      theme.archetype === "scandinavian-airy";
    const isSidebarLayout = theme.archetype === "tech-sidebar" && !isMobile;

  return (
      <div
        className="relative flex items-center justify-center shrink-0 overflow-hidden"
        style={{
          width: dim,
          height: dim,
          borderRadius:
            theme.archetype === "creative-split"
              ? "9999px 9999px 18px 18px"
              : isCircle
                ? "9999px"
                : theme.cardRadius,
          border: `1px solid ${c.border}`,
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
            } ${theme.archetype === "swiss-editorial" || theme.archetype === "monochrome-grid" ? "grayscale contrast-110" : ""}`}
          />
        ) : (
          <span className="text-5xl font-black opacity-30" style={headingStyle}>
            {displayName.charAt(0)}
          </span>
        )}
      </div>
    );
  };

  const handleLiveContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLiveSite) {
      setContactSent(true);
      setTimeout(() => setContactSent(false), 3000);
      return;
    }
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      toast.warning("Please fill in your name, email, and message.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactName.trim(),
          email: contactEmail.trim(),
          message: contactSubject.trim() ? `[${contactSubject.trim()}] ${contactMessage.trim()}` : contactMessage.trim(),
        }),
      });
      if (res.ok) {
        toast.success("Message sent successfully!");
        setContactSent(true);
        setContactName("");
        setContactEmail("");
        setContactSubject("");
        setContactMessage("");
      } else {
        toast.error("Failed to send message. Please try again.");
      }
    } catch {
      toast.error("Network error sending message.");
    } finally {
      setSending(false);
    }
  };

  const SocialLinksRow = () => (
    <div className="flex items-center gap-2.5 pt-1">
      <a
        href={isLiveSite && profile?.linkedinUrl ? profile.linkedinUrl : undefined}
        target={isLiveSite && profile?.linkedinUrl ? "_blank" : undefined}
        rel="noopener noreferrer"
        className="w-9 h-9 flex items-center justify-center border cursor-pointer transition-opacity hover:opacity-80"
        style={{ borderColor: c.border, background: c.surface, color: c.text, borderRadius: theme.radius }}
        title="LinkedIn"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      </a>
      <a
        href={isLiveSite && profile?.githubUrl ? profile.githubUrl : undefined}
        target={isLiveSite && profile?.githubUrl ? "_blank" : undefined}
        rel="noopener noreferrer"
        className="w-9 h-9 flex items-center justify-center border cursor-pointer transition-opacity hover:opacity-80"
        style={{ borderColor: c.border, background: c.surface, color: c.text, borderRadius: theme.radius }}
        title="GitHub"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      </a>
      <a
        href={isLiveSite && profile?.email ? `mailto:${profile.email}` : undefined}
        className="w-9 h-9 flex items-center justify-center border cursor-pointer transition-opacity hover:opacity-80"
        style={{ borderColor: c.border, background: c.surface, color: c.text, borderRadius: theme.radius }}
        title="Email"
      >
        <Mail size={16} />
      </a>
    </div>
  );

  const HeroActions = ({ centered = false, uppercase = false }: { centered?: boolean; uppercase?: boolean }) => (
    <div className={`flex flex-wrap items-center gap-3 pt-2 ${centered ? "justify-center" : ""}`}>
      <a
        href={isLiveSite ? "#sec-contact" : undefined}
        className={`px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2 cursor-pointer ${uppercase ? "uppercase" : ""}`}
        style={getPrimaryBtnStyle()}
      >
        Contact Me <ArrowRight size={14} />
      </a>
      <a
        href={isLiveSite && profile?.resumeUrl ? profile.resumeUrl : undefined}
        target={isLiveSite && profile?.resumeUrl ? "_blank" : undefined}
        rel="noopener noreferrer"
        className={`px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2 cursor-pointer ${uppercase ? "uppercase" : ""}`}
        style={getOutlineBtnStyle()}
      >
        <Download size={14} /> Download Resume
      </a>
      {!centered && <SocialLinksRow />}
    </div>
  );

  const isSidebarLayout = theme.archetype === "tech-sidebar" && !isMobile;

  return (
    <div className="relative w-full overflow-x-hidden transition-colors duration-300" style={bodyStyle}>
      <div className={isSidebarLayout ? "flex min-h-full" : ""}>
        {/* Left Navigation Rail for Tech Workspace Archetype */}
        {isSidebarLayout && (
          <aside
            className="w-60 shrink-0 border-r p-6 flex flex-col justify-between"
            style={{ background: c.surface, borderColor: c.border }}
          >
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div
                  className="w-9 h-9 flex items-center justify-center font-bold text-sm"
                  style={{ background: c.primary, color: c.onPrimary, borderRadius: theme.radius }}
                >
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">{displayName}</p>
                  <p className="text-[11px]" style={{ color: c.textMuted }}>
                    Principal Specialist
                  </p>
                </div>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const active = activeSidebarNav === item.toLowerCase();
                  const isSidebarLayout = theme.archetype === "tech-sidebar" && !isMobile;

  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setActiveSidebarNav(item.toLowerCase())}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-left transition-colors"
                      style={{
                        background: active ? c.surfaceAlt : "transparent",
                        color: active ? c.primary : c.textMuted,
                        borderRadius: theme.radius,
                      }}
                    >
                      <Layers size={14} /> {item}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-3 border text-xs" style={{ borderColor: c.border, background: c.surfaceAlt, borderRadius: theme.radius }}>
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1.5" />
              Open to Opportunities
            </div>
          </aside>
        )}

        <div className="flex-1 min-w-0">
          {/* A. HEADER & NAVIGATION */}
          {!isSidebarLayout && (
            <header
              className={`sticky top-0 z-30 border-b backdrop-blur-md ${isMobile ? "px-4 py-3" : "px-8 py-4"}`}
              style={{
                background:
                  theme.mode === "dark" ? "rgba(23, 25, 29, 0.92)" : "rgba(255, 255, 255, 0.92)",
                borderColor: c.border,
              }}
            >
              <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 flex items-center justify-center font-extrabold text-xs"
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
                    {displayName}
                  </span>
                </div>

                {!isMobile ? (
                  <nav className="flex items-center gap-5">
                    {navItems.slice(0, isTablet ? 4 : 6).map((item, idx) => (
                      <a
                        key={item}
                        href={isLiveSite ? `#sec-${item.toLowerCase()}` : undefined}
                        className="text-xs font-semibold cursor-pointer pb-0.5"
                        style={{
                          color: idx === 0 ? c.primary : c.textMuted,
                          borderBottom: idx === 0 ? `2px solid ${c.secondary}` : "2px solid transparent",
                        }}
                      >
                        {item}
                      </a>
                    ))}
                    <a
                      href={isLiveSite ? "#sec-contact" : undefined}
                      className="px-4 py-2 text-xs font-bold cursor-pointer"
                      style={getPrimaryBtnStyle()}
                    >
                      Contact Me
                    </a>
                  </nav>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="p-2 border"
                    style={{ borderColor: c.border, color: c.text, borderRadius: theme.radius }}
                    aria-label="Toggle Menu"
                  >
                    {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                  </button>
                )}
              </div>

              {isMobile && mobileMenuOpen && (
                <div className="mt-3 pt-3 border-t flex flex-col gap-2" style={{ borderColor: c.border }}>
                  {navItems.map((item) => (
                    <a
                      key={item}
                      href={isLiveSite ? `#sec-${item.toLowerCase()}` : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs font-semibold py-1.5"
                      style={{ color: c.textMuted }}
                    >
                      {item}
                    </a>
                  ))}
                </div>
              )}
            </header>
          )}

          {/* B. HERO SECTION (Genuinely distinct structural compositions) */}
          <section className={isMobile ? "px-4 py-10" : "px-8 py-14"} style={{ background: c.background }}>
            <div className="max-w-6xl mx-auto">
              {theme.archetype === "bento-grid" ? (
                /* 1. BENTO GRID HERO */
                <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                  <div className={`${isMobile ? "" : "col-span-8"} p-7 flex flex-col justify-between`} style={getCardStyle()}>
                    <div>
                      <span
                        className="inline-block px-3 py-1 text-xs font-bold mb-4"
                        style={{ background: c.surfaceAlt, color: c.secondary, borderRadius: theme.buttonRadius }}
                      >
                        Hello, I&apos;m {displayName}
                      </span>
                      <h1 className={`${isMobile ? "text-3xl" : "text-4xl"} font-extrabold tracking-tight mb-3`} style={headingStyle}>
                        {displayRole}
                      </h1>
                      <p className="text-sm leading-relaxed max-w-xl" style={{ color: c.textMuted }}>
                        {displayIntro}
                      </p>
                    </div>
                    <HeroActions />
                  </div>
                  <div
                    className={`${isMobile ? "" : "col-span-4"} p-6 flex flex-col items-center justify-center text-center`}
                    style={getCardStyle({ background: c.surfaceAlt })}
                  >
                    <PortraitFrame compact />
                    <p className="text-xs font-bold mt-4" style={{ color: c.secondary }}>
                      {parsedSecondaryRoles[0]}
                    </p>
                  </div>
                  {visibleStats.slice(0, 4).map((st) => (
                    <div key={st.id} className={`${isMobile ? "" : "col-span-3"} p-5`} style={getCardStyle()}>
                      <p className="text-2xl font-extrabold" style={{ ...headingStyle, color: c.primary }}>
                        {st.value}
                      </p>
                      <p className="text-xs font-semibold mt-1" style={{ color: c.textMuted }}>
                        {st.label}
                      </p>
                    </div>
                  ))}
                </div>
              ) : theme.archetype === "dark-developer" ? (
                /* 2. MINIMAL DARK DEVELOPER HERO */
                <div className={`grid gap-8 items-center ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                  <div className={`${isMobile ? "" : "col-span-7"} space-y-5`}>
                    <div className="inline-flex items-center gap-2 px-3 py-1 border text-xs font-semibold" style={{ ...monoStyle, borderColor: c.border, background: c.surface, color: c.secondary, borderRadius: theme.radius }}>
                      <Terminal size={14} /> {parsedSecondaryRoles.slice(0, 2).join(" / ")}
                    </div>
                    <h1 className={`${isMobile ? "text-3xl" : "text-5xl"} font-extrabold tracking-tight`} style={headingStyle}>
                      {displayName}
                    </h1>
                    <p className="text-lg font-semibold" style={{ color: c.secondary }}>
                      {displayRole}
                    </p>
                    <p className="text-sm leading-relaxed max-w-xl" style={{ color: c.textMuted }}>
                      {displayIntro}
                    </p>
                    <HeroActions />
                  </div>
                  <div className={`${isMobile ? "" : "col-span-5"} overflow-hidden`} style={getCardStyle()}>
                    <div className="flex items-center gap-2 px-4 py-2.5 border-b text-xs" style={{ borderColor: c.border, background: c.surfaceAlt, ...monoStyle }}>
                      <span className="w-2.5 h-2.5 rounded-full bg-zinc-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
                      <span className="ml-1 opacity-75">engineer-profile.json</span>
                    </div>
                    <div className="p-5 flex items-center gap-4 border-b" style={{ borderColor: c.border }}>
                      <PortraitFrame compact />
                      <div className="text-xs space-y-1.5" style={monoStyle}>
                        <p className="font-bold">{displayName}</p>
                        <p style={{ color: c.textMuted }}>Focus: {parsedSecondaryRoles[0]}</p>
                        <p style={{ color: c.secondary }}>Status: Available</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : theme.archetype === "swiss-editorial" ? (
                /* 3. SWISS EDITORIAL GRID HERO */
                <div className="border p-6 sm:p-10" style={{ borderColor: c.border, background: c.surface }}>
                  <div className="flex justify-between items-center border-b pb-3 mb-6 text-xs font-bold uppercase tracking-widest" style={{ borderColor: c.border, ...monoStyle }}>
                    <span>PORTFOLIO · SWISS EDITION</span>
                    <span style={{ color: c.secondary }}>{displayRole}</span>
                  </div>
                  <div className={`grid gap-8 items-end ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                    <div className={isMobile ? "" : "col-span-8"}>
                      <h1 className={`${isMobile ? "text-4xl" : "text-5xl"} font-extrabold uppercase leading-none tracking-tight mb-4`} style={headingStyle}>
                        {displayName}
                      </h1>
                      <p className="text-sm leading-relaxed max-w-xl mb-6" style={{ color: c.textMuted }}>
                        {displayIntro}
                      </p>
                      <HeroActions uppercase />
                    </div>
                    <div className={`${isMobile ? "" : "col-span-4"} flex justify-end`}>
                      <PortraitFrame compact />
                    </div>
                  </div>
                </div>
              ) : theme.archetype === "centered-minimal" ||
                theme.archetype === "monochrome-grid" ||
                theme.archetype === "indigo-soft" ? (
                /* 4. CENTERED SPOTLIGHT MINIMAL HERO */
                <div className="text-center max-w-3xl mx-auto flex flex-col items-center space-y-5 py-4">
                  <PortraitFrame compact />
                  <span
                    className="px-3.5 py-1 text-xs font-semibold border"
                    style={{ borderColor: c.border, background: c.surfaceAlt, color: c.secondary, borderRadius: theme.buttonRadius }}
                  >
                    Hi, I&apos;m {displayName}
                  </span>
                  <h1 className={`${isMobile ? "text-3xl" : "text-5xl"} font-extrabold tracking-tight leading-[1.1]`} style={headingStyle}>
                    {displayRole}
                  </h1>
                  <p className="text-sm sm:text-base leading-relaxed max-w-2xl" style={{ color: c.textMuted }}>
                    {displayIntro}
                  </p>
                  <HeroActions centered />
                  <SocialLinksRow />
                </div>
              ) : (
                /* 5. TWO-COLUMN EXECUTIVE / SPLIT PERSONAL BRANDING HERO */
                <div className={`grid gap-8 items-center ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                  <div className={`${isMobile ? "" : "col-span-7"} space-y-4`}>
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: c.secondary }}>
                      Hello, I&apos;m {displayName}
                    </p>
                    <h1 className={`${isMobile ? "text-3xl" : "text-5xl"} font-extrabold tracking-tight leading-[1.1]`} style={headingStyle}>
                      {displayRole}
                    </h1>
                    <p className="text-xs font-semibold" style={{ color: c.secondary }}>
                      {parsedSecondaryRoles.slice(0, 3).join(" • ")}
                    </p>
                    <p className="text-sm leading-relaxed max-w-xl" style={{ color: c.textMuted }}>
                      {displayIntro}
                    </p>
                    <HeroActions />
                  </div>
                  <div className={`${isMobile ? "flex justify-center" : "col-span-5 flex justify-end"}`}>
                    <PortraitFrame />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* C. ABOUT ME & HIGHLIGHTS (Alternating section background) */}
          <section id="sec-about" className={isMobile ? "px-4 py-10" : "px-8 py-12"} style={{ background: c.sectionAlt }}>
            <div className={`max-w-6xl mx-auto grid gap-6 items-stretch ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
              <div className={`${isMobile ? "" : "col-span-7"} p-6 sm:p-8 flex flex-col justify-center`} style={getCardStyle()}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-2" style={{ ...monoStyle, color: c.secondary }}>
                  <User size={14} /> About Me
                </div>
                <h2 className="text-2xl font-bold mb-3" style={headingStyle}>
                  Professional Background & Career Focus
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: c.textMuted }}>
                  {displayAbout}
                </p>
              </div>
              <div className={`${isMobile ? "grid-cols-2" : "col-span-5 grid-cols-2"} grid gap-4`}>
                {visibleStats.slice(0, 4).map((st) => (
                  <div key={st.id} className="p-5 flex flex-col justify-center" style={getCardStyle()}>
                    <p className="text-2xl font-extrabold" style={{ ...headingStyle, color: c.primary }}>
                      {st.value}
                    </p>
                    <p className="text-xs font-semibold uppercase tracking-wider mt-1" style={{ color: c.textMuted }}>
                      {st.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* D. SKILLS & TECHNOLOGIES */}
          <section id="sec-skills" className={isMobile ? "px-4 py-10" : "px-8 py-12"} style={{ background: c.background }}>
            <div className="max-w-6xl mx-auto">
              {sectionHeader("02 · Expertise", "Skills & Technologies")}
              <div className={`grid gap-5 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
                {Object.entries(fallbackSkills)
                  .slice(0, 4)
                  .map(([cat, list]) => (
                    <div key={cat} className="p-6" style={getCardStyle()}>
                      <h3 className="text-base font-bold mb-5 flex items-center justify-between" style={headingStyle}>
                        <span>{cat}</span>
                        <span className="text-xs px-2.5 py-0.5 font-semibold" style={{ background: c.surfaceAlt, color: c.secondary, borderRadius: theme.radius }}>
                          {list.length} Skills
                        </span>
                      </h3>
                      <div className="space-y-3.5">
                        {list.slice(0, 5).map((sk: any) => (
                          <div key={sk.id}>
                            <div className="flex justify-between text-xs font-semibold mb-1.5">
                              <span>{sk.name}</span>
                              <span style={{ ...monoStyle, color: c.secondary }}>{sk.level}%</span>
                            </div>
                            <div className="w-full h-1.5 overflow-hidden" style={{ background: c.surfaceAlt, borderRadius: theme.buttonRadius }}>
                              <div
                                className="h-full"
                                style={{
                                  width: `${sk.level}%`,
                                  background: c.secondary,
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
            </div>
          </section>

          {/* E. WORK EXPERIENCE TIMELINE */}
          <section id="sec-experience" className={isMobile ? "px-4 py-10" : "px-8 py-12"} style={{ background: c.sectionAlt }}>
            <div className="max-w-6xl mx-auto">
              {sectionHeader("03 · Career Journey", "Work Experience")}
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
                        description:
                          "Managing production SLA escalations, Linux/Nginx infrastructure deployments, and REST API diagnostics.",
                        technologies: "Linux, MySQL, Next.js, Nginx",
                      },
                    ]
                )
                  .slice(0, 3)
                  .map((exp: any) => (
                    <div key={exp.id} className="p-6 border-l-4" style={getCardStyle({ borderLeftColor: c.secondary })}>
                      <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                        <div>
                          <h3 className="text-lg font-bold" style={headingStyle}>
                            {exp.position}
                          </h3>
                          <p className="text-xs font-semibold flex items-center gap-1.5" style={{ color: c.secondary }}>
                            <Briefcase size={13} /> {exp.company}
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
          </section>

          {/* F. PROJECTS PORTFOLIO (12-col responsive grid) */}
          <section id="sec-projects" className={isMobile ? "px-4 py-10" : "px-8 py-12"} style={{ background: c.background }}>
            <div className="max-w-6xl mx-auto">
              {sectionHeader("04 · Portfolio", "Featured Projects")}
              <div className={`grid gap-6 ${isMobile ? "grid-cols-1" : isTablet ? "grid-cols-2" : "grid-cols-3"}`}>
                {(projects.length > 0
                  ? projects
                  : [
                      {
                        id: 1,
                        title: "Cloud Ops Telemetry Hub",
                        category: "DevOps",
                        shortDesc: "Real-time API uptime tracking, SSL expiry monitoring, and deployment dashboards.",
                        technologies: "Next.js, Prisma, MySQL",
                      },
                      {
                        id: 2,
                        title: "Automated Support Triage",
                        category: "Full Stack",
                        shortDesc: "SLA ticketing workflow platform improving resolution turnaround by 42%.",
                        technologies: "React, Node.js, REST",
                      },
                      {
                        id: 3,
                        title: "Dynamic Portfolio Platform",
                        category: "Web Architecture",
                        shortDesc: "Full-stack CMS with multi-theme customization and automated asset compression.",
                        technologies: "TypeScript, Tailwind, MySQL",
                      },
                    ]
                )
                  .slice(0, 3)
                  .map((proj: any) => (
                    <div key={proj.id} className="overflow-hidden flex flex-col" style={getCardStyle()}>
                      <div className="h-40 relative flex items-center justify-center overflow-hidden" style={{ background: c.surfaceAlt }}>
                        {proj.imageUrl ? (
                          <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                        ) : (
                          <FolderKanban size={36} style={{ color: c.secondary, opacity: 0.45 }} />
                        )}
                        <span
                          className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-0.5"
                          style={{ background: c.primary, color: c.onPrimary, borderRadius: theme.buttonRadius }}
                        >
                          {proj.category}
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
                          <a
                            href={isLiveSite && proj.liveUrl ? proj.liveUrl : isLiveSite && proj.id ? `/project/${proj.id}` : undefined}
                            target={isLiveSite && proj.liveUrl ? "_blank" : undefined}
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1"
                            style={{ color: c.secondary }}
                          >
                            Live Demo <ExternalLink size={13} />
                          </a>
                          <a
                            href={isLiveSite && proj.githubUrl ? proj.githubUrl : undefined}
                            target={isLiveSite && proj.githubUrl ? "_blank" : undefined}
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1"
                            style={{ color: c.textMuted }}
                          >
                            <Code2 size={13} /> Source Code
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </section>

          {/* G. EDUCATION & CERTIFICATIONS + SERVICES & TESTIMONIALS */}
          <section id="sec-certifications" className={isMobile ? "px-4 py-10" : "px-8 py-12"} style={{ background: c.sectionAlt }}>
            <div className="max-w-6xl mx-auto space-y-10">
              <div className={`grid gap-8 ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                <div className={isMobile ? "" : "col-span-5"}>
                  {sectionHeader("05 · Academic", "Education")}
                  <div className="space-y-4">
                    {(education.length > 0
                      ? education
                      : [
                          {
                            id: 1,
                            degree: "Bachelor of Engineering (Computer)",
                            institution: "Gujarat Technological University",
                            startDate: "2017",
                            endDate: "2021",
                          },
                        ]
                    )
                      .slice(0, 3)
                      .map((edu: any) => (
                        <div key={edu.id} className="p-5 flex gap-4 items-start" style={getCardStyle()}>
                          <div className="w-10 h-10 shrink-0 flex items-center justify-center" style={{ background: c.surfaceAlt, color: c.secondary, borderRadius: theme.radius }}>
                            <GraduationCap size={20} />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold" style={headingStyle}>
                              {edu.degree}
                            </h3>
                            <p className="text-xs font-medium mt-0.5" style={{ color: c.secondary }}>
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

                <div className={isMobile ? "" : "col-span-7"}>
                  {sectionHeader("06 · Verified Milestones", "Certifications & Achievements")}
                  <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
                    {DEFAULT_CERTIFICATIONS.slice(0, 2).map((cert, idx) => (
                      <div key={idx} className="p-5" style={getCardStyle()}>
                        <div className="flex items-center justify-between mb-2">
                          <Award size={18} style={{ color: c.secondary }} />
                          <span className="text-xs font-bold" style={monoStyle}>
                            {cert.year}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold mb-1" style={headingStyle}>
                          {cert.title}
                        </h3>
                        <p className="text-xs font-semibold mb-1.5" style={{ color: c.secondary }}>
                          {cert.issuer}
                        </p>
                        <p className="text-xs leading-relaxed" style={{ color: c.textMuted }}>
                          {cert.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Core Services + Testimonials */}
              <div className={`grid gap-5 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>
                {DEFAULT_SERVICES.map((srv, idx) => (
                  <div key={idx} className="p-5" style={getCardStyle()}>
                    <div className="w-10 h-10 flex items-center justify-center mb-3" style={{ background: c.surfaceAlt, color: c.secondary, borderRadius: theme.radius }}>
                      {renderServiceIcon(srv.icon, 20)}
                    </div>
                    <h3 className="text-sm font-bold mb-1.5" style={headingStyle}>
                      {srv.title}
                    </h3>
                    <p className="text-xs leading-relaxed" style={{ color: c.textMuted }}>
                      {srv.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className={`grid gap-5 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
                {DEFAULT_TESTIMONIALS.map((tst, idx) => (
                  <div key={idx} className="p-5" style={getCardStyle()}>
                    <Quote size={18} className="mb-2 opacity-60" style={{ color: c.secondary }} />
                    <p className="text-xs leading-relaxed mb-4" style={{ color: c.text }}>
                      &ldquo;{tst.content}&rdquo;
                    </p>
                    <p className="text-xs font-bold">{tst.name}</p>
                    <p className="text-[11px]" style={{ color: c.textMuted }}>
                      {tst.role} · {tst.company}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* H. CONTACT SECTION (Name, Email, Subject, Message) */}
          <section id="sec-contact" className={isMobile ? "px-4 py-10" : "px-8 py-12"} style={{ background: c.background }}>
            <div className="max-w-6xl mx-auto p-6 sm:p-10" style={getCardStyle()}>
              <div className={`grid gap-8 ${isMobile ? "grid-cols-1" : "grid-cols-12"}`}>
                <div className={isMobile ? "" : "col-span-5"}>
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ ...monoStyle, color: c.secondary }}>
                    07 · Contact
                  </span>
                  <h2 className="text-2xl font-extrabold mt-2 mb-3" style={headingStyle}>
                    Let&apos;s Discuss Your Project
                  </h2>
                  <p className="text-xs leading-relaxed mb-5" style={{ color: c.textMuted }}>
                    Reach out directly for senior engineering, cloud infrastructure support, or full-stack consulting.
                  </p>
                  <div className="space-y-2.5 text-xs mb-5">
                    <div className="flex items-center gap-2">
                      <Mail size={14} style={{ color: c.secondary }} /> {profile?.email || "contact@patelnisarg.site"}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} style={{ color: c.secondary }} /> India · Remote Worldwide
                    </div>
                  </div>
                  <SocialLinksRow />
                </div>

                <form
                  onSubmit={handleLiveContactSubmit}
                  className={`${isMobile ? "" : "col-span-7"} space-y-3`}
                >
                  <div className={`grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full px-3.5 py-2.5 text-xs border outline-none"
                      style={{ background: c.surfaceAlt, borderColor: c.border, borderRadius: theme.radius, color: c.text }}
                    />
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full px-3.5 py-2.5 text-xs border outline-none"
                      style={{ background: c.surfaceAlt, borderColor: c.border, borderRadius: theme.radius, color: c.text }}
                    />
                  </div>
                  <input
                    type="text"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    placeholder="Subject"
                    className="w-full px-3.5 py-2.5 text-xs border outline-none"
                    style={{ background: c.surfaceAlt, borderColor: c.border, borderRadius: theme.radius, color: c.text }}
                  />
                  <textarea
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Message details..."
                    className="w-full px-3.5 py-2.5 text-xs border outline-none"
                    style={{ background: c.surfaceAlt, borderColor: c.border, borderRadius: theme.radius, color: c.text }}
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2"
                    style={getPrimaryBtnStyle()}
                  >
                    {sending ? (
                      "Sending..."
                    ) : contactSent ? (
                      <>
                        <CheckCircle2 size={14} /> {isLiveSite ? "Message Sent!" : "Prototype Inquiry Received"}
                      </>
                    ) : (
                      <>
                        Send Message <Send size={14} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </section>

          {/* I. FOOTER */}
          <footer className={isMobile ? "px-4 py-6 border-t" : "px-8 py-8 border-t"} style={{ background: c.sectionAlt, borderColor: c.border, color: c.textMuted }}>
            <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-4 text-xs">
              <div>
                <span className="font-bold" style={{ color: c.text }}>
                  {displayName}
                </span>{" "}
                · © {new Date().getFullYear()} All Rights Reserved
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <span>About</span>
                <span>Skills</span>
                <span>Projects</span>
                <span>Contact</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 cursor-pointer">
                  GitHub <ArrowUpRight size={12} />
                </span>
                <span className="inline-flex items-center gap-1 cursor-pointer">
                  LinkedIn <ArrowUpRight size={12} />
                </span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
