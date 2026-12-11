"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { Trash, Edit2, FolderTree, X } from "lucide-react";
import { optimizeImageFile } from "@/lib/imageOptimizer";

export default function AdminSkills() {
  const [activeTab, setActiveTab] = useState<'skills' | 'categories'>('skills');
  const formRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // --- Skills State ---
  const [skills, setSkills] = useState<any[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [savingSkill, setSavingSkill] = useState(false);
  const [isEditingSkill, setIsEditingSkill] = useState(false);
  const [currentSkillId, setCurrentSkillId] = useState<number | null>(null);
  const [skillForm, setSkillForm] = useState({ name: "", level: 80, categoryId: 0, technologies: "", icon: "" });
  const [uploadingIcon, setUploadingIcon] = useState(false);

  // --- Categories State ---
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [isEditingCat, setIsEditingCat] = useState(false);
  const [currentCatId, setCurrentCatId] = useState<number | null>(null);
  const [catForm, setCatForm] = useState({ name: "", order: 0 });

  useEffect(() => {
    fetchCategories();
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const res = await fetch("/api/skills");
      const json = await res.json();
      if (Array.isArray(json)) setSkills(json);
    } catch {
      toast.error("Failed to fetch skills");
    } finally {
      setLoadingSkills(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/skill-categories");
      const json = await res.json();
      if (Array.isArray(json)) {
        setCategories(json);
        if (json.length > 0) {
          setSkillForm(prev => (
            prev.categoryId && json.some((c: any) => c.id === prev.categoryId)
              ? prev
              : { ...prev, categoryId: json[0].id }
          ));
        }
      }
    } catch {
      toast.error("Failed to fetch categories");
    } finally {
      setLoadingCategories(false);
    }
  };

  // --- Icon Upload ---
  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingIcon(true);
    try {
      const optimized = await optimizeImageFile(file, { maxDimension: 256, quality: 0.9 });
      const data = new FormData();
      data.append("file", optimized);

      const res = await fetch("/api/upload", { method: "POST", body: data });
      if (res.ok) {
        const json = await res.json();
        setSkillForm(prev => ({ ...prev, icon: json.url }));
        toast.success("Icon uploaded successfully");
      } else {
        toast.error("Failed to upload icon");
      }
    } catch {
      toast.error("Upload error");
    } finally {
      setUploadingIcon(false);
    }
  };

  // --- Skills CRUD ---
  const handleSkillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = skillForm.name.trim();
    if (!cleanName) {
      toast.warning("Please enter a Skill Name before saving.");
      return;
    }
    if (categories.length === 0) {
      toast.warning("No categories found. Please create a Category first.");
      return;
    }

    const parsedCategoryId = Number(skillForm.categoryId) || categories[0].id;
    const validCategoryId = categories.some(c => c.id === parsedCategoryId) ? parsedCategoryId : categories[0].id;
    const parsedLevel = Number(skillForm.level);
    if (!Number.isFinite(parsedLevel) || parsedLevel < 0 || parsedLevel > 100) {
      toast.warning("Proficiency level must be between 0 and 100.");
      return;
    }

    setSavingSkill(true);
    try {
      const url = isEditingSkill && currentSkillId ? `/api/skills/${currentSkillId}` : "/api/skills";
      const method = isEditingSkill && currentSkillId ? "PUT" : "POST";
      const payload = {
        name: cleanName,
        level: parsedLevel,
        categoryId: validCategoryId,
        technologies: skillForm.technologies,
        icon: skillForm.icon,
      };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(`Skill "${cleanName}" ${isEditingSkill ? "updated" : "added"} successfully!`);
        await fetchSkills();
        resetSkillForm();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || `Failed to ${isEditingSkill ? "update" : "add"} skill.`);
      }
    } catch {
      toast.error("Network error while saving skill.");
    } finally {
      setSavingSkill(false);
    }
  };

  const handleSkillDelete = async (item: any) => {
    if (!confirm(`Delete skill "${item.name}"?`)) return;
    try {
      const res = await fetch(`/api/skills/${item.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success(`Skill "${item.name}" deleted successfully!`);
        if (currentSkillId === item.id) resetSkillForm();
        fetchSkills();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to delete skill.");
      }
    } catch {
      toast.error("Network error while deleting skill.");
    }
  };

  const handleSkillEdit = (item: any) => {
    const fallbackCatId = categories.length > 0 ? categories[0].id : 0;
    const matchedCatId = categories.some(c => c.id === item.categoryId) ? item.categoryId : fallbackCatId;

    setActiveTab('skills');
    setIsEditingSkill(true);
    setCurrentSkillId(item.id);
    setSkillForm({
      name: item.name || "",
      level: typeof item.level === "number" ? item.level : 80,
      categoryId: matchedCatId,
      technologies: item.technologies || "",
      icon: item.icon || "",
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 50);
  };

  const resetSkillForm = () => {
    setIsEditingSkill(false);
    setCurrentSkillId(null);
    setSkillForm({
      name: "",
      level: 80,
      categoryId: categories.length > 0 ? categories[0].id : 0,
      technologies: "",
      icon: "",
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // --- Categories CRUD ---
  const handleCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCat = catForm.name.trim();
    if (!cleanCat) {
      toast.warning("Please enter a Category Name before saving.");
      return;
    }
    const url = isEditingCat && currentCatId ? `/api/skill-categories/${currentCatId}` : "/api/skill-categories";
    const method = isEditingCat && currentCatId ? "PUT" : "POST";
    const payload = { name: cleanCat, order: parseInt(String(catForm.order), 10) || 0 };
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(`Category "${cleanCat}" ${isEditingCat ? "updated" : "added"} successfully!`);
        await fetchCategories();
        await fetchSkills();
        resetCatForm();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to save category.");
      }
    } catch {
      toast.error("Network error while saving category.");
    }
  };

  const handleCatDelete = async (cat: any) => {
    if (!confirm(`Delete category "${cat.name}"? Skills inside it may also be removed.`)) return;
    try {
      const res = await fetch(`/api/skill-categories/${cat.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success(`Category "${cat.name}" deleted successfully!`);
        if (currentCatId === cat.id) resetCatForm();
        await fetchCategories();
        await fetchSkills();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to delete category.");
      }
    } catch {
      toast.error("Network error while deleting category.");
    }
  };

  const handleCatEdit = (item: any) => {
    setIsEditingCat(true);
    setCurrentCatId(item.id);
    setCatForm({ name: item.name, order: item.order ?? 0 });
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 50);
  };

  const resetCatForm = () => {
    setIsEditingCat(false);
    setCurrentCatId(null);
    setCatForm({ name: "", order: 0 });
  };

  if (loadingSkills || loadingCategories) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="animate-fade-in pb-20">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-8 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Manage Skills</h1>
          <p className="text-text-muted mt-1">Add and organize your technical expertise.</p>
        </div>
        <div className="flex bg-surface-elevated rounded-lg p-1 border border-border w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('skills')}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${activeTab === 'skills' ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:text-white'}`}
          >
            Skills
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'categories' ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:text-white'}`}
          >
            <FolderTree size={16}/> Categories
          </button>
        </div>
      </div>

      {activeTab === 'skills' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div ref={formRef} className={`lg:col-span-1 glass-card p-6 h-fit border transition-colors ${isEditingSkill ? 'border-primary ring-1 ring-primary/40' : 'border-border'}`}>
            <h2 className="text-xl font-bold mb-4">{isEditingSkill ? "Edit Skill" : "Add Skill"}</h2>
            <form onSubmit={handleSkillSubmit} noValidate className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm text-text-muted">Custom SVG/Icon</label>
                <div className="flex items-center gap-3">
                  {skillForm.icon && (
                    <div className="relative w-10 h-10 bg-surface rounded flex items-center justify-center border border-border p-1 shrink-0">
                      <img src={skillForm.icon} alt="Icon" className="w-full h-full object-contain" />
                      <button
                        type="button"
                        onClick={() => {
                          setSkillForm(prev => ({ ...prev, icon: "" }));
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        title="Remove Icon"
                        className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-error text-white flex items-center justify-center shadow hover:scale-110 transition-transform"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.svg"
                    onChange={handleIconUpload}
                    disabled={uploadingIcon}
                    className="w-full bg-surface border border-border rounded p-2 text-sm text-text-muted file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:bg-primary file:text-white hover:file:bg-primary/90"
                  />
                </div>
              </div>
              <input type="text" placeholder="Skill Name" className="w-full bg-surface border border-border rounded p-3 text-white" value={skillForm.name} onChange={e => setSkillForm({...skillForm, name: e.target.value})} required />

              <div className="space-y-1">
                <select
                  className="w-full bg-surface border border-border rounded p-3 text-white focus:outline-none focus:border-primary transition-colors"
                  value={skillForm.categoryId}
                  onChange={e => setSkillForm({...skillForm, categoryId: parseInt(e.target.value, 10)})}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                  {categories.length === 0 && <option value={0}>Please add a category first</option>}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-sm text-text-muted">Proficiency: {skillForm.level}%</label>
                <input type="range" min="0" max="100" className="w-full" value={skillForm.level} onChange={e => setSkillForm({...skillForm, level: parseInt(e.target.value, 10)})} />
              </div>

              <div className="flex gap-4">
                <button type="submit" disabled={savingSkill || uploadingIcon} className="btn-primary w-full">
                  {savingSkill ? "Saving..." : isEditingSkill ? "Update" : "Add"}
                </button>
                {isEditingSkill && (
                  <button type="button" onClick={resetSkillForm} className="btn-outline w-full">Cancel</button>
                )}
              </div>
            </form>
          </div>
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skills.map(item => (
                <div
                  key={item.id}
                  className={`glass-card p-6 flex justify-between items-center border transition-colors group hover:border-primary/50 ${currentSkillId === item.id ? 'border-primary bg-primary/5' : 'border-border'}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {item.icon ? (
                        <div className="w-6 h-6 p-0.5 bg-white/5 rounded border border-white/10 flex items-center justify-center shrink-0">
                          <img src={item.icon} alt={item.name} className="w-full h-full object-contain" />
                        </div>
                      ) : null}
                      <h3 className="text-lg font-bold text-white truncate">{item.name}</h3>
                    </div>
                    <p className="text-xs text-text-muted mt-1">{item.category?.name || 'Unknown Category'} • {item.level}%</p>
                    <div className="w-full bg-surface rounded-full h-1.5 mt-3 overflow-hidden">
                      <div className="bg-primary h-1.5 rounded-full" style={{ width: `${item.level}%` }}></div>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4 shrink-0">
                    <button type="button" onClick={() => handleSkillEdit(item)} title="Edit Skill" className="p-2 text-primary hover:bg-primary/10 rounded"><Edit2 size={16}/></button>
                    <button type="button" onClick={() => handleSkillDelete(item)} title="Delete Skill" className="p-2 text-error hover:bg-error/10 rounded"><Trash size={16}/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div ref={formRef} className={`lg:col-span-1 glass-card p-6 h-fit border transition-colors ${isEditingCat ? 'border-primary ring-1 ring-primary/40' : 'border-border'}`}>
            <h2 className="text-xl font-bold mb-4">{isEditingCat ? "Edit Category" : "Add Category"}</h2>
            <form onSubmit={handleCatSubmit} noValidate className="space-y-4">
              <input type="text" placeholder="Category Name (e.g., Frontend)" className="w-full bg-surface border border-border rounded p-3 text-white" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})} required />

              <div className="space-y-1">
                <label className="text-sm text-text-muted">Display Order: {catForm.order}</label>
                <input type="number" placeholder="Order (0 = First)" className="w-full bg-surface border border-border rounded p-3 text-white" value={catForm.order} onChange={e => setCatForm({...catForm, order: parseInt(e.target.value, 10) || 0})} required />
                <p className="text-xs text-text-muted">Lower numbers appear first.</p>
              </div>

              <div className="flex gap-4">
                <button type="submit" className="btn-primary w-full">{isEditingCat ? "Update" : "Add"}</button>
                {isEditingCat && <button type="button" onClick={resetCatForm} className="btn-outline w-full">Cancel</button>}
              </div>
            </form>
          </div>
          <div className="lg:col-span-2">
            <div className="bg-surface-elevated/50 border border-border rounded-xl overflow-hidden">
              <div className="grid grid-cols-12 gap-4 p-4 border-b border-border font-bold text-sm text-text-muted bg-surface/50">
                <div className="col-span-6">Category Name</div>
                <div className="col-span-3 text-center">Order</div>
                <div className="col-span-3 text-right">Actions</div>
              </div>
              <div className="divide-y divide-border">
                {categories.map(cat => (
                  <div key={cat.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-white/5 transition-colors">
                    <div className="col-span-6 font-semibold text-white">{cat.name}</div>
                    <div className="col-span-3 text-center text-text-muted">{cat.order}</div>
                    <div className="col-span-3 flex justify-end gap-2">
                      <button type="button" onClick={() => handleCatEdit(cat)} title="Edit Category" className="p-2 text-primary hover:bg-primary/10 rounded"><Edit2 size={16}/></button>
                      <button type="button" onClick={() => handleCatDelete(cat)} title="Delete Category" className="p-2 text-error hover:bg-error/10 rounded"><Trash size={16}/></button>
                    </div>
                  </div>
                ))}
                {categories.length === 0 && (
                  <div className="p-8 text-center text-text-muted">No categories found. Add one to get started!</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
