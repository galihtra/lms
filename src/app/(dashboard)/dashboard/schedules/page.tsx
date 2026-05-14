"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Calendar as CalendarIcon, Clock, MapPin, Video, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { supabase, Schedule } from "@/lib/supabase"

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)
  const [currentMonth, setCurrentMonth] = useState(new Date())

  useEffect(() => {
    const fetchSchedules = async () => {
      const { data } = await supabase
        .from('schedules')
        .select('*, training:trainings(title, category)')
        .order('start_time', { ascending: true })
      setSchedules(data || [])
      setLoading(false)
    }
    fetchSchedules()
  }, [])

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date()

  const scheduleDates = schedules.map(s => {
    const d = new Date(s.start_time)
    return d.getDate() + '-' + d.getMonth() + '-' + d.getFullYear()
  })

  const navigateMonth = (direction: number) => {
    setCurrentMonth(new Date(year, month + direction, 1))
  }

  const monthName = currentMonth.toLocaleDateString('en', { month: 'long', year: 'numeric' })

  // Filter schedules for upcoming
  const upcomingSchedules = schedules.filter(s => new Date(s.start_time) >= new Date())

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-96 bg-muted rounded-xl animate-pulse" />
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">Schedules</h1>
          <p className="text-muted-foreground mt-1">Manage your learning journey and stay on track.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="border-border/50 bg-card/50" onClick={() => setCurrentMonth(new Date())}>
            Today
          </Button>
          <div className="flex items-center border border-border/50 rounded-lg bg-card/50 overflow-hidden">
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-none" onClick={() => navigateMonth(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="px-4 text-sm font-medium">{monthName}</div>
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-none" onClick={() => navigateMonth(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Calendar Grid */}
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
                {Array.from({ length: 42 }).map((_, i) => {
                  const dayNum = i - firstDay + 1
                  const isCurrentMonth = dayNum > 0 && dayNum <= daysInMonth
                  const isToday = isCurrentMonth && dayNum === today.getDate() && month === today.getMonth() && year === today.getFullYear()
                  const dateKey = dayNum + '-' + month + '-' + year
                  const hasEvent = isCurrentMonth && scheduleDates.includes(dateKey)
                  
                  return (
                    <div 
                      key={i} 
                      className={`min-h-[80px] md:min-h-[100px] p-2 border-r border-b border-border/40 transition-colors hover:bg-muted/30 relative ${
                        !isCurrentMonth ? 'opacity-20 bg-muted/10' : ''
                      } ${isToday ? 'bg-primary/5' : ''}`}
                    >
                      <span className={`text-sm font-medium ${isToday ? 'bg-primary text-white h-7 w-7 rounded-full flex items-center justify-center -ml-1 -mt-1 shadow-lg shadow-primary/25' : ''}`}>
                        {isCurrentMonth ? dayNum : ''}
                      </span>
                      {hasEvent && (
                        <div className="mt-1">
                          <div className="h-1.5 w-full bg-primary/40 rounded-full" />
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
            {upcomingSchedules.length === 0 ? (
              <div className="text-center py-8">
                <CalendarIcon className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">No upcoming events.</p>
              </div>
            ) : (
              upcomingSchedules.map((event, index) => {
                const startDate = new Date(event.start_time)
                const endDate = new Date(event.end_time)
                const isOnline = event.location?.toLowerCase().includes('zoom') || event.location?.toLowerCase().includes('teams') || event.location?.toLowerCase().includes('meet')
                
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <Card className="border-border/50 bg-card/60 backdrop-blur-xl hover:border-primary/50 transition-all group overflow-hidden">
                      <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between">
                        <Badge variant="outline" className="text-[10px] border-border/50 uppercase tracking-tighter">
                          {event.training?.category || 'General'}
                        </Badge>
                      </CardHeader>
                      <CardContent className="p-4 pt-3">
                        <h4 className="font-bold mb-3 group-hover:text-primary transition-colors">{event.training?.title || 'Untitled'}</h4>
                        <div className="space-y-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <CalendarIcon className="h-3.5 w-3.5" />
                            {startDate.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5" />
                            {startDate.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })} - {endDate.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {event.location && (
                            <div className="flex items-center gap-2">
                              {isOnline ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                              {event.location}
                            </div>
                          )}
                          {event.deadline && (
                            <div className="flex items-center gap-2 text-amber-500">
                              <Clock className="h-3.5 w-3.5" />
                              Deadline: {new Date(event.deadline).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
