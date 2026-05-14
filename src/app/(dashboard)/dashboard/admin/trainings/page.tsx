"use client"

import { useEffect, useState } from "react"
import { Plus, Search, Edit2, Trash2, Eye, Loader2, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { supabase, Training } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth-store"
import { toast } from "sonner"
import Link from "next/link"

export default function AdminTrainingsPage() {
  const { profile } = useAuthStore()
  const [trainings, setTrainings] = useState<Training[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTraining, setEditingTraining] = useState<Training | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // Form state
  const [form, setForm] = useState({
    title: "",
    description: "",
    thumbnail_url: "",
    category: "",
    tags: "",
    status: "draft" as Training['status']
  })

  const fetchTrainings = async () => {
    const { data } = await supabase
      .from('trainings')
      .select('*')
      .order('created_at', { ascending: false })
    setTrainings(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchTrainings() }, [])

  const openCreateDialog = () => {
    setEditingTraining(null)
    setForm({ title: "", description: "", thumbnail_url: "", category: "", tags: "", status: "draft" })
    setDialogOpen(true)
  }

  const openEditDialog = (t: Training) => {
    setEditingTraining(t)
    setForm({
      title: t.title,
      description: t.description || "",
      thumbnail_url: t.thumbnail_url || "",
      category: t.category || "",
      tags: (t.tags || []).join(", "),
      status: t.status
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error("Title is required")
      return
    }
    setSaving(true)

    const payload = {
      title: form.title,
      description: form.description || null,
      thumbnail_url: form.thumbnail_url || null,
      category: form.category || null,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : null,
      status: form.status,
      created_by: profile?.id || null,
      updated_at: new Date().toISOString()
    }

    if (editingTraining) {
      const { error } = await supabase.from('trainings').update(payload).eq('id', editingTraining.id)
      if (error) toast.error("Failed: " + error.message)
      else toast.success("Training updated!")
    } else {
      const { error } = await supabase.from('trainings').insert(payload)
      if (error) toast.error("Failed: " + error.message)
      else toast.success("Training created!")
    }

    setSaving(false)
    setDialogOpen(false)
    fetchTrainings()
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const { error } = await supabase.from('trainings').delete().eq('id', deleteId)
    if (error) toast.error("Failed to delete: " + error.message)
    else toast.success("Training deleted!")
    setDeleteId(null)
    fetchTrainings()
  }

  const filtered = trainings.filter(t =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (t.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const statusColor = (s: string) => {
    switch (s) {
      case 'published': return 'bg-green-500/10 text-green-500 border-green-500/20'
      case 'draft': return 'bg-amber-500/10 text-amber-500 border-amber-500/20'
      case 'archived': return 'bg-gray-500/10 text-gray-500 border-gray-500/20'
      default: return ''
    }
  }

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">Manage Trainings</h1>
          <p className="text-muted-foreground mt-1">Create, edit, and manage all training courses.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search..." className="pl-10 bg-card/50 border-border/50" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <Button className="rounded-full shadow-lg shadow-primary/20" onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" /> Add Training
          </Button>
        </div>
      </div>

      <Card className="border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden">
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40">
              <tr>
                <th className="px-6 py-4">Training</th>
                <th className="px-6 py-4 hidden md:table-cell">Category</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 hidden md:table-cell">Created</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map(t => (
                <tr key={t.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {t.thumbnail_url && (
                        <img src={t.thumbnail_url} alt="" className="w-12 h-8 rounded object-cover hidden sm:block" />
                      )}
                      <div>
                        <p className="font-bold">{t.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1 max-w-[300px]">{t.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground font-medium hidden md:table-cell">{t.category || '-'}</td>
                  <td className="px-6 py-4">
                    <Badge className={statusColor(t.status)}>{t.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">
                    {new Date(t.created_at).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                        <MoreVertical className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(t)}>
                          <Edit2 className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(t.id)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">No trainings found.</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingTraining ? 'Edit Training' : 'Create Training'}</DialogTitle>
            <DialogDescription>{editingTraining ? 'Update training details.' : 'Fill in the details to create a new training.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="bg-background/50" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="bg-background/50" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="e.g. Engineering" className="bg-background/50" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as Training['status'] }))}>
                  <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Thumbnail URL</Label>
              <Input value={form.thumbnail_url} onChange={e => setForm(f => ({ ...f, thumbnail_url: e.target.value }))} placeholder="https://..." className="bg-background/50" />
            </div>
            <div className="space-y-2">
              <Label>Tags (comma-separated)</Label>
              <Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="react, frontend, javascript" className="bg-background/50" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingTraining ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Training?</DialogTitle>
            <DialogDescription>This action cannot be undone. This will permanently delete the training and all associated data.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
