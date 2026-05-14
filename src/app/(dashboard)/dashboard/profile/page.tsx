"use client"

import { useEffect, useState } from "react"
import { User, Mail, Calendar, Edit2, Camera, BookOpen, Award, Clock, TrendingUp, Save, Loader2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth-store"
import { toast } from "sonner"

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editName, setEditName] = useState("")
  const [editAvatarUrl, setEditAvatarUrl] = useState("")
  const [stats, setStats] = useState({ completed: 0, certificates: 0, totalEnrollments: 0, avgScore: 0 })
  const [recentActivities, setRecentActivities] = useState<{ activity: string; time: string; training: string }[]>([])

  useEffect(() => {
    if (!profile) return
    setEditName(profile.name)
    setEditAvatarUrl(profile.avatar_url || "")

    const fetchStats = async () => {
      // Completed enrollments
      const { count: completedCount } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profile.id)
        .eq('status', 'completed')
      
      // Certificates
      const { count: certCount } = await supabase
        .from('certificates')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profile.id)
      
      // Total enrollments
      const { count: totalCount } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profile.id)

      // Avg quiz score
      const { data: attempts } = await supabase
        .from('quiz_attempts')
        .select('score')
        .eq('user_id', profile.id)

      const avgScore = attempts && attempts.length > 0
        ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length)
        : 0

      setStats({
        completed: completedCount || 0,
        certificates: certCount || 0,
        totalEnrollments: totalCount || 0,
        avgScore
      })

      // Recent enrollments as activities
      const { data: recentEnrollments } = await supabase
        .from('enrollments')
        .select('*, training:trainings(title)')
        .eq('user_id', profile.id)
        .order('enrolled_at', { ascending: false })
        .limit(4)

      const activities = (recentEnrollments || []).map(e => ({
        activity: e.status === 'completed' ? `Completed '${e.training?.title}'` : `Enrolled in '${e.training?.title}'`,
        time: new Date(e.enrolled_at).toLocaleDateString('en', { day: 'numeric', month: 'short' }),
        training: e.training?.title || ''
      }))
      setRecentActivities(activities)
    }

    fetchStats()
  }, [profile])

  const handleSave = async () => {
    if (!profile) return
    setSaving(true)

    const { error } = await supabase
      .from('profiles')
      .update({ name: editName, avatar_url: editAvatarUrl || null, updated_at: new Date().toISOString() })
      .eq('id', profile.id)

    if (error) {
      toast.error("Failed to update profile: " + error.message)
    } else {
      toast.success("Profile updated successfully!")
      await refreshProfile()
      setEditing(false)
    }
    setSaving(false)
  }

  if (!profile) return null

  const statCards = [
    { label: "Completed", value: stats.completed.toString(), icon: BookOpen, color: "text-blue-500" },
    { label: "Certificates", value: stats.certificates.toString(), icon: Award, color: "text-amber-500" },
    { label: "Enrolled", value: stats.totalEnrollments.toString(), icon: Clock, color: "text-green-500" },
    { label: "Avg Score", value: stats.avgScore > 0 ? `${stats.avgScore}%` : 'N/A', icon: TrendingUp, color: "text-rose-500" }
  ]

  const initials = profile.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Profile Header */}
      <div className="relative">
        <div className="h-48 rounded-3xl bg-gradient-to-r from-primary/20 via-indigo-500/20 to-primary/20 border border-border/50" />
        <div className="px-8 -mt-20 flex flex-col md:flex-row items-end gap-6 pb-4">
          <div className="relative group">
            <div className="w-40 h-40 rounded-3xl bg-card border-4 border-background shadow-2xl overflow-hidden flex items-center justify-center text-5xl font-bold text-primary bg-primary/10">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
          </div>
          <div className="flex-1 pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h1 className="text-4xl font-bold font-heading tracking-tight">{profile.name}</h1>
                <p className="text-muted-foreground flex items-center gap-2 font-medium">
                  <Mail className="h-4 w-4" /> {profile.email}
                </p>
                <Badge className="bg-primary/10 text-primary border-primary/20 mt-2">
                  {profile.role.replace('_', ' ')}
                </Badge>
              </div>
              <div className="flex gap-3">
                {!editing ? (
                  <Button variant="outline" className="rounded-full border-border/50 bg-card/50" onClick={() => setEditing(true)}>
                    <Edit2 className="mr-2 h-4 w-4" /> Edit Profile
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="outline" className="rounded-full" onClick={() => setEditing(false)}>
                      <X className="mr-2 h-4 w-4" /> Cancel
                    </Button>
                    <Button className="rounded-full shadow-lg shadow-primary/20" onClick={handleSave} disabled={saving}>
                      {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      Save
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="border-border/50 bg-card/40 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-lg">Personal Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {editing ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={editName} onChange={e => setEditName(e.target.value)} className="bg-background/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Avatar URL</Label>
                    <Input value={editAvatarUrl} onChange={e => setEditAvatarUrl(e.target.value)} placeholder="https://..." className="bg-background/50" />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Joined {new Date(profile.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statCards.map((stat, i) => (
              <Card key={i} className="border-border/50 bg-card/40 backdrop-blur-xl text-center p-6">
                <div className="w-12 h-12 rounded-2xl bg-card border border-border/40 flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <p className="text-3xl font-black">{stat.value}</p>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">{stat.label}</p>
              </Card>
            ))}
          </div>

          <Card className="border-border/50 bg-card/40 backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Activities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {recentActivities.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No activities yet.</p>
              ) : (
                recentActivities.map((item, i) => (
                  <div key={i} className="flex gap-4 relative">
                    {i < recentActivities.length - 1 && <div className="absolute left-2 top-8 bottom-0 w-0.5 bg-border/40" />}
                    <div className="w-4 h-4 rounded-full bg-primary mt-1 shadow-lg shadow-primary/40 ring-4 ring-background z-10" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{item.activity}</p>
                      <p className="text-xs text-muted-foreground">{item.time}</p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
