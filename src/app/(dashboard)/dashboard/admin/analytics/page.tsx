"use client"

import { motion } from "framer-motion"
import { 
  Users, 
  BookOpen, 
  CheckCircle, 
  TrendingUp, 
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download,
  Search
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export default function AdminAnalyticsPage() {
  const stats = [
    { label: "Total Users", value: "2,543", trend: "+12.5%", isUp: true, icon: Users, color: "text-blue-500" },
    { label: "Course Enrollments", value: "8,210", trend: "+8.2%", isUp: true, icon: BookOpen, color: "text-indigo-500" },
    { label: "Completion Rate", value: "76.4%", trend: "-2.1%", isUp: false, icon: CheckCircle, color: "text-green-500" },
    { label: "Avg. Quiz Score", value: "88%", trend: "+4.3%", isUp: true, icon: TrendingUp, color: "text-rose-500" }
  ]

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">LMS Analytics</h1>
          <p className="text-muted-foreground mt-1">Enterprise-wide learning performance and insights.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-border/50 bg-card/50">
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button>
          <Button className="rounded-full shadow-lg shadow-primary/20">
            <Filter className="mr-2 h-4 w-4" /> Filter Date
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-border/50 bg-card/40 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-card border border-border/40">
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className={`flex items-center gap-1 text-sm font-bold ${stat.isUp ? 'text-green-500' : 'text-red-500'}`}>
                  {stat.trend}
                  {stat.isUp ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Performance Chart Mockup */}
        <Card className="lg:col-span-8 border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden">
          <CardHeader>
            <CardTitle>Enrollment Trends</CardTitle>
            <CardDescription>Monthly enrollment growth across all categories.</CardDescription>
          </CardHeader>
          <CardContent className="h-80 flex items-end justify-between gap-2 p-8 pt-0">
            {[45, 60, 40, 80, 55, 90, 70, 85, 100, 75, 65, 80].map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div 
                  className="w-full bg-primary/20 rounded-t-lg relative transition-all duration-300 group-hover:bg-primary/40" 
                  style={{ height: `${val}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-primary/40 rounded-t-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">{['J','F','M','A','M','J','J','A','S','O','N','D'][i]}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Popular Trainings */}
        <Card className="lg:col-span-4 border-border/50 bg-card/40 backdrop-blur-xl">
          <CardHeader>
            <CardTitle>Top Trainings</CardTitle>
            <CardDescription>Most active courses this month.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {[
              { title: "Cybersecurity Awareness", users: "1.2k", completion: "88%" },
              { title: "React Performance", users: "850", completion: "72%" },
              { title: "Design Systems", users: "620", completion: "94%" },
              { title: "Project Management", users: "540", completion: "65%" }
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.users} active learners</p>
                </div>
                <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">
                  {item.completion}
                </Badge>
              </div>
            ))}
            <Button variant="outline" className="w-full border-border/50 bg-card/50">View All Rankings</Button>
          </CardContent>
        </Card>
      </div>

      {/* User Performance Table Mockup */}
      <Card className="border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Learner Performance</CardTitle>
            <CardDescription>Detailed overview of individual user progress.</CardDescription>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search users..." className="pl-10 bg-card/50 border-border/50" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-xs font-bold uppercase tracking-wider text-muted-foreground border-y border-border/40">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Progress</th>
                <th className="px-6 py-4 text-right">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {[
                { name: "Alice Johnson", dept: "Engineering", progress: 95, time: "2m ago" },
                { name: "Bob Smith", dept: "Design", progress: 42, time: "1h ago" },
                { name: "Charlie Brown", dept: "Marketing", progress: 78, time: "3d ago" },
                { name: "Diana Prince", dept: "Legal", progress: 100, time: "1w ago" }
              ].map((user, i) => (
                <tr key={i} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-bold">{user.name}</td>
                  <td className="px-6 py-4 text-muted-foreground font-medium">{user.dept}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 w-40">
                      <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${user.progress}%` }} />
                      </div>
                      <span className="text-xs font-bold">{user.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-muted-foreground">{user.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
