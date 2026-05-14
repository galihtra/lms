"use client"

import { useEffect, useState, useMemo } from "react"
import { Plus, Search, Trash2, Loader2, MoreVertical, FileText, Play, Edit2, GripVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { supabase, Training, Material } from "@/lib/supabase"
import { toast } from "sonner"

export default function AdminMaterialsPage() {
  const [trainings, setTrainings] = useState<Training[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTraining, setSelectedTraining] = useState<string>("all")

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Material | null>(null)

  // Form state
  const [form, setForm] = useState({
    training_id: "",
    title: "",
    file_url: "",
    type: "video" as Material["type"],
    order_index: 0,
  })

  const fetchData = async () => {
    const [trainingsRes, materialsRes] = await Promise.all([
      supabase.from('trainings').select('*').order('title'),
      supabase.from('materials').select('*, training:trainings(title, category)').order('training_id').order('order_index', { ascending: true })
    ])
    setTrainings(trainingsRes.data || [])
    setMaterials(materialsRes.data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  // Group materials by training
  const materialsByTraining = useMemo(() => {
    const map = new Map<string, { training: Training; materials: Material[] }>()
    for (const m of materials) {
      const t = trainings.find(t => t.id === m.training_id)
      if (!t) continue
      if (!map.has(m.training_id)) {
        map.set(m.training_id, { training: t, materials: [] })
      }
      map.get(m.training_id)!.materials.push(m)
    }
    return map
  }, [materials, trainings])

  const filteredMaterials = useMemo(() => {
    let filtered = materials
    if (selectedTraining !== "all") {
      filtered = filtered.filter(m => m.training_id === selectedTraining)
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(m =>
        m.title.toLowerCase().includes(q) ||
        (m.training as any)?.title?.toLowerCase().includes(q)
      )
    }
    return filtered
  }, [materials, selectedTraining, searchQuery])

  const openCreateDialog = (trainingId?: string) => {
    setEditingMaterial(null)
    // Get max order index for the training
    const existing = materials.filter(m => m.training_id === (trainingId || ""))
    const maxOrder = existing.length > 0 ? Math.max(...existing.map(m => m.order_index)) + 1 : 1
    setForm({
      training_id: trainingId || "",
      title: "",
      file_url: "",
      type: "video",
      order_index: maxOrder,
    })
    setDialogOpen(true)
  }

  const openEditDialog = (m: Material) => {
    setEditingMaterial(m)
    setForm({
      training_id: m.training_id,
      title: m.title,
      file_url: m.file_url,
      type: m.type,
      order_index: m.order_index,
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return }
    if (!form.training_id) { toast.error("Please select a training"); return }
    if (!form.file_url.trim()) { toast.error("Content URL is required"); return }
    setSaving(true)

    const payload = {
      training_id: form.training_id,
      title: form.title,
      file_url: form.file_url,
      type: form.type,
      order_index: form.order_index,
    }

    if (editingMaterial) {
      const { error } = await supabase.from('materials').update(payload).eq('id', editingMaterial.id)
      if (error) toast.error("Failed: " + error.message)
      else toast.success("Material updated!")
    } else {
      const { error } = await supabase.from('materials').insert(payload)
      if (error) toast.error("Failed: " + error.message)
      else toast.success("Material created!")
    }

    setSaving(false)
    setDialogOpen(false)
    fetchData()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const { error } = await supabase.from('materials').delete().eq('id', deleteTarget.id)
    if (error) toast.error("Failed to delete: " + error.message)
    else toast.success("Material deleted!")
    setDeleteTarget(null)
    fetchData()
  }

  const typeIcon = (type: string) => {
    if (type === 'video') return <Play className="h-4 w-4 text-blue-500" />
    return <FileText className="h-4 w-4 text-amber-500" />
  }

  const typeColor = (type: string) => {
    if (type === 'video') return 'bg-blue-500/10 text-blue-500 border-blue-500/20'
    return 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  }

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">Manage Materials</h1>
          <p className="text-muted-foreground mt-1">Add and manage curriculum content for each training.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search materials..." className="pl-10 bg-card/50 border-border/50" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <Button className="rounded-full shadow-lg shadow-primary/20" onClick={() => openCreateDialog()}>
            <Plus className="mr-2 h-4 w-4" /> Add Material
          </Button>
        </div>
      </div>

      {/* Training Filter */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={selectedTraining === "all" ? "default" : "outline"}
          size="sm"
          className="rounded-full"
          onClick={() => setSelectedTraining("all")}
        >
          All Trainings ({materials.length})
        </Button>
        {trainings.map(t => {
          const count = materials.filter(m => m.training_id === t.id).length
          return (
            <Button
              key={t.id}
              variant={selectedTraining === t.id ? "default" : "outline"}
              size="sm"
              className="rounded-full border-border/50"
              onClick={() => setSelectedTraining(t.id === selectedTraining ? "all" : t.id)}
            >
              {t.title} ({count})
            </Button>
          )
        })}
      </div>

      {/* Materials Table */}
      <Card className="border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden">
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40">
              <tr>
                <th className="px-6 py-4 w-12">#</th>
                <th className="px-6 py-4">Material</th>
                <th className="px-6 py-4 hidden md:table-cell">Training</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4 hidden lg:table-cell">Content URL</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filteredMaterials.map(m => (
                <tr key={m.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4 text-muted-foreground font-mono text-xs">{m.order_index}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center">
                        {typeIcon(m.type)}
                      </div>
                      <span className="font-bold">{m.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground font-medium hidden md:table-cell">
                    {(m as any).training?.title || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={typeColor(m.type)}>{m.type}</Badge>
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    <span className="text-xs text-muted-foreground truncate block max-w-[250px]" title={m.file_url}>
                      {m.file_url ? (m.file_url.includes('youtube') ? '🎬 YouTube Embed' : m.file_url.includes('gview') ? '📄 Google PDF Viewer' : m.file_url.substring(0, 50) + '...') : 'No URL'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                        <MoreVertical className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(m)}>
                          <Edit2 className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeleteTarget(m)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
              {filteredMaterials.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    No materials found. Click &quot;Add Material&quot; to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/50 bg-card/40 backdrop-blur-xl">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-blue-500/10"><Play className="h-5 w-5 text-blue-500" /></div>
              <div>
                <p className="text-2xl font-bold">{materials.filter(m => m.type === 'video').length}</p>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Video Materials</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/40 backdrop-blur-xl">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-amber-500/10"><FileText className="h-5 w-5 text-amber-500" /></div>
              <div>
                <p className="text-2xl font-bold">{materials.filter(m => m.type !== 'video').length}</p>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">PDF / Documents</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/40 backdrop-blur-xl">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-green-500/10"><GripVertical className="h-5 w-5 text-green-500" /></div>
              <div>
                <p className="text-2xl font-bold">{trainings.length}</p>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Total Trainings</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingMaterial ? 'Edit Material' : 'Add Material'}</DialogTitle>
            <DialogDescription>
              {editingMaterial ? 'Update the material details.' : 'Add a new curriculum material to a training.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Training *</Label>
              <Select value={form.training_id} onValueChange={v => setForm(f => ({ ...f, training_id: v }))}>
                <SelectTrigger className="bg-background/50"><SelectValue placeholder="Select training" /></SelectTrigger>
                <SelectContent>
                  {trainings.map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Introduction to React Hooks" className="bg-background/50" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v as Material["type"] }))}>
                  <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="pdf">PDF / Document</SelectItem>
                    <SelectItem value="article">Article</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Order Index</Label>
                <Input type="number" value={form.order_index} onChange={e => setForm(f => ({ ...f, order_index: parseInt(e.target.value) || 0 }))} className="bg-background/50" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Content URL *</Label>
              <Input value={form.file_url} onChange={e => setForm(f => ({ ...f, file_url: e.target.value }))} placeholder={form.type === 'video' ? 'https://www.youtube.com/embed/...' : 'https://docs.google.com/gview?url=...'} className="bg-background/50" />
              <p className="text-xs text-muted-foreground">
                {form.type === 'video' 
                  ? 'Use YouTube embed URL format: https://www.youtube.com/embed/VIDEO_ID' 
                  : 'Use Google Docs viewer for PDFs: https://docs.google.com/gview?url=PDF_URL&embedded=true'}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingMaterial ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Material?</DialogTitle>
            <DialogDescription>
              This will permanently delete &quot;{deleteTarget?.title}&quot;. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
