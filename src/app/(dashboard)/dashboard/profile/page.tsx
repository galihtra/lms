"use client"

import { motion } from "framer-motion"
import { 
  User, 
  Mail, 
  MapPin, 
  Briefcase, 
  Calendar, 
  Edit2, 
  Camera,
  BookOpen,
  Award,
  Clock,
  TrendingUp,
  Settings
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function ProfilePage() {
  const user = {
    name: "Galih Risky",
    email: "galih@example.com",
    role: "Senior Software Engineer",
    department: "Engineering",
    location: "Jakarta, Indonesia",
    joinedDate: "January 2024",
    bio: "Passionate about building scalable web applications and learning new technologies. Currently focusing on Cybersecurity and Advanced UI/UX patterns.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Galih"
  }

  const stats = [
    { label: "Completed", value: "12", icon: BookOpen, color: "text-blue-500" },
    { label: "Certificates", value: "3", icon: Award, color: "text-amber-500" },
    { label: "Hours", value: "48.5", icon: Clock, color: "text-green-500" },
    { label: "Streak", value: "5", icon: TrendingUp, color: "text-rose-500" }
  ]

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Profile Header */}
      <div className="relative">
        <div className="h-48 rounded-3xl bg-gradient-to-r from-primary/20 via-indigo-500/20 to-primary/20 border border-border/50" />
        <div className="px-8 -mt-20 flex flex-col md:flex-row items-end gap-6 pb-4">
          <div className="relative group">
            <div className="w-40 h-40 rounded-3xl bg-card border-4 border-background shadow-2xl overflow-hidden flex items-center justify-center">
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            </div>
            <button className="absolute bottom-3 right-3 p-2 rounded-xl bg-primary text-primary-foreground shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h1 className="text-4xl font-bold font-heading tracking-tight">{user.name}</h1>
                <p className="text-muted-foreground flex items-center gap-2 font-medium">
                  <Briefcase className="h-4 w-4" /> {user.role} • {user.department}
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="rounded-full border-border/50 bg-card/50">
                  <Edit2 className="mr-2 h-4 w-4" /> Edit Profile
                </Button>
                <Button className="rounded-full shadow-lg shadow-primary/20">
                  <Settings className="mr-2 h-4 w-4" /> Settings
                </Button>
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
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{user.location}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Joined {user.joinedDate}</span>
              </div>
              <div className="pt-4 space-y-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Bio</p>
                <p className="text-sm leading-relaxed text-muted-foreground italic">"{user.bio}"</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/40 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-lg">Skills & Expertise</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {["Typescript", "React", "Node.js", "Security", "Design Systems", "Product Strategy"].map((skill) => (
                <Badge key={skill} variant="secondary" className="bg-primary/5 hover:bg-primary/10 text-primary border-primary/10">
                  {skill}
                </Badge>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, i) => (
              <Card key={i} className="border-border/50 bg-card/40 backdrop-blur-xl text-center p-6">
                <div className={`w-12 h-12 rounded-2xl bg-card border border-border/40 flex items-center justify-center mx-auto mb-4 shadow-sm`}>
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
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">View All</Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { activity: "Completed 'Introduction to Cybersecurity' lesson", time: "2 hours ago", training: "Cybersecurity Awareness" },
                { activity: "Started 'Advanced React Patterns' module", time: "1 day ago", training: "Engineering Path" },
                { activity: "Earned certificate for 'Design Systems'", time: "3 days ago", training: "Design" },
                { activity: "Passed quiz: 'Network Fundamentals'", time: "1 week ago", training: "Security" }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 relative">
                  {i < 3 && <div className="absolute left-2 top-8 bottom-0 w-0.5 bg-border/40" />}
                  <div className="w-4 h-4 rounded-full bg-primary mt-1 shadow-lg shadow-primary/40 ring-4 ring-background z-10" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{item.activity}</p>
                    <p className="text-xs text-muted-foreground">{item.training} • {item.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
