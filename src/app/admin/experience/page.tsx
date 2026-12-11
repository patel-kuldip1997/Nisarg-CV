"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { Trash, Edit2, ArrowUp, ArrowDown } from "lucide-react";

export default function AdminExperience() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [reordering, setReordering] = useState(false);
  const formRef = useRef<HTMLDivElement | null>(null);
  const [formData, setFormData] = useState({ company: "", position: "", startDate: "", endDate: "", description: "", technologies: "" });

  useEffect(() => { fetchExperience(); }, []);

  const fetchExperience = async () => {
    try {
      const res = await fetch("/api/experience");
      const json = await res.json();
      if (Array.isArray(json)) setData(json);
    } catch {
      toast.error("Failed to load experience");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.company.trim()) {
      toast.warning("Please enter the Company name.");
      return;
    }
    if (!formData.position.trim()) {
      toast.warning("Please enter your Job Position / Role.");
      return;
    }
    if (!formData.startDate.trim() || !formData.endDate.trim()) {
      toast.warning("Both Start Date and End Date are required.");
      return;
    }
    try {
      const url = isEditing ? `/api/experience/${currentId}` : "/api/experience";
      const method = isEditing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          company: formData.company.trim(),
          position: formData.position.trim(),
          startDate: formData.startDate.trim(),
          endDate: formData.endDate.trim(),
        }),
      });
      if (res.ok) {
        toast.success(`Experience at "${formData.company.trim()}" ${isEditing ? "updated" : "added"} successfully!`);
        fetchExperience();
        resetForm();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to save experience.");
      }
    } catch {
      toast.error("Network error while saving experience.");
    }
  };

  const handleDelete = async (item: any) => {
    if (!confirm(`Delete experience "${item.position} at ${item.company}"?`)) return;
    try {
      const res = await fetch(`/api/experience/${item.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success(`Experience "${item.position}" deleted successfully!`);
        if (currentId === item.id) resetForm();
        fetchExperience();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to delete experience.");
      }
    } catch {
      toast.error("Network error while deleting experience.");
    }
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    if (reordering) return;
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= data.length) return;

    const previous = [...data];
    const reordered = [...data];
    [reordered[index], reordered[swapIndex]] = [reordered[swapIndex], reordered[index]];
    setData(reordered);
    setReordering(true);

    try {
      const res = await fetch("/api/experience", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((item) => item.id) }),
      });
      if (res.ok) {
        const updated = await res.json();
        if (Array.isArray(updated)) setData(updated);
        toast.success("Experience order updated");
      } else {
        setData(previous);
        toast.error("Failed to update order");
      }
    } catch {
      setData(previous);
      toast.error("Failed to update order");
    } finally {
      setReordering(false);
    }
  };

  const handleEdit = (item: any) => {
    setIsEditing(true);
    setCurrentId(item.id);
    setFormData({
      company: item.company || "",
      position: item.position || "",
      startDate: item.startDate || "",
      endDate: item.endDate || "",
      description: item.description || "",
      technologies: item.technologies || "",
    });
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 50);
  };

  const resetForm = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({ company: "", position: "", startDate: "", endDate: "", description: "", technologies: "" });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="animate-fade-in pb-20">
      <h1 className="text-3xl font-bold text-white mb-8">Manage Experience</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div ref={formRef} className={`lg:col-span-1 glass-card p-6 h-fit border transition-colors ${isEditing ? 'border-primary ring-1 ring-primary/40' : 'border-border'}`}>
          <h2 className="text-xl font-bold mb-4">{isEditing ? "Edit Experience" : "Add Experience"}</h2>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <input type="text" placeholder="Company" className="w-full bg-surface border border-border rounded p-3 text-white" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} required />
            <input type="text" placeholder="Position" className="w-full bg-surface border border-border rounded p-3 text-white" value={formData.position} onChange={e => setFormData({...formData, position: e.target.value})} required />
            <div className="flex gap-4">
              <input type="text" placeholder="Start Date" className="w-full bg-surface border border-border rounded p-3 text-white" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} required />
              <input type="text" placeholder="End Date" className="w-full bg-surface border border-border rounded p-3 text-white" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} required />
            </div>
            <textarea placeholder="Description" rows={3} className="w-full bg-surface border border-border rounded p-3 text-white" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
            <input type="text" placeholder="Technologies (comma separated)" className="w-full bg-surface border border-border rounded p-3 text-white" value={formData.technologies} onChange={e => setFormData({...formData, technologies: e.target.value})} />
            <div className="flex gap-4">
              <button type="submit" className="btn-primary w-full">{isEditing ? "Update" : "Add"}</button>
              {isEditing && <button type="button" onClick={resetForm} className="btn-outline w-full">Cancel</button>}
            </div>
          </form>
        </div>
        <div className="lg:col-span-2 space-y-4">
          {data.map((item, index) => (
            <div key={item.id} className={`glass-card p-6 flex justify-between items-start gap-4 border transition-colors group ${currentId === item.id ? 'border-primary bg-primary/5' : 'border-border'}`}>
              <div className="min-w-0">
                <h3 className="text-xl font-bold text-white">{item.position}</h3>
                <p className="text-primary">{item.company}</p>
                <p className="text-sm text-text-muted whitespace-nowrap">{item.startDate} - {item.endDate}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(index, "up")}
                  disabled={index === 0 || reordering}
                  title="Move Up"
                  className="p-2 text-text-muted hover:text-white hover:bg-surface-elevated rounded disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ArrowUp size={18}/>
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(index, "down")}
                  disabled={index === data.length - 1 || reordering}
                  title="Move Down"
                  className="p-2 text-text-muted hover:text-white hover:bg-surface-elevated rounded disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ArrowDown size={18}/>
                </button>
                <button type="button" onClick={() => handleEdit(item)} title="Edit Experience" className="p-2 text-primary hover:bg-primary/10 rounded"><Edit2 size={18}/></button>
                <button type="button" onClick={() => handleDelete(item)} title="Delete Experience" className="p-2 text-error hover:bg-error/10 rounded"><Trash size={18}/></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
