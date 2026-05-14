"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, CheckCircle, Clock, TrendingUp, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { supabase, Enrollment, Schedule } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth-store"

export default function DashboardPage() {
  const { profile } = useAuthStore()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [avgScore, setAvgScore] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile) return

    const fetchData = async () => {
      // Run ALL queries in parallel
      const [enrollResult, attemptsResult, schedResult] = await Promise.all([
        supabase
          .from('enrollments')
          .select('*, training:trainings(title, category)')
          .eq('user_id', profile.id)
          .order('enrolled_at', { ascending: false }),
        supabase
          .from('quiz_attempts')
          .select('score')
          .eq('user_id', profile.id)
          .eq('status', 'passed'),
        supabase
          .from('schedules')
          .select('*, training:trainings(title, category)')
          .gte('start_time', new Date().toISOString())
          .order('start_time', { ascending: true })
          .limit(4)
      ])

      setEnrollments(enrollResult.data || [])
      setSchedules(schedResult.data || [])

      const attempts = attemptsResult.data
      setAvgScore(
        attempts && attempts.length > 0
          ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
          : 0
      )

      setLoading(false)
    }

    fetchData()
  }, [profile])

  // Memoize computed values to avoid recalculating on re-renders
  const stats = useMemo(() => ({
    inProgress: enrollments.filter(e => e.status === 'in_progress' || e.status === 'enrolled').length,
    completed: enrollments.filter(e => e.status === 'completed').length,
    total: enrollments.length,
    avgScore
  }), [enrollments, avgScore])

  const activeEnrollments = useMemo(() =>
    enrollments.filter(e => e.status === 'in_progress' || e.status === 'enrolled'),
    [enrollments]
  )

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-heading">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, here&apos;s your learning overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card hover:bg-muted/50 transition-colors border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inProgress} Course{stats.inProgress !== 1 ? 's' : ''}</div>
            <p className="text-xs text-muted-foreground mt-1">Keep going!</p>
          </CardContent>
        </Card>
        <Card className="bg-card hover:bg-muted/50 transition-colors border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed} Course{stats.completed !== 1 ? 's' : ''}</div>
            <p className="text-xs text-muted-foreground mt-1">Great progress!</p>
          </CardContent>
        </Card>
        <Card className="bg-card hover:bg-muted/50 transition-colors border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Enrollments</CardTitle>
            <BookOpen className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">All-time courses</p>
          </CardContent>
        </Card>
        <Card className="bg-card hover:bg-muted/50 transition-colors border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg. Quiz Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgScore > 0 ? `${stats.avgScore}%` : 'N/A'}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.avgScore >= 80 ? 'Excellent!' : stats.avgScore > 0 ? 'Keep improving!' : 'Take a quiz'}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Active Trainings */}
        <Card className="lg:col-span-4 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Active Trainings</CardTitle>
              <CardDescription>Continue where you left off.</CardDescription>
            </div>
            <Link href="/dashboard/trainings">
              <Button variant="ghost" size="sm" className="text-primary">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-6">
            {activeEnrollments.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">No active trainings yet.</p>
                <Link href="/dashboard/trainings">
                  <Button variant="outline" size="sm" className="mt-3">Browse Trainings</Button>
                </Link>
              </div>
            ) : (
              activeEnrollments.slice(0, 3).map((enrollment) => (
                <div key={enrollment.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Link href={`/dashboard/trainings/${enrollment.training_id}`} className="font-medium hover:text-primary transition-colors">
                      {enrollment.training?.title || 'Untitled Training'}
                    </Link>
                    <span className="text-sm text-muted-foreground">{enrollment.progress}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${enrollment.progress}%` }} 
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Enrolled {new Date(enrollment.enrolled_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Upcoming Schedules */}
        <Card className="lg:col-span-3 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming Schedules</CardTitle>
              <CardDescription>Live sessions and deadlines.</CardDescription>
            </div>
            <Link href="/dashboard/schedules">
              <Button variant="ghost" size="sm" className="text-primary">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {schedules.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">No upcoming schedules.</p>
              </div>
            ) : (
              schedules.map((schedule) => {
                const date = new Date(schedule.start_time)
                return (
                  <div key={schedule.id} className="flex items-start gap-4 p-3 rounded-lg bg-muted/50 border border-border/50">
                    <div className="flex flex-col items-center justify-center bg-background rounded-md px-3 py-2 border border-border/50 min-w-[3.5rem]">
                      <span className="text-xs font-bold text-primary uppercase">
                        {date.toLocaleDateString('en', { month: 'short' })}
                      </span>
                      <span className="text-lg font-bold">{date.getDate()}</span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-medium text-sm truncate">{schedule.training?.title || 'Untitled'}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {date.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
                        {schedule.location && ` • ${schedule.location}`}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
