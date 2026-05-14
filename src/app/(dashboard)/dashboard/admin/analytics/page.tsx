"use client"

import { useEffect, useState } from "react"
import { Users, BookOpen, CheckCircle, TrendingUp, ArrowUpRight, Download, Search } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { supabase } from "@/lib/supabase"

interface LearnerRow {
  name: string
  email: string
  progress: number
  lastActive: string
}

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState({ totalUsers: 0, totalEnrollments: 0, completionRate: 0, avgQuizScore: 0 })
  const [topTrainings, setTopTrainings] = useState<{ title: string; enrollments: number; completionRate: number }[]>([])
  const [learners, setLearners] = useState<LearnerRow[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      // Total users
      const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true })

      // Total enrollments
      const { count: enrollCount } = await supabase.from('enrollments').select('*', { count: 'exact', head: true })

      // Completed enrollments
      const { count: completedCount } = await supabase.from('enrollments').select('*', { count: 'exact', head: true }).eq('status', 'completed')

      const completionRate = enrollCount && enrollCount > 0 ? Math.round(((completedCount || 0) / enrollCount) * 100) : 0

      // Avg quiz score
      const { data: attempts } = await supabase.from('quiz_attempts').select('score')
      const avgScore = attempts && attempts.length > 0
        ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length)
        : 0

      setStats({
        totalUsers: userCount || 0,
        totalEnrollments: enrollCount || 0,
        completionRate,
        avgQuizScore: avgScore
      })

      // Top trainings
      const { data: trainingsData } = await supabase
        .from('trainings')
        .select('id, title')
        .eq('status', 'published')

      if (trainingsData) {
        const trainingStats = await Promise.all(trainingsData.map(async (t) => {
          const { count: totalEnroll } = await supabase.from('enrollments').select('*', { count: 'exact', head: true }).eq('training_id', t.id)
          const { count: completedEnroll } = await supabase.from('enrollments').select('*', { count: 'exact', head: true }).eq('training_id', t.id).eq('status', 'completed')
          return {
            title: t.title,
            enrollments: totalEnroll || 0,
            completionRate: totalEnroll && totalEnroll > 0 ? Math.round(((completedEnroll || 0) / totalEnroll) * 100) : 0
          }
        }))

        setTopTrainings(trainingStats.sort((a, b) => b.enrollments - a.enrollments).slice(0, 5))
      }

      // Learner performance
      const { data: profiles } = await supabase.from('profiles').select('id, name, email, updated_at').eq('role', 'employee')

      if (profiles) {
        const learnerData = await Promise.all(profiles.map(async (p) => {
          const { data: enrollments } = await supabase
            .from('enrollments')
            .select('progress')
            .eq('user_id', p.id)
          
          const avgProgress = enrollments && enrollments.length > 0
            ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)
            : 0

          return {
            name: p.name,
            email: p.email,
            progress: avgProgress,
            lastActive: new Date(p.updated_at).toLocaleDateString('en', { day: 'numeric', month: 'short' })
          }
        }))
        setLearners(learnerData)
      }

      setLoading(false)
    }

    fetchAnalytics()
  }, [])

  const statCards = [
    { label: "Total Users", value: stats.totalUsers.toLocaleString(), icon: Users, color: "text-blue-500" },
    { label: "Course Enrollments", value: stats.totalEnrollments.toLocaleString(), icon: BookOpen, color: "text-indigo-500" },
    { label: "Completion Rate", value: `${stats.completionRate}%`, icon: CheckCircle, color: "text-green-500" },
    { label: "Avg. Quiz Score", value: stats.avgQuizScore > 0 ? `${stats.avgQuizScore}%` : 'N/A', icon: TrendingUp, color: "text-rose-500" }
  ]

  const filteredLearners = learners.filter(l =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">LMS Analytics</h1>
          <p className="text-muted-foreground mt-1">Enterprise-wide learning performance and insights.</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="border-border/50 bg-card/40 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-card border border-border/40">
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
              <div>
                <p className="text-3xl font-black">{stat.value}</p>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Top Trainings */}
      <Card className="border-border/50 bg-card/40 backdrop-blur-xl">
        <CardHeader>
          <CardTitle>Top Trainings</CardTitle>
          <CardDescription>Most active courses by enrollment count.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {topTrainings.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No enrollment data yet.</p>
          ) : (
            topTrainings.map((item, i) => (
              <div key={i} className="flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.enrollments} enrolled</p>
                </div>
                <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">
                  {item.completionRate}% complete
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* User Performance Table */}
      <Card className="border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Learner Performance</CardTitle>
            <CardDescription>Overview of individual user progress.</CardDescription>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search users..." className="pl-10 bg-card/50 border-border/50" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-xs font-bold uppercase tracking-wider text-muted-foreground border-y border-border/40">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4 hidden md:table-cell">Email</th>
                <th className="px-6 py-4">Avg. Progress</th>
                <th className="px-6 py-4 text-right hidden md:table-cell">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filteredLearners.map((user, i) => (
                <tr key={i} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-bold">{user.name}</td>
                  <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">{user.email}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 w-40">
                      <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${user.progress}%` }} />
                      </div>
                      <span className="text-xs font-bold">{user.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-muted-foreground hidden md:table-cell">{user.lastActive}</td>
                </tr>
              ))}
              {filteredLearners.length === 0 && (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">No learners found.</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
