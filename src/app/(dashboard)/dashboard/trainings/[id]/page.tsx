"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  ArrowLeft, 
  Play, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Globe, 
  Users, 
  Award, 
  ChevronRight,
  ShieldCheck,
  Calendar
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { useParams } from "next/navigation"

export default function TrainingDetailPage() {
  const params = useParams()
  const [isEnrolled, setIsEnrolled] = useState(false)

  const training = {
    id: params.id,
    title: "Cybersecurity Awareness 2026",
    description: "In an era of increasing digital complexity, cybersecurity is no longer just an IT concern—it's a fundamental business necessity. This course is designed to equip every employee with the knowledge and tools needed to recognize, prevent, and respond to modern cyber threats.",
    thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop",
    category: "Security",
    duration: "4h 30m",
    level: "Intermediate",
    rating: 4.8,
    students: 1240,
    lastUpdated: "March 2026",
    materials: [
      { id: "1", title: "Introduction to Cybersecurity", type: "video", duration: "10:25", completed: true },
      { id: "2", title: "Common Social Engineering Tactics", type: "video", duration: "15:40", completed: true },
      { id: "3", title: "Password Best Practices Guide", type: "pdf", size: "2.4 MB", completed: false },
      { id: "4", title: "Identifying Phishing Emails", type: "video", duration: "12:10", completed: false },
      { id: "5", title: "Public Wi-Fi & VPN Safety", type: "video", duration: "08:55", completed: false },
      { id: "6", title: "Module 1 Quiz", type: "quiz", questions: 10, completed: false },
    ]
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/trainings">
          <Button variant="ghost" size="icon" className="rounded-full border-border/50 bg-card/50">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>
          <ChevronRight className="h-4 w-4" />
          <Link href="/dashboard/trainings" className="hover:text-primary transition-colors">Trainings</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground font-medium">Details</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Content */}
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">{training.category}</Badge>
              <Badge variant="outline" className="border-border/50">{training.level}</Badge>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-tight">{training.title}</h1>
            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {training.duration}
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                {training.students} students
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Updated {training.lastUpdated}
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                English
              </div>
            </div>
          </div>

          <div className="relative aspect-video rounded-3xl overflow-hidden border border-border/50 shadow-2xl">
            <img 
              src={training.thumbnail} 
              alt={training.title}
              className="object-cover w-full h-full"
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Button size="lg" className="rounded-full h-16 w-16 bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl shadow-primary/30">
                <Play className="h-8 w-8 fill-current" />
              </Button>
            </div>
          </div>

          <Tabs defaultValue="about" className="w-full">
            <TabsList className="bg-muted/50 border border-border/50 p-1">
              <TabsTrigger value="about" className="rounded-md">About</TabsTrigger>
              <TabsTrigger value="curriculum" className="rounded-md">Curriculum</TabsTrigger>
              <TabsTrigger value="reviews" className="rounded-md">Reviews</TabsTrigger>
            </TabsList>
            <TabsContent value="about" className="mt-6 space-y-6">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold font-heading">Course Description</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  {training.description}
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  "Understanding the threat landscape",
                  "Identifying phishing attempts",
                  "Secure remote working practices",
                  "Password management and MFA",
                  "Physical security in the office",
                  "Data protection and GDPR"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/40">
                    <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="curriculum" className="mt-6">
              <div className="space-y-3">
                {training.materials.map((material, index) => (
                  <div 
                    key={material.id} 
                    className="flex items-center justify-between p-4 rounded-2xl bg-card/40 border border-border/50 hover:border-primary/30 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                        {material.type === "video" && <Play className="h-5 w-5 text-muted-foreground group-hover:text-primary" />}
                        {material.type === "pdf" && <FileText className="h-5 w-5 text-muted-foreground group-hover:text-primary" />}
                        {material.type === "quiz" && <Award className="h-5 w-5 text-muted-foreground group-hover:text-primary" />}
                      </div>
                      <div>
                        <h4 className="font-medium">{material.title}</h4>
                        <p className="text-xs text-muted-foreground">
                          {material.type === "video" && material.duration}
                          {material.type === "pdf" && material.size}
                          {material.type === "quiz" && `${material.questions} questions`}
                        </p>
                      </div>
                    </div>
                    {material.completed ? (
                      <CheckCircle2 className="h-6 w-6 text-green-500" />
                    ) : (
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        Start
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: Sticky Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            <Card className="border-border/50 bg-card/60 backdrop-blur-xl shadow-2xl overflow-hidden">
              <CardContent className="p-6 space-y-6">
                {!isEnrolled ? (
                  <>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">This course is</p>
                      <p className="text-4xl font-bold font-heading text-primary">Free</p>
                    </div>
                    <Button 
                      className="w-full h-12 rounded-full text-lg font-bold shadow-xl shadow-primary/20" 
                      onClick={() => setIsEnrolled(true)}
                    >
                      Enroll Now
                    </Button>
                    <p className="text-xs text-center text-muted-foreground">Full lifetime access. Start learning today.</p>
                  </>
                ) : (
                  <>
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Your Progress</p>
                          <p className="text-2xl font-bold font-heading">33% Complete</p>
                        </div>
                        <span className="text-xs font-bold text-primary">2/6 lessons</span>
                      </div>
                      <Progress value={33} className="h-2 bg-muted" />
                    </div>
                    <Button className="w-full h-12 rounded-full text-lg font-bold">
                      Continue Learning
                    </Button>
                  </>
                )}
                
                <div className="space-y-4 pt-4 border-t border-border/40">
                  <h4 className="font-bold">This course includes:</h4>
                  <ul className="space-y-3">
                    {[
                      { icon: Play, text: "4.5 hours on-demand video" },
                      { icon: FileText, text: "12 downloadable resources" },
                      { icon: ShieldCheck, text: "Access on mobile and TV" },
                      { icon: Award, text: "Certificate of completion" }
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                        <item.icon className="h-4 w-4 text-primary" />
                        {item.text}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/60 backdrop-blur-xl">
              <CardContent className="p-6">
                <h4 className="font-bold mb-4">Instructor</h4>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                    JS
                  </div>
                  <div>
                    <h5 className="font-medium">Jason Statham</h5>
                    <p className="text-xs text-muted-foreground">Chief Security Officer</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
