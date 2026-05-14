"use client"

import { useState, useEffect, useMemo } from "react"
import { Search, BookOpen, ArrowRight, PlayCircle, CheckCircle2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import Image from "next/image"
import { supabase, Training, Enrollment } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth-store"

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop'

export default function TrainingsPage() {
  const { profile } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [trainings, setTrainings] = useState<Training[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      // Parallel fetch
      const [trainingsResult, enrollResult] = await Promise.all([
        supabase
          .from('trainings')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false }),
        profile
          ? supabase.from('enrollments').select('*').eq('user_id', profile.id)
          : Promise.resolve({ data: [] })
      ])
      
      setTrainings(trainingsResult.data || [])
      setEnrollments(enrollResult.data || [])
      setLoading(false)
    }

    fetchData()
  }, [profile])

  const categories = useMemo(() =>
    [...new Set(trainings.map(t => t.category).filter(Boolean))],
    [trainings]
  )

  const enrollmentMap = useMemo(() => {
    const map = new Map<string, Enrollment>()
    for (const e of enrollments) {
      map.set(e.training_id, e)
    }
    return map
  }, [enrollments])

  const filteredTrainings = useMemo(() =>
    trainings.filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.category || '').toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = !selectedCategory || t.category === selectedCategory
      return matchesSearch && matchesCategory
    }),
    [trainings, searchQuery, selectedCategory]
  )

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-80 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">Explore Trainings</h1>
          <p className="text-muted-foreground mt-1">Discover new skills and level up your career.</p>
        </div>
        <div className="flex w-full md:w-auto gap-2">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search trainings..." 
              className="pl-10 bg-card/50 border-border/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        <Button 
          variant={selectedCategory === null ? "default" : "outline"} 
          size="sm" 
          className="rounded-full"
          onClick={() => setSelectedCategory(null)}
        >
          All
        </Button>
        {categories.map(cat => (
          <Button
            key={cat}
            variant={selectedCategory === cat ? "default" : "outline"}
            size="sm"
            className="rounded-full border-border/50"
            onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat!)}
          >
            {cat}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTrainings.map((training, index) => {
          const enrollment = enrollmentMap.get(training.id)
          return (
            <div
              key={training.id}
              className="animate-in fade-in slide-in-from-bottom-4 duration-300"
              style={{ animationDelay: `${Math.min(index * 50, 300)}ms`, animationFillMode: 'backwards' }}
            >
              <Card className="group overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50 transition-all duration-300 flex flex-col h-full">
                <div className="relative aspect-video overflow-hidden">
                  <Image 
                    src={training.thumbnail_url || PLACEHOLDER_IMG} 
                    alt={training.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    loading={index < 3 ? "eager" : "lazy"}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <PlayCircle className="h-12 w-12 text-white" />
                  </div>
                  <Badge className="absolute top-3 left-3 bg-background/80 backdrop-blur-md text-foreground border-border/50">
                    {training.category || 'General'}
                  </Badge>
                  {enrollment && (
                    <Badge className={`absolute top-3 right-3 ${
                      enrollment.status === 'completed' 
                        ? 'bg-green-500/80 text-white border-green-500/50' 
                        : 'bg-primary/80 text-white border-primary/50'
                    }`}>
                      {enrollment.status === 'completed' ? (
                        <><CheckCircle2 className="h-3 w-3 mr-1" /> Completed</>
                      ) : (
                        `${enrollment.progress}%`
                      )}
                    </Badge>
                  )}
                </div>
                <CardHeader className="p-5 pb-2">
                  <CardTitle className="line-clamp-1 group-hover:text-primary transition-colors">{training.title}</CardTitle>
                  <CardDescription className="line-clamp-2 mt-2">{training.description}</CardDescription>
                </CardHeader>
                <CardFooter className="p-5 pt-4 mt-auto border-t border-border/40">
                  <div className="flex items-center justify-between w-full">
                    {training.tags && training.tags.length > 0 && (
                      <div className="flex gap-1">
                        {training.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <Link href={`/dashboard/trainings/${training.id}`} className="ml-auto">
                      <Button variant="ghost" size="sm" className="group/btn p-0 hover:bg-transparent text-primary hover:text-primary/80">
                        {enrollment ? 'Continue' : 'Learn More'} <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                      </Button>
                    </Link>
                  </div>
                </CardFooter>
              </Card>
            </div>
          )
        })}
      </div>

      {filteredTrainings.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mb-6">
            <BookOpen className="h-10 w-10 text-muted-foreground opacity-20" />
          </div>
          <h3 className="text-xl font-bold">No trainings found</h3>
          <p className="text-muted-foreground max-w-[300px] mt-2">
            Try adjusting your search or filters to find what you&apos;re looking for.
          </p>
          <Button 
            variant="outline" 
            className="mt-6 border-border/50"
            onClick={() => { setSearchQuery(""); setSelectedCategory(null) }}
          >
            Clear Search
          </Button>
        </div>
      )}
    </div>
  )
}
