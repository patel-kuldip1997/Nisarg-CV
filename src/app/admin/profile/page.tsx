"use client";

import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Save, Plus, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from "lucide-react";
import { optimizeImageFile } from "@/lib/imageOptimizer";
import { isValidEmail, isValidUrl } from "@/lib/validators";
import {
  HeroBadgeItem,
  PhotoConfig,
  StatItem,
  parseProfileMeta,
  serializeProfileMeta,
} from "@/lib/profileMeta";

const DEFAULT_BADGES = JSON.stringify([
  { type: "text", value: "Technical Troubleshooting", icon: "Activity" },
  { type: "text", value: "L1/L2 Support", icon: "Database" },
  { type: "text", value: "API Integration", icon: "Cloud" },
  { type: "text", value: "Python", icon: "Code2" },
]);

export default function AdminProfile() {
  const [formData, setFormData] = useState<any>({
    name: "",
    primaryTitle: "",
    secondaryTitle: "",
    introduction: "",
    aboutSummary: "",
    yearsOfExp: "",
    technologies: "",
    issuesResolved: "",
    supportLevel: "",
    githubUrl: "",
    linkedinUrl: "",
    email: "",
    profileImage: "",
    heroBadges: DEFAULT_BADGES,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [parsedBadges, setParsedBadges] = useState<HeroBadgeItem[]>([]);
  const [statsList, setStatsList] = useState<StatItem[]>([]);
  const [photoConfig, setPhotoConfig] = useState<PhotoConfig>({
    size: "medium",
    position: "top",
  });
  const [parsedRoles, setParsedRoles] = useState<{ roles: string[]; fontStyle: string }>({
    roles: [],
    fontStyle: "font-sans",
  });

  useEffect(() => {
    try {
      if (formData.secondaryTitle) {
        const parsed = JSON.parse(formData.secondaryTitle);
        if (parsed.roles) {
          setParsedRoles(parsed);
        } else {
          setParsedRoles({ roles: formData.secondaryTitle.split(" • "), fontStyle: "font-sans" });
        }
      }
    } catch {
      if (formData.secondaryTitle) {
        setParsedRoles({ roles: formData.secondaryTitle.split(" • "), fontStyle: "font-sans" });
      }
    }
  }, [formData.secondaryTitle]);

  useEffect(() => {
    fetch("/api/profile", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...rest } = data;
          const merged = { ...formData, ...rest };
          setFormData(merged);
          const meta = parseProfileMeta(merged);
          setParsedBadges(meta.badges);
          setStatsList(meta.stats);
          setPhotoConfig(meta.photoConfig);
        } else {
          const meta = parseProfileMeta(formData);
          setParsedBadges(meta.badges);
          setStatsList(meta.stats);
          setPhotoConfig(meta.photoConfig);
        }
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncMetaToForm = (
    nextBadges: HeroBadgeItem[],
    nextStats: StatItem[],
    nextPhoto: PhotoConfig
  ) => {
    const serialized = serializeProfileMeta(nextBadges, nextStats, nextPhoto);
    setFormData((prev: any) => ({
      ...prev,
      heroBadges: serialized,
      yearsOfExp: nextStats[0]?.value ?? prev.yearsOfExp,
      technologies: nextStats[1]?.value ?? prev.technologies,
      issuesResolved: nextStats[2]?.value ?? prev.issuesResolved,
      supportLevel: nextStats[3]?.value ?? prev.supportLevel,
    }));
  };

  // --- Secondary Roles ---
  const updateRoleSettings = (newSettings: { roles: string[]; fontStyle: string }) => {
    setParsedRoles(newSettings);
    setFormData((prev: any) => ({ ...prev, secondaryTitle: JSON.stringify(newSettings) }));
  };

  const addRole = () => {
    updateRoleSettings({ ...parsedRoles, roles: [...parsedRoles.roles, "New Role"] });
  };

  const removeRole = (index: number) => {
    const newRoles = parsedRoles.roles.filter((_, i) => i !== index);
    updateRoleSettings({ ...parsedRoles, roles: newRoles });
  };

  const updateRoleString = (index: number, val: string) => {
    const newRoles = [...parsedRoles.roles];
    newRoles[index] = val;
    updateRoleSettings({ ...parsedRoles, roles: newRoles });
  };

  // --- Manageable Statistics ---
  const updateStatField = (index: number, field: keyof StatItem, value: any) => {
    const nextStats = statsList.map((stat, i) =>
      i === index ? { ...stat, [field]: value } : stat
    );
    setStatsList(nextStats);
    syncMetaToForm(parsedBadges, nextStats, photoConfig);
  };

  const addStat = () => {
    const nextStats: StatItem[] = [
      ...statsList,
      {
        id: `stat-${Date.now()}`,
        label: "New Metric",
        value: "10+",
        visible: true,
      },
    ];
    setStatsList(nextStats);
    syncMetaToForm(parsedBadges, nextStats, photoConfig);
  };

  const removeStat = (index: number) => {
    const nextStats = statsList.filter((_, i) => i !== index);
    setStatsList(nextStats);
    syncMetaToForm(parsedBadges, nextStats, photoConfig);
  };

  const moveStat = (index: number, direction: "up" | "down") => {
    const swapIdx = direction === "up" ? index - 1 : index + 1;
    if (swapIdx < 0 || swapIdx >= statsList.length) return;
    const nextStats = [...statsList];
    [nextStats[index], nextStats[swapIdx]] = [nextStats[swapIdx], nextStats[index]];
    setStatsList(nextStats);
    syncMetaToForm(parsedBadges, nextStats, photoConfig);
  };

  // --- Photo Display Settings (auto-saves immediately to DB) ---
  const updatePhotoConfig = async (patch: Partial<PhotoConfig>) => {
    const nextPhoto = { ...photoConfig, ...patch };
    setPhotoConfig(nextPhoto);
    const serialized = serializeProfileMeta(parsedBadges, statsList, nextPhoto);
    const updatedPayload = {
      ...formData,
      heroBadges: serialized,
      yearsOfExp: statsList[0]?.value ?? formData.yearsOfExp,
      technologies: statsList[1]?.value ?? formData.technologies,
      issuesResolved: statsList[2]?.value ?? formData.issuesResolved,
      supportLevel: statsList[3]?.value ?? formData.supportLevel,
    };
    setFormData(updatedPayload);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedPayload),
      });
      if (res.ok) {
        toast.success("Photo display settings saved!");
      } else {
        toast.error("Failed to save photo setting.");
      }
    } catch {
      toast.error("Network error saving photo setting.");
    }
  };

  // --- Floating Badges ---
  const updateBadge = (index: number, field: string, value: any) => {
    const newBadges = [...parsedBadges];
    newBadges[index] = { ...(newBadges[index] || {}), [field]: value };
    setParsedBadges(newBadges);
    syncMetaToForm(newBadges, statsList, photoConfig);
  };

  const addBadge = () => {
    const newBadges: HeroBadgeItem[] = [...parsedBadges, { type: "image", value: "", icon: "" }];
    setParsedBadges(newBadges);
    syncMetaToForm(newBadges, statsList, photoConfig);
  };

  const removeBadge = (index: number) => {
    const newBadges = parsedBadges.filter((_, i) => i !== index);
    setParsedBadges(newBadges);
    syncMetaToForm(newBadges, statsList, photoConfig);
  };

  const handleBadgeUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const optimized = await optimizeImageFile(file, { maxDimension: 256, quality: 0.9 });
      const data = new FormData();
      data.append("file", optimized);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (result.success) {
        updateBadge(index, "value", result.url);
        toast.success("Badge image uploaded successfully!");
      } else {
        toast.error("Upload failed");
      }
    } catch {
      toast.error("Error uploading image");
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldName: "profileImage" | "resumeUrl" = "profileImage"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileToUpload =
        fieldName === "profileImage"
          ? await optimizeImageFile(file, { maxDimension: 900, quality: 0.85 })
          : file;

      const data = new FormData();
      data.append("file", fileToUpload);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (result.success) {
        const newUrl = result.url;
        const updatedPayload = {
          ...formData,
          heroBadges: serializeProfileMeta(parsedBadges, statsList, photoConfig),
          [fieldName]: newUrl,
        };
        setFormData(updatedPayload);

        await fetch("/api/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedPayload),
        });

        toast.success(
          `${fieldName === "profileImage" ? "Optimized photo" : "CV"} uploaded & saved!`
        );
      } else {
        toast.error("Upload failed: " + result.error);
      }
    } catch {
      toast.error("Error uploading file.");
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev: any) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!String(formData.name || "").trim()) {
      toast.warning("Please enter your Full Name before saving.");
      return;
    }
    if (!String(formData.primaryTitle || "").trim()) {
      toast.warning("Please enter your Primary Title / Designation.");
      return;
    }
    if (!isValidEmail(formData.email || "")) {
      toast.warning("Please enter a valid Email Address (e.g. name@domain.com).");
      return;
    }
    if (!isValidUrl(formData.githubUrl || "")) {
      toast.warning("GitHub URL must start with http:// or https://");
      return;
    }
    if (!isValidUrl(formData.linkedinUrl || "")) {
      toast.warning("LinkedIn URL must start with http:// or https://");
      return;
    }
    if (statsList.some((s) => !s.label.trim() || !s.value.trim())) {
      toast.warning("Every Statistic item needs both a Label and a Value.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...formData,
        heroBadges: serializeProfileMeta(parsedBadges, statsList, photoConfig),
        yearsOfExp: statsList[0]?.value ?? formData.yearsOfExp,
        technologies: statsList[1]?.value ?? formData.technologies,
        issuesResolved: statsList[2]?.value ?? formData.issuesResolved,
        supportLevel: statsList[3]?.value ?? formData.supportLevel,
      };
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success("Profile, statistics & portfolio details updated successfully!");
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to update profile.");
      }
    } catch {
      toast.error("An error occurred.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading profile data...</div>;

  return (
    <div className="animate-fade-in pb-20">
      <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Manage Profile</h1>
          <p className="text-text-muted">Update your public profile, about section, statistics, and contact links.</p>
        </div>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="btn-primary flex items-center gap-2 w-fit"
        >
          <Save size={18} /> {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <form className="space-y-8" onSubmit={handleSubmit} noValidate>
        <div className="glass-card p-6 sm:p-8 border border-border">
          <h2 className="text-xl font-bold mb-6 border-b border-border pb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Full Name</label>
              <input type="text" name="name" value={formData.name || ""} onChange={handleChange} className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Primary Title</label>
              <input type="text" name="primaryTitle" value={formData.primaryTitle || ""} onChange={handleChange} className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" />
            </div>
            <div className="space-y-4 md:col-span-2 p-4 bg-surface rounded-xl border border-border">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-sm font-medium text-text-muted">Secondary Titles (Typewriter Effect)</label>
                  <p className="text-xs text-text-muted mt-1">Add roles that will cycle with a typing animation.</p>
                </div>
                <button type="button" onClick={addRole} className="btn-outline px-3 py-1 text-xs">Add Role</button>
              </div>

              <div className="space-y-2">
                {parsedRoles.roles.map((role, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => updateRoleString(index, e.target.value)}
                      className="flex-1 bg-background border border-border rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-primary"
                    />
                    <button type="button" onClick={() => removeRole(index)} className="text-red-500 hover:text-red-400 text-xs px-2">Remove</button>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <label className="text-xs font-semibold text-text-muted block mb-2">Font Style for Typewriter</label>
                <select
                  value={parsedRoles.fontStyle}
                  onChange={(e) => updateRoleSettings({ ...parsedRoles, fontStyle: e.target.value })}
                  className="w-full sm:w-1/2 bg-background border border-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                >
                  <option value="font-sans">Sans Serif (Modern)</option>
                  <option value="font-serif">Serif (Classic)</option>
                  <option value="font-mono">Monospace (Code)</option>
                  <option value="font-['Outfit']">Outfit (Rounded)</option>
                  <option value="font-['Inter']">Inter (Clean)</option>
                  <option value="italic">Italic</option>
                </select>
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-text-muted">Introduction (Hero Section)</label>
              <textarea name="introduction" value={formData.introduction || ""} onChange={handleChange} rows={4} className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary"></textarea>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-text-muted">About Summary (About Section)</label>
              <textarea name="aboutSummary" value={formData.aboutSummary || ""} onChange={handleChange} rows={4} className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary"></textarea>
            </div>
          </div>
        </div>

        {/* Manageable Statistics Section */}
        <div className="glass-card p-6 sm:p-8 border border-border">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 border-b border-border pb-4">
            <div>
              <h2 className="text-xl font-bold">Statistics (About / Hero)</h2>
              <p className="text-xs text-text-muted mt-1">
                Add, rename, reorder, hide, or delete portfolio statistic highlights. Click Save Changes to publish.
              </p>
            </div>
            <button type="button" onClick={addStat} className="btn-primary px-4 py-2 text-sm flex items-center gap-2 w-fit">
              <Plus size={16} /> Add Statistic
            </button>
          </div>

          <div className="space-y-4">
            {statsList.map((stat, index) => (
              <div
                key={stat.id}
                className={`p-4 bg-surface rounded-xl border transition-colors ${stat.visible ? "border-border" : "border-border/50 opacity-60"}`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-5 space-y-1">
                    <label className="text-xs font-medium text-text-muted">Label (Title)</label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => updateStatField(index, "label", e.target.value)}
                      placeholder="e.g. Experience"
                      className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="md:col-span-4 space-y-1">
                    <label className="text-xs font-medium text-text-muted">Value (Number/Badge)</label>
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) => updateStatField(index, "value", e.target.value)}
                      placeholder="e.g. 6+"
                      className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="md:col-span-3 flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateStatField(index, "visible", !stat.visible)}
                      title={stat.visible ? "Hide Statistic" : "Show Statistic"}
                      className={`p-2 rounded border border-border ${stat.visible ? "text-success hover:bg-success/10" : "text-text-muted hover:bg-surface-elevated"}`}
                    >
                      {stat.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => moveStat(index, "up")}
                      disabled={index === 0}
                      title="Move Up"
                      className="p-2 rounded border border-border text-text-muted hover:text-white hover:bg-surface-elevated disabled:opacity-30"
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveStat(index, "down")}
                      disabled={index === statsList.length - 1}
                      title="Move Down"
                      className="p-2 rounded border border-border text-text-muted hover:text-white hover:bg-surface-elevated disabled:opacity-30"
                    >
                      <ArrowDown size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeStat(index)}
                      title="Delete Statistic"
                      className="p-2 rounded border border-border text-error hover:bg-error/10"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {statsList.length === 0 && (
              <div className="p-6 text-center text-text-muted bg-surface rounded-xl border border-border">
                No statistics configured. Click &quot;Add Statistic&quot; to add one.
              </div>
            )}
          </div>
        </div>

        {/* Links & Contact + Portfolio Photo Optimization */}
        <div className="glass-card p-6 sm:p-8 border border-border">
          <h2 className="text-xl font-bold mb-6 border-b border-border pb-4">Links & Contact</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Github URL</label>
              <input type="text" name="githubUrl" value={formData.githubUrl || ""} onChange={handleChange} className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">LinkedIn URL</label>
              <input type="text" name="linkedinUrl" value={formData.linkedinUrl || ""} onChange={handleChange} className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Email Address</label>
              <input type="email" name="email" value={formData.email || ""} onChange={handleChange} className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" />
            </div>

            <div className="space-y-4 md:col-span-2 p-4 bg-surface rounded-xl border border-border">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-muted">
                  Profile Image <span className="text-xs text-primary">(Auto-optimized on upload for fast loading)</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                  <input type="text" name="profileImage" value={formData.profileImage || ""} onChange={handleChange} className="flex-1 bg-background border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" placeholder="/uploads/..." />
                  <label className="btn-outline cursor-pointer px-4 py-3 shrink-0 flex items-center justify-center">
                    {uploading ? "Optimizing & Uploading..." : "Upload Photo"}
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, "profileImage")} disabled={uploading} />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-muted block">Display Photo Size (Homepage)</label>
                  <select
                    value={photoConfig.size}
                    onChange={(e) => updatePhotoConfig({ size: e.target.value as PhotoConfig["size"] })}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
                  >
                    <option value="small">Compact (Small)</option>
                    <option value="medium">Balanced (Medium)</option>
                    <option value="large">Prominent (Large - Recommended)</option>
                    <option value="xlarge">Extra Large (Showcase)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-muted block">Photo Framing (Crop Position)</label>
                  <select
                    value={photoConfig.position}
                    onChange={(e) => updatePhotoConfig({ position: e.target.value as PhotoConfig["position"] })}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
                  >
                    <option value="top">Face / Top Aligned</option>
                    <option value="center">Center Aligned</option>
                  </select>
                </div>
              </div>

              {formData.profileImage && (
                <div className="mt-2 flex items-center gap-4">
                  <div
                    className={`${
                      photoConfig.size === "small"
                        ? "h-16 w-16"
                        : photoConfig.size === "medium"
                          ? "h-24 w-24"
                          : photoConfig.size === "xlarge"
                            ? "h-40 w-40"
                            : "h-32 w-32"
                    } rounded-full overflow-hidden border-2 border-primary/50 relative shrink-0 transition-all duration-300`}
                  >
                    <img
                      src={formData.profileImage}
                      alt="Profile preview"
                      className={`w-full h-full object-cover ${photoConfig.position === "top" ? "object-top" : "object-center"}`}
                    />
                  </div>
                  <p className="text-xs text-text-muted">Live circle framing preview ({photoConfig.size}, {photoConfig.position}-aligned)</p>
                </div>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-text-muted">Resume/CV (PDF or Word)</label>
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                <input type="text" name="resumeUrl" value={formData.resumeUrl || ""} onChange={handleChange} className="flex-1 bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" placeholder="/uploads/..." />
                <label className="btn-outline cursor-pointer px-4 py-3 shrink-0 flex items-center justify-center">
                  {uploading ? "Uploading..." : "Upload CV"}
                  <input type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={(e) => handleFileUpload(e, "resumeUrl")} disabled={uploading} />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Badges Section */}
        <div className="glass-card p-6 sm:p-8 border border-border">
          <h2 className="text-xl font-bold mb-6 border-b border-border pb-4">Floating Badges (Hero Section)</h2>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
            <p className="text-text-muted text-sm">Customize floating badges around your profile picture. You can add as many as you want!</p>
            <button type="button" onClick={addBadge} className="btn-primary px-4 py-2 text-sm w-fit">Add New Badge</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {parsedBadges.map((badge, index) => (
              <div key={index} className="p-4 bg-surface rounded-xl border border-border space-y-4 relative">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-primary">Badge {index + 1}</h4>
                  <button type="button" onClick={() => removeBadge(index)} className="text-red-500 hover:text-red-400 text-sm flex items-center gap-1">
                    Remove
                  </button>
                </div>

                <div>
                  <label className="text-xs font-semibold text-text-muted block mb-2">Display Type</label>
                  <select
                    value={badge.type || "text"}
                    onChange={(e) => updateBadge(index, "type", e.target.value)}
                    className="w-full bg-background border border-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                  >
                    <option value="text">Text & Icon</option>
                    <option value="image">Custom Image URL</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>

                {badge.type === "text" && (
                  <>
                    <div>
                      <label className="text-xs font-semibold text-text-muted block mb-2">Text Value</label>
                      <input
                        type="text"
                        value={badge.value || ""}
                        onChange={(e) => updateBadge(index, "value", e.target.value)}
                        className="w-full bg-background border border-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-text-muted block mb-2">Icon (Lucide Name)</label>
                      <input
                        type="text"
                        value={badge.icon || ""}
                        onChange={(e) => updateBadge(index, "icon", e.target.value)}
                        placeholder="e.g. Code2, Cloud, Database"
                        className="w-full bg-background border border-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                      />
                    </div>
                  </>
                )}

                {badge.type === "image" && (
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-text-muted block">Image / Icon URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={badge.value || ""}
                        onChange={(e) => updateBadge(index, "value", e.target.value)}
                        placeholder="https://..."
                        className="flex-1 bg-background border border-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                      />
                      <label className="btn-outline cursor-pointer px-3 py-2 text-sm shrink-0 flex items-center justify-center rounded">
                        {uploading ? "..." : "Upload"}
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleBadgeUpload(e, index)} disabled={uploading} />
                      </label>
                    </div>
                    {badge.value && (
                      <div className="mt-2 h-12 w-12 rounded-full overflow-hidden border border-border">
                        <img src={badge.value} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
