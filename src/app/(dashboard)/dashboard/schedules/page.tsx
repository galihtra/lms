"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Video, 
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Plus
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const SCHEDULES = [
  {
    id: "1",
    title: "System Architecture Live Q&A",
    type: "online",
    time: "10:00 AM - 11:30 AM",
    date: "May 15, 2026",
    instructor: "Jason Statham",
    location: "Zoom Meeting",
    category: "Engineering"
  },
  {
    id: "2",
    title: "React patterns Quiz Deadline",
    type: "deadline",
    time: "Before 11:59 PM",
    date: "May 18, 2026",
    category: "Engineering"
  },
  {
    id: "3",
    title: "Quarterly Townhall & Compliance",
    type: "offline",
    time: "2:00 PM - 4:00 PM",
    date: "May 22, 2026",
    location: "Main Hall, Level 3",
    category: "Corporate"
  },
  {
    id: "4",
    title: "Data Visualization Workshop",
    type: "online",
    time: "1:00 PM - 3:00 PM",
    date: "May 25, 2026",
    instructor: "Emily Blunt",
    location: "Microsoft Teams",
    category: "Data Science"
  }
]

export default function SchedulesPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 12)) // May 2026

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">Schedules</h1>
          <p className="text-muted-foreground mt-1">Manage your learning journey and stay on track.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="border-border/50 bg-card/50">
            Today
          </Button>
          <div className="flex items-center border border-border/50 rounded-lg bg-card/50 overflow-hidden">
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-none">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="px-4 text-sm font-medium">May 2026</div>
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-none">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Button size="sm" className="rounded-full">
            <Plus className="mr-2 h-4 w-4" /> Add Event
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Calendar Grid (Simplified for UI) */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="border-border/50 bg-card/40 backdrop-blur-xl">
            <CardContent className="p-0">
              <div className="grid grid-cols-7 border-b border-border/40">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="py-3 text-center text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {Array.from({ length: 35 }).map((_, i) => {
                  const day = i - 4 // Offset for May 2026 (Starts on Friday)
                  const isToday = day === 12
                  const hasEvent = [15, 18, 22, 25].includes(day)
                  
                  return (
                    <div 
                      key={i} 
                      className={`min-h-[100px] p-2 border-r border-b border-border/40 transition-colors hover:bg-muted/30 relative ${
                        day <= 0 || day > 31 ? 'opacity-20 bg-muted/10' : ''
                      } ${isToday ? 'bg-primary/5' : ''}`}
                    >
                      <span className={`text-sm font-medium ${isToday ? 'bg-primary text-white h-7 w-7 rounded-full flex items-center justify-center -ml-1 -mt-1 shadow-lg shadow-primary/25' : ''}`}>
                        {day > 0 && day <= 31 ? day : ''}
                      </span>
                      {hasEvent && (
                        <div className="mt-2 space-y-1">
                          <div className="h-1.5 w-full bg-primary/40 rounded-full" />
                          {day === 15 && <div className="text-[10px] font-bold text-primary truncate">Architecture...</div>}
                          {day === 18 && <div className="text-[10px] font-bold text-rose-500 truncate">Quiz Deadline</div>}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Schedule List */}
        <div className="lg:col-span-4 space-y-6">
          <h3 className="text-xl font-bold font-heading px-2">Upcoming Events</h3>
          <div className="space-y-4">
            {SCHEDULES.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="border-border/50 bg-card/60 backdrop-blur-xl hover:border-primary/50 transition-all group overflow-hidden">
                  <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between">
                    <Badge variant="outline" className="text-[10px] border-border/50 uppercase tracking-tighter">
                      {event.category}
                    </Badge>
                    <button className="text-muted-foreground hover:text-foreground">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </CardHeader>
                  <CardContent className="p-4 pt-3">
                    <h4 className="font-bold mb-3 group-hover:text-primary transition-colors">{event.title}</h4>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="h-3.5 w-3.5" />
                        {event.date}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5" />
                        {event.time}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-2">
                          {event.type === 'online' ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                          {event.location}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
