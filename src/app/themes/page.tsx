"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileJson,
  LayoutGrid,
  Monitor,
  Palette,
  Rocket,
  Smartphone,
  Sparkles,
  Tablet,
  Type,
} from "lucide-react";
import { DesignThemeSpec, PORTFOLIO_THEMES } from "@/lib/designThemes";
import {
  exportThemeTokensJson,
  generateFigmaPluginScript,
  themeToDbPayload,
} from "@/lib/figmaExport";
import ThemeRenderer, { ViewportMode } from "@/components/ThemeRenderer";

const CATEGORIES = [
  "All",
  "Corporate & Executive",
  "Minimal & Clean",
  "Warm & Luxury",
  "Dark & Tech",
  "Editorial & Agency",
] as const;

export default function ThemesStudioPage() {
  const [selectedTheme, setSelectedTheme] = useState<DesignThemeSpec>(PORTFOLIO_THEMES[0]);
  const [viewMode, setViewMode] = useState<"gallery" | "prototype" | "system">("gallery");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [applying, setApplying] = useState(false);
  const [fromAdmin, setFromAdmin] = useState(false);

  // Live portfolio data fetched from existing APIs
  const [profile, setProfile] = useState<any>(null);
  const [skills, setSkills] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [currentThemeDb, setCurrentThemeDb] = useState<any>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("from") === "admin") {
      setFromAdmin(true);
    } else {
      fetch("/api/auth/me")
        .then((r) => {
          if (r.ok) setFromAdmin(true);
        })
        .catch(() => {});
    }
    fetch("/api/profile").then((r) => r.json()).then((d) => !d?.error && setProfile(d)).catch(() => {});
    fetch("/api/skills").then((r) => r.json()).then((d) => Array.isArray(d) && setSkills(d)).catch(() => {});
    fetch("/api/experience").then((r) => r.json()).then((d) => Array.isArray(d) && setExperience(d)).catch(() => {});
    fetch("/api/education").then((r) => r.json()).then((d) => Array.isArray(d) && setEducation(d)).catch(() => {});
    fetch("/api/projects").then((r) => r.json()).then((d) => Array.isArray(d) && setProjects(d)).catch(() => {});
    fetch("/api/theme").then((r) => r.json()).then((d) => !d?.error && setCurrentThemeDb(d)).catch(() => {});
  }, []);

  const filteredThemes =
    activeCategory === "All"
      ? PORTFOLIO_THEMES
      : PORTFOLIO_THEMES.filter((t) => t.category === activeCategory);

  const handleCopyFigmaPlugin = async (themesList: DesignThemeSpec[], label: string) => {
    try {
      const code = generateFigmaPluginScript(themesList, profile?.name || "Portfolio Redesign");
      await navigator.clipboard.writeText(code);
      toast.success(`Copied Figma Plugin script (${label})! Paste in Figma -> Plugins -> Development.`);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  const handleDownloadTokens = (themesList: DesignThemeSpec[], filename: string) => {
    const json = exportThemeTokensJson(themesList);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filename}`);
  };

  const handleApplyToLiveSite = async (theme: DesignThemeSpec) => {
    setApplying(true);
    try {
      const payload = themeToDbPayload(theme, currentThemeDb);
      const res = await fetch("/api/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const updated = await res.json();
        setCurrentThemeDb(updated);
        window.dispatchEvent(new CustomEvent("theme-updated", { detail: updated }));
        toast.success(`Applied "${theme.name}" theme system to your live website!`);
      } else {
        toast.error("Please login to Admin (/admin/login) to apply themes to the live site.");
      }
    } catch {
      toast.error("Failed to apply theme");
    } finally {
      setApplying(false);
    }
  };

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      toast.info(`Copied ${hex}`);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-[#07080d] text-white flex flex-col">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0d14]/95 backdrop-blur-xl px-4 sm:px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={fromAdmin ? "/admin/theme" : "/"}
              className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-semibold"
              title={fromAdmin ? "Back to Admin Theme" : "Back to Portfolio"}
            >
              <ArrowLeft size={15} />
              <span>{fromAdmin ? "Back to Admin" : "Home"}</span>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-blue-400" />
                <h1 className="font-bold text-sm sm:text-base tracking-tight">
                  Portfolio UI/UX Studio
                </h1>
                <span className="hidden sm:inline-block text-[11px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold">
                  20 Unique Themes
                </span>
              </div>
              <p className="text-[11px] text-gray-400 hidden md:block">
                Cover Showcase · Interactive Responsive Prototypes · Design Systems · Figma Plugin Exporter
              </p>
            </div>
          </div>

          {/* Center Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode("gallery")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === "gallery"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                  : "bg-white/5 text-gray-300 hover:bg-white/10"
              }`}
            >
              <LayoutGrid size={14} /> Cover (All 20)
            </button>
            <button
              type="button"
              onClick={() => setViewMode("prototype")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === "prototype"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                  : "bg-white/5 text-gray-300 hover:bg-white/10"
              }`}
            >
              <Eye size={14} /> Prototype
            </button>
            <button
              type="button"
              onClick={() => setViewMode("system")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === "system"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                  : "bg-white/5 text-gray-300 hover:bg-white/10"
              }`}
            >
              <Palette size={14} /> Design System
            </button>

            {viewMode === "prototype" && (
              <div className="flex items-center bg-white/5 rounded-lg p-0.5 border border-white/10 ml-1">
                <button
                  type="button"
                  onClick={() => setViewport("desktop")}
                  title="Desktop (1440px)"
                  className={`p-1.5 rounded-md ${viewport === "desktop" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
                >
                  <Monitor size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport("tablet")}
                  title="Tablet (768px)"
                  className={`p-1.5 rounded-md ${viewport === "tablet" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
                >
                  <Tablet size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport("mobile")}
                  title="Mobile (390px)"
                  className={`p-1.5 rounded-md ${viewport === "mobile" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
                >
                  <Smartphone size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Export / Apply Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 flex items-center gap-1.5"
              title="Open Live Portfolio Website"
            >
              <Eye size={14} />
              <span className="hidden sm:inline">View Live Site</span>
            </Link>
            <button
              type="button"
              onClick={() =>
                handleCopyFigmaPlugin(
                  viewMode === "gallery" ? PORTFOLIO_THEMES : [selectedTheme],
                  viewMode === "gallery" ? "All 20 Themes" : selectedTheme.name
                )
              }
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1.5"
              title="Copy Figma Desktop Plugin JS Code (No external login needed)"
            >
              <Code2 size={14} className="text-violet-400" />
              <span className="hidden sm:inline">Copy Figma Script</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleDownloadTokens(
                  viewMode === "gallery" ? PORTFOLIO_THEMES : [selectedTheme],
                  viewMode === "gallery"
                    ? "portfolio-20-themes-tokens.json"
                    : `${selectedTheme.id}-tokens.json`
                )
              }
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1.5"
            >
              <FileJson size={14} className="text-emerald-400" />
              <span className="hidden md:inline">Tokens JSON</span>
            </button>
          </div>
        </div>
      </header>

      {/* BODY */}
      {viewMode === "gallery" ? (
        /* COVER PAGE: ALL 20 THEMES OVERVIEW */
        <main className="max-w-[1600px] w-full mx-auto px-4 sm:px-8 py-10 flex-1">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-2">
                00 · Figma-Grade Design Collection
              </p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
                20 Unique Portfolio Website Themes
              </h2>
              <p className="text-sm text-gray-400 mt-2 max-w-2xl">
                Every theme includes a distinct layout system, color palette, typography pairing, component system,
                Desktop/Tablet/Mobile responsive prototype, and exportable Figma Plugin generator script.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                    activeCategory === cat
                      ? "bg-white text-black border-white"
                      : "bg-white/5 text-gray-300 border-white/10 hover:border-white/30"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {filteredThemes.map((theme) => {
              const c = theme.colors;
              const isSelected = selectedTheme.id === theme.id;
              return (
                <div
                  key={theme.id}
                  className={`group rounded-2xl border overflow-hidden flex flex-col transition-all duration-300 bg-[#11131c] ${
                    isSelected
                      ? "border-blue-500 ring-2 ring-blue-500/30"
                      : "border-white/10 hover:border-white/25 hover:-translate-y-1"
                  }`}
                >
                  {/* Visual Mini Wireframe Artwork */}
                  <div
                    onClick={() => {
                      setSelectedTheme(theme);
                      setViewMode("prototype");
                    }}
                    className="h-44 p-4 relative cursor-pointer overflow-hidden flex flex-col justify-between"
                    style={{ background: c.background, color: c.text }}
                  >
                    {/* Mini Navbar */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-4 h-4 rounded-sm flex items-center justify-center text-[8px] font-black"
                          style={{ background: c.primary, color: c.onPrimary }}
                        >
                          {String(theme.number).padStart(2, "0")}
                        </span>
                        <span className="text-[10px] font-bold opacity-80">{theme.headingFont}</span>
                      </div>
                      <span
                        className="text-[9px] px-2 py-0.5 font-bold"
                        style={{
                          background: c.surfaceAlt,
                          color: c.primary,
                          borderRadius: theme.buttonRadius,
                          border: `1px solid ${c.border}`,
                        }}
                      >
                        {theme.mode.toUpperCase()}
                      </span>
                    </div>

                    {/* Mini Structural Skeleton matching Archetype */}
                    <div className="grid grid-cols-12 gap-2 items-center my-auto">
                      {theme.archetype === "tech-sidebar" && (
                        <div
                          className="col-span-3 h-20 rounded p-1.5 space-y-1"
                          style={{ background: c.surface, border: `1px solid ${c.border}` }}
                        >
                          <div className="h-1.5 w-full rounded" style={{ background: c.primary }} />
                          <div className="h-1.5 w-3/4 rounded opacity-30" style={{ background: c.textMuted }} />
                          <div className="h-1.5 w-4/5 rounded opacity-30" style={{ background: c.textMuted }} />
                        </div>
                      )}
                      <div
                        className={theme.archetype === "tech-sidebar" ? "col-span-9 space-y-2" : "col-span-8 space-y-2"}
                      >
                        <div className="h-3.5 w-4/5 rounded-sm font-black text-xs truncate">
                          {theme.name}
                        </div>
                        <div className="h-1.5 w-3/5 rounded opacity-50" style={{ background: c.textMuted }} />
                        <div className="flex gap-1.5 pt-1">
                          <span className="h-4 w-12 rounded-sm" style={{ background: c.primary, borderRadius: theme.buttonRadius }} />
                          <span className="h-4 w-10 rounded-sm border" style={{ borderColor: c.border, borderRadius: theme.buttonRadius }} />
                        </div>
                      </div>
                      {theme.archetype !== "tech-sidebar" && (
                        <div className="col-span-4 flex justify-end">
                          <div
                            className="w-14 h-14 border"
                            style={{
                              background: c.surface,
                              borderColor: c.border,
                              borderRadius:
                                theme.archetype === "centered-minimal" || theme.archetype === "indigo-soft"
                                  ? "9999px"
                                  : theme.cardRadius,
                              boxShadow: c.shadow,
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Palette Swatches Row */}
                    <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: c.border }}>
                      <div className="flex items-center gap-1.5">
                        {[c.primary, c.secondary, c.accent, c.background].map((hex, i) => (
                          <span
                            key={i}
                            className="w-3.5 h-3.5 rounded-full border border-white/20"
                            style={{ background: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-semibold opacity-75">{theme.archetype}</span>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-bold text-sm text-white">
                          #{String(theme.number).padStart(2, "0")} · {theme.name}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-400 line-clamp-2">{theme.description}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTheme(theme);
                          setViewMode("prototype");
                        }}
                        className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Eye size={13} /> Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTheme(theme);
                          setViewMode("system");
                        }}
                        className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-gray-200"
                        title="View Design System"
                      >
                        <Palette size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyToLiveSite(theme)}
                        disabled={applying}
                        className="px-3 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs font-semibold text-emerald-300"
                        title="Apply to Live Portfolio"
                      >
                        <Rocket size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      ) : (
        /* WORKSPACE: SIDEBAR THEME SWITCHER + RESPONSIVE CANVAS OR DESIGN SYSTEM */
        <div className="flex flex-1 min-h-0">
          {/* Left Theme List Rail */}
          <aside className="hidden lg:flex w-72 shrink-0 border-r border-white/10 bg-[#0b0d14] flex-col overflow-y-auto max-h-[calc(100vh-61px)] sticky top-[61px]">
            <div className="p-4 border-b border-white/10">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                Figma Theme Pages (20)
              </p>
            </div>
            <div className="p-2 space-y-1 flex-1 overflow-y-auto">
              {PORTFOLIO_THEMES.map((t) => {
                const active = selectedTheme.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTheme(t)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-all ${
                      active
                        ? "bg-blue-600/20 border border-blue-500/40 text-white"
                        : "text-gray-400 hover:bg-white/5 hover:text-white border border-transparent"
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-md shrink-0 border border-white/20 flex items-center justify-center text-[10px] font-black"
                      style={{ background: t.colors.background, color: t.colors.primary }}
                    >
                      {t.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold truncate">{t.name}</p>
                      <p className="text-[10px] text-gray-500 truncate">{t.headingFont}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Stage */}
          <main className="flex-1 bg-[#14161f] p-4 sm:p-6 overflow-y-auto">
            {/* Sub-header for current theme + Mobile Selector */}
            <div className="max-w-[1440px] mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 bg-[#0b0d14] p-3.5 rounded-xl border border-white/10">
              <div className="flex items-center gap-3 flex-wrap">
                <select
                  value={selectedTheme.id}
                  onChange={(e) => {
                    const found = PORTFOLIO_THEMES.find((t) => t.id === e.target.value);
                    if (found) setSelectedTheme(found);
                  }}
                  className="lg:hidden bg-white/5 border border-white/15 rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                >
                  {PORTFOLIO_THEMES.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#0b0d14]">
                      #{t.number} · {t.name}
                    </option>
                  ))}
                </select>
                <div>
                  <h2 className="text-sm font-bold text-white">
                    #{String(selectedTheme.number).padStart(2, "0")} · {selectedTheme.name}
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    {selectedTheme.heroLayout} · Fonts: {selectedTheme.headingFont} / {selectedTheme.bodyFont}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleApplyToLiveSite(selectedTheme)}
                  disabled={applying}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5"
                >
                  <Rocket size={14} /> {applying ? "Applying..." : "Apply Theme to Live Site"}
                </button>
              </div>
            </div>

            {viewMode === "prototype" ? (
              /* RESPONSIVE VIEWPORT FRAME */
              <div className="flex justify-center">
                <div
                  className="transition-all duration-300 rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
                  style={{
                    width:
                      viewport === "mobile"
                        ? "390px"
                        : viewport === "tablet"
                          ? "768px"
                          : "100%",
                    maxWidth: "1440px",
                  }}
                >
                  <ThemeRenderer
                    theme={selectedTheme}
                    viewport={viewport}
                    profile={profile}
                    skills={skills}
                    experience={experience}
                    education={education}
                    projects={projects}
                  />
                </div>
              </div>
            ) : (
              /* DESIGN SYSTEM & COMPONENT LIBRARY INSPECTOR */
              <div className="max-w-6xl mx-auto space-y-6">
                {/* Color System */}
                <section className="bg-[#0b0d14] border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400 mb-4">
                    <Palette size={15} /> Color Palette & Tokens (Click any swatch to copy)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {[
                      { name: "Primary", val: selectedTheme.colors.primary },
                      { name: "Secondary", val: selectedTheme.colors.secondary },
                      { name: "Accent", val: selectedTheme.colors.accent },
                      { name: "Background", val: selectedTheme.colors.background },
                      { name: "Section Alt", val: selectedTheme.colors.sectionAlt },
                      { name: "Surface", val: selectedTheme.colors.surface },
                      { name: "Surface Alt", val: selectedTheme.colors.surfaceAlt },
                      { name: "Heading / Text", val: selectedTheme.colors.text },
                      { name: "Text Muted", val: selectedTheme.colors.textMuted },
                      { name: "Border", val: selectedTheme.colors.border },
                    ].map((sw) => (
                      <button
                        key={sw.name}
                        type="button"
                        onClick={() => copyHex(sw.val)}
                        className="text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                      >
                        <div
                          className="h-12 w-full rounded-lg mb-2 border border-white/15"
                          style={{ background: sw.val }}
                        />
                        <p className="text-xs font-bold text-white">{sw.name}</p>
                        <p className="text-[11px] font-mono text-gray-400 truncate flex items-center justify-between">
                          {sw.val} <Copy size={11} />
                        </p>
                      </button>
                    ))}
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div
                        className="h-12 w-full rounded-lg mb-2 border border-white/15"
                        style={{ background: selectedTheme.colors.gradient }}
                      />
                      <p className="text-xs font-bold text-white">Signature Gradient</p>
                      <p className="text-[10px] text-gray-400 truncate">135deg Multi-stop</p>
                    </div>
                  </div>
                </section>

                {/* Typography Hierarchy */}
                <section className="bg-[#0b0d14] border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400 mb-4">
                    <Type size={15} /> Typography System ({selectedTheme.headingFont} + {selectedTheme.bodyFont})
                  </div>
                  <div className="space-y-4 divide-y divide-white/10">
                    {[
                      { role: "H1 · Hero Display", size: "56px / 800", font: selectedTheme.headingFont, sample: "Designing Scalable Cloud Systems" },
                      { role: "H2 · Section Header", size: "36px / 700", font: selectedTheme.headingFont, sample: "Selected Engineering Work" },
                      { role: "H3 · Card Title", size: "22px / 700", font: selectedTheme.headingFont, sample: "Zero-Downtime Portfolio Platform" },
                      { role: "Body · Paragraph", size: "16px / 400", font: selectedTheme.bodyFont, sample: "Clear hierarchy, balanced whitespace, and accessible contrast ratios across desktop, tablet, and mobile viewports." },
                      { role: "Mono · Telemetry & Labels", size: "12px / 600", font: selectedTheme.monoFont, sample: "STATUS: 200 OK · LATENCY: 18MS · AUTO-LAYOUT" },
                    ].map((row) => (
                      <div key={row.role} className="pt-4 first:pt-0 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline">
                        <div className="md:col-span-4">
                          <p className="text-xs font-bold text-white">{row.role}</p>
                          <p className="text-[11px] font-mono text-gray-400">
                            {row.font} · {row.size}
                          </p>
                        </div>
                        <div className="md:col-span-8">
                          <p
                            className="text-gray-200 truncate"
                            style={{
                              fontFamily: `"${row.font}", sans-serif`,
                              fontSize: row.role.startsWith("H1")
                                ? "28px"
                                : row.role.startsWith("H2")
                                  ? "22px"
                                  : row.role.startsWith("H3")
                                    ? "18px"
                                    : "14px",
                              fontWeight: row.role.startsWith("H") ? 800 : 400,
                            }}
                          >
                            {row.sample}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Reusable Component Variants Sheet */}
                <section className="bg-[#0b0d14] border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                      <Code2 size={15} /> Reusable Component Variants & Layout Specs
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyFigmaPlugin([selectedTheme], selectedTheme.name)}
                      className="px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white flex items-center gap-1.5"
                    >
                      <Download size={13} /> Copy Figma Plugin for {selectedTheme.name}
                    </button>
                  </div>
                  <div
                    className="p-6 rounded-xl border grid grid-cols-1 md:grid-cols-3 gap-6"
                    style={{
                      background: selectedTheme.colors.background,
                      color: selectedTheme.colors.text,
                      borderColor: selectedTheme.colors.border,
                    }}
                  >
                    <div className="space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider opacity-70">Buttons & Badges</p>
                      <div className="flex flex-wrap gap-2">
                        <span
                          className="px-4 py-2 text-xs font-bold"
                          style={{
                            background: selectedTheme.colors.primary,
                            color: selectedTheme.colors.onPrimary,
                            borderRadius: selectedTheme.buttonRadius,
                          }}
                        >
                          Primary CTA
                        </span>
                        <span
                          className="px-4 py-2 text-xs font-bold border"
                          style={{
                            borderColor: selectedTheme.colors.border,
                            borderRadius: selectedTheme.buttonRadius,
                          }}
                        >
                          Secondary Outline
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <span
                          className="px-2.5 py-1 text-[11px] font-bold"
                          style={{
                            background: selectedTheme.colors.surfaceAlt,
                            color: selectedTheme.colors.primary,
                            borderRadius: selectedTheme.buttonRadius,
                          }}
                        >
                          Skill Pill
                        </span>
                        <span
                          className="px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1"
                          style={{
                            background: selectedTheme.colors.surfaceAlt,
                            color: selectedTheme.colors.accent,
                            borderRadius: selectedTheme.buttonRadius,
                          }}
                        >
                          <Check size={11} /> Verified
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider opacity-70">Card Container</p>
                      <div
                        className="p-4 border"
                        style={{
                          background: selectedTheme.colors.surface,
                          borderColor: selectedTheme.colors.border,
                          borderRadius: selectedTheme.cardRadius,
                          boxShadow: selectedTheme.colors.shadow,
                        }}
                      >
                        <p className="text-sm font-bold mb-1">Component Card</p>
                        <p className="text-xs" style={{ color: selectedTheme.colors.textMuted }}>
                          Radius: {selectedTheme.cardRadius} · Padding: 24px
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <p className="text-xs font-bold uppercase tracking-wider opacity-70">Architecture Notes</p>
                      <p><strong>Navbar:</strong> {selectedTheme.navStyle}</p>
                      <p><strong>Hero:</strong> {selectedTheme.heroLayout}</p>
                      <p><strong>Icons:</strong> {selectedTheme.iconStyle}</p>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
