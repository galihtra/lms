"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BookOpen, CheckCircle, Clock, TrendingUp } from "lucide-react"

export default function DashboardPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-heading">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, here's your learning overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card hover:bg-muted/50 transition-colors border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3 Courses</div>
            <p className="text-xs text-muted-foreground mt-1">2 deadlines this week</p>
          </CardContent>
        </Card>
        <Card className="bg-card hover:bg-muted/50 transition-colors border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12 Courses</div>
            <p className="text-xs text-muted-foreground mt-1">+4 from last month</p>
          </CardContent>
        </Card>
        <Card className="bg-card hover:bg-muted/50 transition-colors border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Learning Hours</CardTitle>
            <BookOpen className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">48.5h</div>
            <p className="text-xs text-muted-foreground mt-1">+12h this month</p>
          </CardContent>
        </Card>
        <Card className="bg-card hover:bg-muted/50 transition-colors border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg. Quiz Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">92%</div>
            <p className="text-xs text-muted-foreground mt-1">Top 15% in company</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Active Trainings */}
        <Card className="lg:col-span-4 border-border/50">
          <CardHeader>
            <CardTitle>Active Trainings</CardTitle>
            <CardDescription>Continue where you left off.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">Cybersecurity Awareness 2026</span>
                <span className="text-sm text-muted-foreground">75%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: '75%' }}></div>
              </div>
              <p className="text-xs text-muted-foreground">Last accessed 2 hours ago</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">Advanced React Patterns</span>
                <span className="text-sm text-muted-foreground">30%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-indigo-500 h-2 rounded-full" style={{ width: '30%' }}></div>
              </div>
              <p className="text-xs text-muted-foreground">Due in 5 days</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">Company Code of Conduct</span>
                <span className="text-sm text-muted-foreground">10%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-rose-500 h-2 rounded-full" style={{ width: '10%' }}></div>
              </div>
              <p className="text-xs text-muted-foreground">Due in 2 weeks</p>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Schedules */}
        <Card className="lg:col-span-3 border-border/50">
          <CardHeader>
            <CardTitle>Upcoming Schedules</CardTitle>
            <CardDescription>Live sessions and deadlines.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4 p-3 rounded-lg bg-muted/50 border border-border/50">
              <div className="flex flex-col items-center justify-center bg-background rounded-md px-3 py-2 border border-border/50 min-w-[3.5rem]">
                <span className="text-xs font-bold text-primary uppercase">May</span>
                <span className="text-lg font-bold">15</span>
              </div>
              <div>
                <h4 className="font-medium text-sm">System Architecture Live Q&A</h4>
                <p className="text-xs text-muted-foreground mt-1">10:00 AM - 11:30 AM • Zoom</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-3 rounded-lg bg-muted/50 border border-border/50">
              <div className="flex flex-col items-center justify-center bg-background rounded-md px-3 py-2 border border-border/50 min-w-[3.5rem]">
                <span className="text-xs font-bold text-primary uppercase">May</span>
                <span className="text-lg font-bold">18</span>
              </div>
              <div>
                <h4 className="font-medium text-sm">React patterns Quiz Deadline</h4>
                <p className="text-xs text-muted-foreground mt-1">Before 11:59 PM</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-3 rounded-lg bg-muted/50 border border-border/50">
              <div className="flex flex-col items-center justify-center bg-background rounded-md px-3 py-2 border border-border/50 min-w-[3.5rem]">
                <span className="text-xs font-bold text-primary uppercase">May</span>
                <span className="text-lg font-bold">22</span>
              </div>
              <div>
                <h4 className="font-medium text-sm">Quarterly Townhall & Compliance</h4>
                <p className="text-xs text-muted-foreground mt-1">2:00 PM - 4:00 PM • Main Hall</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
