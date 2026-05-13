"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Search, Filter, BookOpen, Clock, Star, ArrowRight, PlayCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

const TRAININGS = [
  {
    id: "1",
    title: "Cybersecurity Awareness 2026",
    description: "Learn the latest security protocols and protect company data from modern threats.",
    thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop",
    category: "Security",
    duration: "4h 30m",
    level: "Intermediate",
    rating: 4.8,
    status: "published"
  },
  {
    id: "2",
    title: "Advanced React Patterns",
    description: "Master performance optimization, advanced hooks, and clean architecture in React.",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=800&auto=format&fit=crop",
    category: "Engineering",
    duration: "12h 15m",
    level: "Expert",
    rating: 4.9,
    status: "published"
  },
  {
    id: "3",
    title: "Design Systems with Figma",
    description: "Build scalable and maintainable design systems for enterprise applications.",
    thumbnail: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=800&auto=format&fit=crop",
    category: "Design",
    duration: "8h 45m",
    level: "Intermediate",
    rating: 4.7,
    status: "published"
  },
  {
    id: "4",
    title: "Leadership & Communication",
    description: "Effective strategies for leading cross-functional teams in a remote environment.",
    thumbnail: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=800&auto=format&fit=crop",
    category: "Soft Skills",
    duration: "6h 20m",
    level: "Beginner",
    rating: 4.6,
    status: "published"
  },
  {
    id: "5",
    title: "Cloud Infrastructure with AWS",
    description: "Learn to architect and deploy highly available systems on Amazon Web Services.",
    thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop",
    category: "Engineering",
    duration: "15h 00m",
    level: "Expert",
    rating: 4.9,
    status: "published"
  },
  {
    id: "6",
    title: "Effective Data Visualization",
    description: "Turn complex datasets into beautiful and actionable insights using modern tools.",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bbbda536639a?q=80&w=800&auto=format&fit=crop",
    category: "Data Science",
    duration: "7h 10m",
    level: "Intermediate",
    rating: 4.5,
    status: "published"
  }
]

export default function TrainingsPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredTrainings = TRAININGS.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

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
          <Button variant="outline" size="icon" className="shrink-0 border-border/50 bg-card/50">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTrainings.map((training, index) => (
          <motion.div
            key={training.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <Card className="group overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50 transition-all duration-300 flex flex-col h-full">
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={training.thumbnail} 
                  alt={training.title}
                  className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <PlayCircle className="h-12 w-12 text-white" />
                </div>
                <Badge className="absolute top-3 left-3 bg-background/80 backdrop-blur-md text-foreground border-border/50">
                  {training.category}
                </Badge>
              </div>
              <CardHeader className="p-5 pb-2">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {training.duration}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {training.rating}
                  </div>
                </div>
                <CardTitle className="line-clamp-1 group-hover:text-primary transition-colors">{training.title}</CardTitle>
                <CardDescription className="line-clamp-2 mt-2">{training.description}</CardDescription>
              </CardHeader>
              <CardFooter className="p-5 pt-4 mt-auto border-t border-border/40">
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-semibold px-2 py-1 rounded bg-primary/10 text-primary">
                    {training.level}
                  </span>
                  <Link href={`/dashboard/trainings/${training.id}`}>
                    <Button variant="ghost" size="sm" className="group/btn p-0 hover:bg-transparent text-primary hover:text-primary/80">
                      Learn More <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </Link>
                </div>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredTrainings.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mb-6">
            <BookOpen className="h-10 w-10 text-muted-foreground opacity-20" />
          </div>
          <h3 className="text-xl font-bold">No trainings found</h3>
          <p className="text-muted-foreground max-w-[300px] mt-2">
            Try adjusting your search or filters to find what you're looking for.
          </p>
          <Button 
            variant="outline" 
            className="mt-6 border-border/50"
            onClick={() => setSearchQuery("")}
          >
            Clear Search
          </Button>
        </div>
      )}
    </div>
  )
}
