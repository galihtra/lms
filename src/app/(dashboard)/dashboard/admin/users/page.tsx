"use client"

import { useEffect, useState } from "react"
import { Search, Edit2, Shield, Users, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { supabase, Profile, UserRole } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth-store"
import { toast } from "sonner"

export default function AdminUsersPage() {
  const { profile: currentProfile } = useAuthStore()
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [editingUser, setEditingUser] = useState<Profile | null>(null)
  const [editRole, setEditRole] = useState<UserRole>("employee")
  const [editName, setEditName] = useState("")
  const [saving, setSaving] = useState(false)

  const fetchUsers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    setUsers(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchUsers() }, [])

  const openEditDialog = (user: Profile) => {
    setEditingUser(user)
    setEditRole(user.role)
    setEditName(user.name)
  }

  const handleSave = async () => {
    if (!editingUser) return
    setSaving(true)

    const { error } = await supabase
      .from('profiles')
      .update({ name: editName, role: editRole, updated_at: new Date().toISOString() })
      .eq('id', editingUser.id)

    if (error) {
      toast.error("Failed to update: " + error.message)
    } else {
      toast.success("User updated!")
      setEditingUser(null)
      fetchUsers()
    }
    setSaving(false)
  }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const roleColor = (role: UserRole) => {
    switch (role) {
      case 'super_admin': return 'bg-red-500/10 text-red-500 border-red-500/20'
      case 'admin_training': return 'bg-amber-500/10 text-amber-500 border-amber-500/20'
      case 'employee': return 'bg-blue-500/10 text-blue-500 border-blue-500/20'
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
          <h1 className="text-3xl font-bold tracking-tight font-heading">Manage Users</h1>
          <p className="text-muted-foreground mt-1">View and manage user roles and permissions.</p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-10 bg-card/50 border-border/50" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/50 bg-card/40 backdrop-blur-xl p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-blue-500/10"><Users className="h-6 w-6 text-blue-500" /></div>
            <div>
              <p className="text-2xl font-black">{users.length}</p>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Total Users</p>
            </div>
          </div>
        </Card>
        <Card className="border-border/50 bg-card/40 backdrop-blur-xl p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-amber-500/10"><Shield className="h-6 w-6 text-amber-500" /></div>
            <div>
              <p className="text-2xl font-black">{users.filter(u => u.role !== 'employee').length}</p>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Admins</p>
            </div>
          </div>
        </Card>
        <Card className="border-border/50 bg-card/40 backdrop-blur-xl p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-green-500/10"><Users className="h-6 w-6 text-green-500" /></div>
            <div>
              <p className="text-2xl font-black">{users.filter(u => u.role === 'employee').length}</p>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Employees</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden">
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4 hidden md:table-cell">Joined</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map(user => {
                const initials = user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'
                return (
                  <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium text-xs">
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                          ) : initials}
                        </div>
                        <span className="font-bold">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{user.email}</td>
                    <td className="px-6 py-4">
                      <Badge className={roleColor(user.role)}>{user.role.replace('_', ' ')}</Badge>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">
                      {new Date(user.created_at).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {currentProfile?.role === 'super_admin' && (
                        <Button variant="ghost" size="sm" onClick={() => openEditDialog(user)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">No users found.</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Edit User Dialog */}
      <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user name and role.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={editName} onChange={e => setEditName(e.target.value)} className="bg-background/50" />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={editRole} onValueChange={v => setEditRole(v as UserRole)}>
                <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="employee">Employee</SelectItem>
                  <SelectItem value="admin_training">Admin Training</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingUser(null)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
