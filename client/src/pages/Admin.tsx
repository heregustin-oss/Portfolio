import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { getAdminToken, setAdminToken, clearAdminToken } from "@/lib/api";
import {
  Trash2, User, FileText, Briefcase, Code, Image as ImageIcon,
  Home, GraduationCap, Building, LogOut, Plus, Pencil, Check, X as XIcon,
} from "lucide-react";
import { useLocation } from "wouter";
import ThemeToggle from "@/components/ThemeToggle";
import type { Profile, HeroImage, Skill, Article, Project, Education, Experience } from "@shared/schema";

// ─────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────
function adminFetch(url: string, options: RequestInit = {}) {
  const token = getAdminToken();
  return fetch(url, {
    ...options,
    headers: { ...(options.headers || {}), "x-admin-token": token || "" },
  });
}

// ─────────────────────────────────────────────────────
// Login Screen
// ─────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setAdminToken(data.token);
      onLogin();
    } else {
      setError("Invalid password. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="absolute top-4 right-4"><ThemeToggle /></div>
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Admin Panel</CardTitle>
          <CardDescription>Enter your admin password to manage your portfolio</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password" data-testid="input-admin-password" />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading} data-testid="button-login">
              {loading ? "Logging in…" : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────────────
// Profile Tab
// ─────────────────────────────────────────────────────
function ProfileTab() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: profile } = useQuery<Profile>({ queryKey: ["/api/profile"] });
  const [form, setForm] = useState<Record<string, string>>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");

  const saveMutation = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      const merged = { ...profile, ...form };
      Object.entries(merged).forEach(([k, v]) => {
        if (v != null && k !== "id" && k !== "updatedAt" && k !== "profilePhotoUrl") fd.append(k, String(v));
      });
      if (photoFile) fd.append("profilePhoto", photoFile);
      const res = await adminFetch("/api/profile", { method: "PUT", body: fd });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/profile"] });
      setForm({}); setPhotoFile(null);
      toast({ title: "Profile saved!" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const field = (key: string) => ({
    value: form[key] ?? (profile as any)?.[key] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Information</CardTitle>
        <CardDescription>Your personal info, contact links, and profile photo</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-6">
          <Avatar className="h-20 w-20">
            {(photoPreview || profile?.profilePhotoUrl) && <AvatarImage src={photoPreview || profile?.profilePhotoUrl!} />}
            <AvatarFallback className="text-2xl">{(profile?.name || "?")[0]}</AvatarFallback>
          </Avatar>
          <div className="space-y-2">
            <Label>Profile Photo</Label>
            <Input type="file" accept="image/*" data-testid="input-profile-photo"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) { setPhotoFile(f); setPhotoPreview(URL.createObjectURL(f)); }
              }} />
            <p className="text-xs text-muted-foreground">Recommended: square image, at least 300×300 px</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { key: "name", label: "Full Name", placeholder: "Mohit Sharma" },
            { key: "email", label: "Email", placeholder: "you@email.com" },
            { key: "phone", label: "Phone", placeholder: "+91 98765 43210" },
            { key: "github", label: "GitHub URL", placeholder: "https://github.com/username" },
            { key: "linkedin", label: "LinkedIn URL", placeholder: "https://linkedin.com/in/username" },
            { key: "twitter", label: "Twitter / X URL", placeholder: "https://twitter.com/username" },
          ].map(({ key, label, placeholder }) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={key}>{label}</Label>
              <Input id={key} placeholder={placeholder} {...field(key)} data-testid={`input-${key}`} />
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <Label htmlFor="intro">Introduction / Bio</Label>
          <Textarea id="intro" rows={4} placeholder="Write a brief introduction about yourself"
            {...field("intro")} data-testid="input-intro" />
        </div>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-profile">
          {saveMutation.isPending ? "Saving…" : "Save Profile"}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────
// Hero Images Tab
// ─────────────────────────────────────────────────────
function HeroImagesTab() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: images = [] } = useQuery<HeroImage[]>({ queryKey: ["/api/hero-images"] });
  const [files, setFiles] = useState<FileList | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!files || files.length === 0) throw new Error("Select at least one image");
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("images", f));
      const res = await adminFetch("/api/hero-images", { method: "POST", body: fd });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/hero-images"] }); setFiles(null); toast({ title: "Images uploaded!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await adminFetch(`/api/hero-images/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/hero-images"] }); toast({ title: "Image deleted" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hero Section Images</CardTitle>
        <CardDescription>Upload 9:16 portrait images — they auto-transition in the hero section</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-2">
            <Label>Select Images (9:16 ratio recommended)</Label>
            <Input type="file" accept="image/*" multiple data-testid="input-hero-image"
              onChange={(e) => setFiles(e.target.files)} />
          </div>
          <Button onClick={() => uploadMutation.mutate()} disabled={!files || uploadMutation.isPending} data-testid="button-upload-hero">
            {uploadMutation.isPending ? "Uploading…" : <><Plus className="w-4 h-4 mr-2" />Upload</>}
          </Button>
        </div>

        {images.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No hero images yet. Upload some above.</p>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {images.map((img, i) => (
            <div key={img.id} className="relative aspect-[9/16] rounded-lg overflow-hidden group" data-testid={`hero-image-${img.id}`}>
              <img src={img.imageUrl} alt={img.altText || `Hero ${i + 1}`} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button size="icon" variant="destructive" onClick={() => deleteMutation.mutate(img.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <Badge className="absolute top-2 left-2" variant="secondary">#{i + 1}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────
// Experience Tab — full CRUD + inline edit
// ─────────────────────────────────────────────────────
function ExperienceTab() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: experiences = [] } = useQuery<Experience[]>({ queryKey: ["/api/experience"] });
  const emptyForm = { position: "", company: "", location: "", startDate: "", endDate: "", description: "" };
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await adminFetch("/api/experience", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/experience"] }); setForm(emptyForm); toast({ title: "Experience added!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyForm }) => {
      const res = await adminFetch(`/api/experience/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/experience"] }); setEditingId(null); toast({ title: "Updated!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await adminFetch(`/api/experience/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/experience"] }); toast({ title: "Deleted" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const startEdit = (exp: Experience) => {
    setEditingId(exp.id);
    setEditForm({
      position: exp.position, company: exp.company, location: exp.location || "",
      startDate: exp.startDate, endDate: exp.endDate || "", description: exp.description,
    });
  };

  const FormFields = ({ values, setValues }: { values: typeof emptyForm; setValues: (v: typeof emptyForm) => void }) => (
    <>
      <div className="grid md:grid-cols-2 gap-3">
        {([
          { key: "position", label: "Position", placeholder: "Senior Developer" },
          { key: "company", label: "Company", placeholder: "Tech Company" },
          { key: "location", label: "Location", placeholder: "San Francisco, CA" },
          { key: "startDate", label: "Start Date", placeholder: "Jan 2022" },
          { key: "endDate", label: "End Date (blank = current)", placeholder: "Dec 2023" },
        ] as const).map(({ key, label, placeholder }) => (
          <div key={key} className="space-y-1">
            <Label className="text-xs">{label}</Label>
            <Input placeholder={placeholder} value={(values as any)[key]}
              onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
          </div>
        ))}
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Description (use new lines for bullet points)</Label>
        <Textarea rows={4} placeholder="Describe your role and achievements…"
          value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} />
      </div>
    </>
  );

  return (
    <div className="space-y-4">
      {/* Add new */}
      <Card>
        <CardHeader><CardTitle className="text-base">Add New Experience</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <FormFields values={form} setValues={setForm} />
          <Button onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending || !form.position || !form.company || !form.startDate}
            data-testid="button-add-experience">
            {createMutation.isPending ? "Adding…" : <><Plus className="w-4 h-4 mr-2" />Add Experience</>}
          </Button>
        </CardContent>
      </Card>

      {/* List */}
      {experiences.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Work History</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {experiences.map((exp) => (
              <div key={exp.id} className="border border-border rounded-md p-4 space-y-3" data-testid={`experience-item-${exp.id}`}>
                {editingId === exp.id ? (
                  <>
                    <FormFields values={editForm} setValues={setEditForm} />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => updateMutation.mutate({ id: exp.id, data: editForm })}
                        disabled={updateMutation.isPending}>
                        <Check className="w-3 h-3 mr-1" />{updateMutation.isPending ? "Saving…" : "Save"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        <XIcon className="w-3 h-3 mr-1" />Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{exp.position}</p>
                      <p className="text-sm text-primary">{exp.company}{exp.location ? ` · ${exp.location}` : ""}</p>
                      <p className="text-xs text-muted-foreground">{exp.startDate} – {exp.endDate || "Present"}</p>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{exp.description}</p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button size="icon" variant="ghost" onClick={() => startEdit(exp)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(exp.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────
// Education Tab — full CRUD + inline edit
// ─────────────────────────────────────────────────────
function EducationTab() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: educationList = [] } = useQuery<Education[]>({ queryKey: ["/api/education"] });
  const emptyForm = { degree: "", field: "", institution: "", startDate: "", endDate: "", description: "" };
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await adminFetch("/api/education", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/education"] }); setForm(emptyForm); toast({ title: "Education added!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyForm }) => {
      const res = await adminFetch(`/api/education/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/education"] }); setEditingId(null); toast({ title: "Updated!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await adminFetch(`/api/education/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/education"] }); toast({ title: "Deleted" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const startEdit = (edu: Education) => {
    setEditingId(edu.id);
    setEditForm({
      degree: edu.degree, field: edu.field, institution: edu.institution,
      startDate: edu.startDate, endDate: edu.endDate || "", description: edu.description || "",
    });
  };

  const FormFields = ({ values, setValues }: { values: typeof emptyForm; setValues: (v: typeof emptyForm) => void }) => (
    <>
      <div className="grid md:grid-cols-2 gap-3">
        {([
          { key: "degree", label: "Degree", placeholder: "Bachelor of Science" },
          { key: "field", label: "Field of Study", placeholder: "Computer Science" },
          { key: "institution", label: "Institution", placeholder: "Stanford University" },
          { key: "startDate", label: "Start Date", placeholder: "2016" },
          { key: "endDate", label: "End Date (blank = ongoing)", placeholder: "2020" },
        ] as const).map(({ key, label, placeholder }) => (
          <div key={key} className="space-y-1">
            <Label className="text-xs">{label}</Label>
            <Input placeholder={placeholder} value={(values as any)[key]}
              onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
          </div>
        ))}
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Description (optional)</Label>
        <Textarea rows={3} placeholder="Awards, GPA, activities…"
          value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} />
      </div>
    </>
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Add New Education</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <FormFields values={form} setValues={setForm} />
          <Button onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending || !form.degree || !form.institution || !form.startDate}
            data-testid="button-add-education">
            {createMutation.isPending ? "Adding…" : <><Plus className="w-4 h-4 mr-2" />Add Education</>}
          </Button>
        </CardContent>
      </Card>

      {educationList.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Academic Background</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {educationList.map((edu) => (
              <div key={edu.id} className="border border-border rounded-md p-4 space-y-3" data-testid={`education-item-${edu.id}`}>
                {editingId === edu.id ? (
                  <>
                    <FormFields values={editForm} setValues={setEditForm} />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => updateMutation.mutate({ id: edu.id, data: editForm })}
                        disabled={updateMutation.isPending}>
                        <Check className="w-3 h-3 mr-1" />{updateMutation.isPending ? "Saving…" : "Save"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        <XIcon className="w-3 h-3 mr-1" />Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{edu.degree} in {edu.field}</p>
                      <p className="text-sm text-primary">{edu.institution}</p>
                      <p className="text-xs text-muted-foreground">{edu.startDate} – {edu.endDate || "Present"}</p>
                      {edu.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{edu.description}</p>}
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button size="icon" variant="ghost" onClick={() => startEdit(edu)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(edu.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────
// Skills Tab — full CRUD + inline edit
// ─────────────────────────────────────────────────────
function SkillsTab() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: skills = [] } = useQuery<Skill[]>({ queryKey: ["/api/skills"] });
  const [form, setForm] = useState({ name: "", category: "", proficiency: "80" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", category: "", proficiency: "80" });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await adminFetch("/api/skills", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, proficiency: parseInt(form.proficiency) }),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/skills"] }); setForm({ name: "", category: "", proficiency: "80" }); toast({ title: "Skill added!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof editForm }) => {
      const res = await adminFetch(`/api/skills/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, proficiency: parseInt(data.proficiency) }),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/skills"] }); setEditingId(null); toast({ title: "Updated!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await adminFetch(`/api/skills/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/skills"] }); toast({ title: "Deleted" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const grouped = skills.reduce((acc: Record<string, Skill[]>, s) => {
    acc[s.category] = [...(acc[s.category] || []), s];
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Add Skill</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Skill Name</Label>
              <Input placeholder="React" value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} data-testid="input-skill-name" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input placeholder="Frontend" value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} data-testid="input-skill-category" />
            </div>
            <div className="space-y-2">
              <Label>Proficiency (0–100)</Label>
              <Input type="number" min="0" max="100" placeholder="80" value={form.proficiency}
                onChange={(e) => setForm((f) => ({ ...f, proficiency: e.target.value }))} data-testid="input-skill-proficiency" />
            </div>
          </div>
          <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending || !form.name || !form.category}
            data-testid="button-add-skill">
            {createMutation.isPending ? "Adding…" : <><Plus className="w-4 h-4 mr-2" />Add Skill</>}
          </Button>
        </CardContent>
      </Card>

      {Object.entries(grouped).map(([cat, catSkills]) => (
        <Card key={cat}>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{cat}</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {catSkills.map((skill) => (
              <div key={skill.id} className="flex items-center gap-3 p-2 border border-border rounded-md" data-testid={`skill-item-${skill.id}`}>
                {editingId === skill.id ? (
                  <div className="flex flex-1 items-center gap-2 flex-wrap">
                    <Input className="w-32" value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
                    <Input className="w-28" value={editForm.category} onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))} />
                    <Input className="w-20" type="number" value={editForm.proficiency} onChange={(e) => setEditForm((f) => ({ ...f, proficiency: e.target.value }))} />
                    <Button size="sm" onClick={() => updateMutation.mutate({ id: skill.id, data: editForm })}>
                      <Check className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                      <XIcon className="w-3 h-3" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 flex items-center gap-3">
                      <span className="font-medium text-sm">{skill.name}</span>
                      <div className="flex-1 bg-muted rounded-full h-1.5 max-w-24">
                        <div className="bg-primary h-1.5 rounded-full" style={{ width: `${skill.proficiency}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground w-8">{skill.proficiency}%</span>
                    </div>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-7 w-7"
                        onClick={() => { setEditingId(skill.id); setEditForm({ name: skill.name, category: skill.category, proficiency: String(skill.proficiency) }); }}>
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => deleteMutation.mutate(skill.id)}>
                        <Trash2 className="w-3 h-3 text-destructive" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────
// Articles Tab
// ─────────────────────────────────────────────────────
function ArticlesTab() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: articles = [] } = useQuery<Article[]>({ queryKey: ["/api/articles"] });
  const emptyForm = { title: "", excerpt: "", content: "", readTime: "5" };
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState<FileList | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editFiles, setEditFiles] = useState<FileList | null>(null);

  const createMutation = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (files) Array.from(files).forEach((f) => fd.append("images", f));
      const res = await adminFetch("/api/articles", { method: "POST", body: fd });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/articles"] }); setForm(emptyForm); setFiles(null); toast({ title: "Article created!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const fd = new FormData();
      Object.entries(editForm).forEach(([k, v]) => fd.append(k, v));
      if (editFiles) Array.from(editFiles).forEach((f) => fd.append("images", f));
      const res = await adminFetch(`/api/articles/${id}`, { method: "PUT", body: fd });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/articles"] }); setEditingId(null); toast({ title: "Updated!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await adminFetch(`/api/articles/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/articles"] }); toast({ title: "Deleted" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const startEdit = (a: Article) => {
    setEditingId(a.id);
    setEditForm({ title: a.title, excerpt: a.excerpt, content: a.content, readTime: String(a.readTime) });
  };

  const ArticleForm = ({ values, setValues, onFile }: { values: typeof emptyForm; setValues: (v: typeof emptyForm) => void; onFile: (f: FileList | null) => void }) => (
    <div className="space-y-4">
      <div className="space-y-2"><Label>Title</Label>
        <Input placeholder="Article title" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} />
      </div>
      <div className="space-y-2"><Label>Excerpt</Label>
        <Textarea rows={2} placeholder="Short description" value={values.excerpt} onChange={(e) => setValues({ ...values, excerpt: e.target.value })} />
      </div>
      <div className="space-y-2"><Label>Content</Label>
        <Textarea rows={7} placeholder="Article content" value={values.content} onChange={(e) => setValues({ ...values, content: e.target.value })} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2"><Label>Read Time (min)</Label>
          <Input type="number" value={values.readTime} onChange={(e) => setValues({ ...values, readTime: e.target.value })} />
        </div>
        <div className="space-y-2"><Label>Images (first = featured)</Label>
          <Input type="file" accept="image/*" multiple onChange={(e) => onFile(e.target.files)} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Create Article</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <ArticleForm values={form} setValues={setForm} onFile={setFiles} />
          <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending || !form.title || !form.content}
            data-testid="button-create-article">
            {createMutation.isPending ? "Creating…" : <><Plus className="w-4 h-4 mr-2" />Create Article</>}
          </Button>
        </CardContent>
      </Card>

      {articles.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Published Articles</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {articles.map((article) => (
              <div key={article.id} className="border border-border rounded-md p-4 space-y-3" data-testid={`article-item-${article.id}`}>
                {editingId === article.id ? (
                  <>
                    <ArticleForm values={editForm} setValues={setEditForm} onFile={setEditFiles} />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => updateMutation.mutate({ id: article.id })} disabled={updateMutation.isPending}>
                        <Check className="w-3 h-3 mr-1" />{updateMutation.isPending ? "Saving…" : "Save"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        <XIcon className="w-3 h-3 mr-1" />Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      {article.featuredImageUrl && (
                        <img src={article.featuredImageUrl} alt={article.title} className="w-16 h-10 rounded object-cover flex-shrink-0" />
                      )}
                      <div>
                        <p className="font-semibold">{article.title}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">{article.excerpt}</p>
                        <p className="text-xs text-muted-foreground">{article.readTime} min read</p>
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button size="icon" variant="ghost" onClick={() => startEdit(article)}><Pencil className="w-4 h-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(article.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────
// Projects Tab — full CRUD + inline edit + image mgmt
// ─────────────────────────────────────────────────────
function ProjectsTab() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: projects = [] } = useQuery<any[]>({ queryKey: ["/api/projects"] });
  const emptyForm = { title: "", description: "", techStack: "", liveUrl: "", githubUrl: "" };
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState<FileList | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editFiles, setEditFiles] = useState<FileList | null>(null);

  const createMutation = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (files) Array.from(files).forEach((f) => fd.append("images", f));
      const res = await adminFetch("/api/projects", { method: "POST", body: fd });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/projects"] }); setForm(emptyForm); setFiles(null); toast({ title: "Project created!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const fd = new FormData();
      Object.entries(editForm).forEach(([k, v]) => fd.append(k, v));
      if (editFiles) Array.from(editFiles).forEach((f) => fd.append("images", f));
      const res = await adminFetch(`/api/projects/${id}`, { method: "PUT", body: fd });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/projects"] }); setEditingId(null); toast({ title: "Updated!" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await adminFetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/projects"] }); toast({ title: "Deleted" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteImageMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await adminFetch(`/api/project-images/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/projects"] }); toast({ title: "Image removed" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const startEdit = (p: any) => {
    setEditingId(p.id);
    setEditForm({
      title: p.title, description: p.description,
      techStack: p.techStack?.join(", ") || "",
      liveUrl: p.liveUrl || "", githubUrl: p.githubUrl || "",
    });
  };

  const ProjectForm = ({ values, setValues, onFile }: { values: typeof emptyForm; setValues: (v: typeof emptyForm) => void; onFile: (f: FileList | null) => void }) => (
    <div className="space-y-4">
      <div className="space-y-2"><Label>Title</Label>
        <Input placeholder="E-Commerce Platform" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} />
      </div>
      <div className="space-y-2"><Label>Description</Label>
        <Textarea rows={3} placeholder="Describe the project…" value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2"><Label>Tech Stack (comma-separated)</Label>
          <Input placeholder="React, Node.js, PostgreSQL" value={values.techStack} onChange={(e) => setValues({ ...values, techStack: e.target.value })} />
        </div>
        <div className="space-y-2"><Label>Images (multiple)</Label>
          <Input type="file" accept="image/*" multiple onChange={(e) => onFile(e.target.files)} />
        </div>
        <div className="space-y-2"><Label>Live URL</Label>
          <Input placeholder="https://example.com" value={values.liveUrl} onChange={(e) => setValues({ ...values, liveUrl: e.target.value })} />
        </div>
        <div className="space-y-2"><Label>GitHub URL</Label>
          <Input placeholder="https://github.com/user/repo" value={values.githubUrl} onChange={(e) => setValues({ ...values, githubUrl: e.target.value })} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Add Project</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <ProjectForm values={form} setValues={setForm} onFile={setFiles} />
          <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending || !form.title || !form.description}
            data-testid="button-create-project">
            {createMutation.isPending ? "Creating…" : <><Plus className="w-4 h-4 mr-2" />Create Project</>}
          </Button>
        </CardContent>
      </Card>

      {projects.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Projects</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {projects.map((project) => (
              <div key={project.id} className="border border-border rounded-md p-4 space-y-3" data-testid={`project-item-${project.id}`}>
                {editingId === project.id ? (
                  <>
                    <ProjectForm values={editForm} setValues={setEditForm} onFile={setEditFiles} />
                    {/* Existing images */}
                    {project.images?.length > 0 && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">Current images (click to remove)</p>
                        <div className="flex flex-wrap gap-2">
                          {project.images.map((img: any) => (
                            <div key={img.id} className="relative group w-16 h-12">
                              <img src={img.imageUrl} className="w-full h-full object-cover rounded" />
                              <button
                                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded"
                                onClick={() => deleteImageMutation.mutate(img.id)}
                              >
                                <Trash2 className="w-3 h-3 text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => updateMutation.mutate({ id: project.id })} disabled={updateMutation.isPending}>
                        <Check className="w-3 h-3 mr-1" />{updateMutation.isPending ? "Saving…" : "Save"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        <XIcon className="w-3 h-3 mr-1" />Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      {project.images?.[0] && (
                        <img src={project.images[0].imageUrl} alt={project.title} className="w-20 h-14 rounded object-cover flex-shrink-0" />
                      )}
                      <div>
                        <p className="font-semibold">{project.title}</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {project.techStack?.slice(0, 4).map((t: string) => (
                            <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                          ))}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{project.description}</p>
                        <div className="flex gap-3 mt-1">
                          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">Live Demo</a>}
                          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">GitHub</a>}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button size="icon" variant="ghost" onClick={() => startEdit(project)}><Pencil className="w-4 h-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(project.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────
// Main Admin Component
// ─────────────────────────────────────────────────────
export default function Admin() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("profile");
  const [authenticated, setAuthenticated] = useState(!!getAdminToken());

  const handleLogout = () => { clearAdminToken(); setAuthenticated(false); };

  if (!authenticated) return <LoginScreen onLogin={() => setAuthenticated(true)} />;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl font-bold" data-testid="heading-admin">Portfolio Admin</h1>
              <p className="text-xs text-muted-foreground">Manage all your portfolio content</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setLocation("/")} data-testid="button-view-portfolio">
                <Home className="w-4 h-4 mr-2" />View Site
              </Button>
              <ThemeToggle />
              <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 md:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 md:grid-cols-7 mb-8 h-auto" data-testid="tabs-admin">
            {[
              { value: "profile", icon: User, label: "Profile" },
              { value: "hero", icon: ImageIcon, label: "Hero" },
              { value: "experience", icon: Building, label: "Experience" },
              { value: "education", icon: GraduationCap, label: "Education" },
              { value: "articles", icon: FileText, label: "Articles" },
              { value: "skills", icon: Code, label: "Skills" },
              { value: "projects", icon: Briefcase, label: "Projects" },
            ].map(({ value, icon: Icon, label }) => (
              <TabsTrigger key={value} value={value} className="flex flex-col md:flex-row items-center gap-1 py-2" data-testid={`tab-${value}`}>
                <Icon className="w-4 h-4" />
                <span className="text-xs md:text-sm">{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="profile"><ProfileTab /></TabsContent>
          <TabsContent value="hero"><HeroImagesTab /></TabsContent>
          <TabsContent value="experience"><ExperienceTab /></TabsContent>
          <TabsContent value="education"><EducationTab /></TabsContent>
          <TabsContent value="articles"><ArticlesTab /></TabsContent>
          <TabsContent value="skills"><SkillsTab /></TabsContent>
          <TabsContent value="projects"><ProjectsTab /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
