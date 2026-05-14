"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { 
  ArrowLeft, Play, FileText, CheckCircle2, Clock, Globe, Users, Award, ChevronRight, ShieldCheck, Calendar, Loader2, X, BookOpen
} from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { supabase, Training, Material, Enrollment, Quiz } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth-store"
import { toast } from "sonner"

// Helper to persist/restore completed materials
function getStorageKey(enrollmentId: string) {
  return `lms_completed_materials_${enrollmentId}`
}

function loadCompletedMaterials(enrollmentId: string): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = localStorage.getItem(getStorageKey(enrollmentId))
    if (raw) return new Set(JSON.parse(raw))
  } catch {}
  return new Set()
}

function saveCompletedMaterials(enrollmentId: string, completed: Set<string>) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(getStorageKey(enrollmentId), JSON.stringify([...completed]))
  } catch {}
}

export default function TrainingDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { profile } = useAuthStore()
  const [training, setTraining] = useState<Training | null>(null)
  const [materials, setMaterials] = useState<Material[]>([])
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [enrollCount, setEnrollCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)

  // Learning state
  const [activeTab, setActiveTab] = useState("about")
  const [activeMaterial, setActiveMaterial] = useState<Material | null>(null)
  const [completedMaterials, setCompletedMaterials] = useState<Set<string>>(new Set())
  const curriculumRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchData = async () => {
      // Run ALL queries in parallel for faster loading
      const [trainingRes, materialsRes, quizzesRes, enrollCountRes, enrollmentRes] = await Promise.all([
        supabase.from('trainings').select('*').eq('id', params.id).single(),
        supabase.from('materials').select('*').eq('training_id', params.id).order('order_index', { ascending: true }),
        supabase.from('quizzes').select('*, questions(*)').eq('training_id', params.id),
        supabase.from('enrollments').select('*', { count: 'exact', head: true }).eq('training_id', params.id),
        profile
          ? supabase.from('enrollments').select('*').eq('training_id', params.id as string).eq('user_id', profile.id).maybeSingle()
          : Promise.resolve({ data: null })
      ])

      setTraining(trainingRes.data)
      setMaterials(materialsRes.data || [])
      setQuizzes(quizzesRes.data || [])
      setEnrollCount(enrollCountRes.count || 0)

      const enrollData = enrollmentRes.data as Enrollment | null
      setEnrollment(enrollData)

      // Restore completed materials from localStorage
      if (enrollData) {
        const saved = loadCompletedMaterials(enrollData.id)
        // If progress > 0 but localStorage is empty, infer from progress %
        const matList = materialsRes.data || []
        if (saved.size === 0 && enrollData.progress > 0 && matList.length > 0) {
          const completedCount = Math.round((enrollData.progress / 100) * matList.length)
          for (let i = 0; i < Math.min(completedCount, matList.length); i++) {
            saved.add(matList[i].id)
          }
          saveCompletedMaterials(enrollData.id, saved)
        }
        setCompletedMaterials(saved)
      }

      setLoading(false)
    }
    fetchData()
  }, [params.id, profile])

  const handleEnroll = async () => {
    if (!profile) return
    setEnrolling(true)
    const { data, error } = await supabase
      .from('enrollments')
      .insert({ training_id: params.id as string, user_id: profile.id, progress: 0, status: 'enrolled' })
      .select()
      .single()
    
    if (error) {
      toast.error("Failed to enroll: " + error.message)
    } else {
      setEnrollment(data)
      setEnrollCount(prev => prev + 1)
      toast.success("Successfully enrolled!")
    }
    setEnrolling(false)
  }

  const handleContinueLearning = () => {
    setActiveTab("curriculum")
    setTimeout(() => {
      curriculumRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  const handleOpenMaterial = (material: Material) => {
    if (!enrollment) {
      toast.error("Please enroll first to access materials.")
      return
    }
    setActiveMaterial(material)
  }

  const handleCompleteMaterial = useCallback(async (materialId: string) => {
    if (!enrollment) return

    const newCompleted = new Set(completedMaterials)
    newCompleted.add(materialId)
    setCompletedMaterials(newCompleted)

    // Persist to localStorage immediately
    saveCompletedMaterials(enrollment.id, newCompleted)

    // Calculate new progress
    const totalMaterials = materials.length
    const completedCount = newCompleted.size
    const newProgress = totalMaterials > 0 ? Math.round((completedCount / totalMaterials) * 100) : 0
    const newStatus = newProgress >= 100 ? 'completed' : 'in_progress'

    // Update enrollment in Supabase (without the non-existent updated_at column)
    const { data, error } = await supabase
      .from('enrollments')
      .update({ 
        progress: newProgress, 
        status: newStatus,
        ...(newStatus === 'completed' ? { completed_at: new Date().toISOString() } : {})
      })
      .eq('id', enrollment.id)
      .select()
      .single()
    
    if (error) {
      toast.error("Failed to save progress: " + error.message)
      // Revert local state on failure
      newCompleted.delete(materialId)
      setCompletedMaterials(new Set(newCompleted))
      saveCompletedMaterials(enrollment.id, newCompleted)
      return
    }
    
    if (data) {
      setEnrollment(data)
    }

    // Auto-generate certificate when training is completed
    if (newStatus === 'completed' && profile) {
      try {
        const session = await supabase.auth.getSession()
        const token = session.data.session?.access_token
        const res = await fetch('/api/certificates/generate', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ enrollment_id: enrollment.id })
        })
        if (res.ok) {
          toast.success("🎉 Congratulations! You've completed this training and earned a certificate!", { duration: 5000 })
        } else {
          console.error('Certificate API error:', await res.text())
        }
      } catch (e) {
        console.error('Certificate generation failed:', e)
      }
    } else {
      toast.success("Material completed! Progress: " + newProgress + "%")
    }
    setActiveMaterial(null)

    // Move to next material
    const currentIndex = materials.findIndex(m => m.id === materialId)
    if (currentIndex < materials.length - 1) {
      const nextMaterial = materials[currentIndex + 1]
      if (!newCompleted.has(nextMaterial.id)) {
        setTimeout(() => setActiveMaterial(nextMaterial), 500)
      }
    }
  }, [enrollment, completedMaterials, materials])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!training) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <h2 className="text-2xl font-bold">Training not found</h2>
        <Link href="/dashboard/trainings">
          <Button className="mt-4">Back to Trainings</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Material Viewer Overlay */}
      {activeMaterial && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl flex flex-col animate-in fade-in duration-300">
          <div className="h-16 border-b border-border/40 flex items-center justify-between px-6">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-primary" />
              <div>
                <h3 className="font-bold text-sm">{activeMaterial.title}</h3>
                <p className="text-xs text-muted-foreground capitalize">{activeMaterial.type} • {training.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                onClick={() => handleCompleteMaterial(activeMaterial.id)}
                className="rounded-full shadow-lg shadow-primary/20"
                disabled={completedMaterials.has(activeMaterial.id)}
              >
                {completedMaterials.has(activeMaterial.id) ? (
                  <><CheckCircle2 className="mr-2 h-4 w-4" /> Completed</>
                ) : (
                  <><CheckCircle2 className="mr-2 h-4 w-4" /> Mark as Complete</>
                )}
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setActiveMaterial(null)} className="rounded-full">
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-6 md:p-12">
            <div className="max-w-4xl mx-auto space-y-8">
              {activeMaterial.type === 'video' && activeMaterial.file_url ? (
                <div className="aspect-video rounded-2xl overflow-hidden border border-border/50 bg-black">
                  <iframe 
                    src={activeMaterial.file_url} 
                    className="w-full h-full" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen 
                  />
                </div>
              ) : activeMaterial.type === 'pdf' && activeMaterial.file_url ? (
                <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-border/50">
                  <iframe src={activeMaterial.file_url} className="w-full h-full" />
                </div>
              ) : (
                <div className="rounded-2xl border border-border/50 bg-card/40 p-8 md:p-12">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                      {activeMaterial.type === 'video' ? <Play className="h-7 w-7 text-primary" /> : <FileText className="h-7 w-7 text-primary" />}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold font-heading">{activeMaterial.title}</h2>
                      <p className="text-sm text-muted-foreground capitalize">{activeMaterial.type}</p>
                    </div>
                  </div>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-muted-foreground leading-relaxed text-lg whitespace-pre-wrap">
                      {activeMaterial.file_url 
                        ? `This material is available at: ${activeMaterial.file_url}\n\nClick "Mark as Complete" when you have finished studying this material.`
                        : `Study material: "${activeMaterial.title}"\n\nThis is a ${activeMaterial.type} material for the course "${training.title}". Review the content carefully and click "Mark as Complete" when you are done.`
                      }
                    </p>
                  </div>
                </div>
              )}

              {/* Navigation between materials */}
              <div className="flex items-center justify-between pt-4">
                {(() => {
                  const currentIdx = materials.findIndex(m => m.id === activeMaterial.id)
                  const prevMaterial = currentIdx > 0 ? materials[currentIdx - 1] : null
                  const nextMaterial = currentIdx < materials.length - 1 ? materials[currentIdx + 1] : null
                  return (
                    <>
                      <Button 
                        variant="outline" 
                        onClick={() => prevMaterial && setActiveMaterial(prevMaterial)}
                        disabled={!prevMaterial}
                        className="rounded-full"
                      >
                        <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                      </Button>
                      <span className="text-sm text-muted-foreground">{currentIdx + 1} / {materials.length}</span>
                      <Button 
                        onClick={() => nextMaterial && setActiveMaterial(nextMaterial)}
                        disabled={!nextMaterial}
                        className="rounded-full"
                      >
                        Next <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    </>
                  )
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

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
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">{training.category || 'General'}</Badge>
              {training.tags?.map(tag => (
                <Badge key={tag} variant="outline" className="border-border/50">{tag}</Badge>
              ))}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-tight">{training.title}</h1>
            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Clock className="h-4 w-4" />{materials.length} materials</div>
              <div className="flex items-center gap-2"><Users className="h-4 w-4" />{enrollCount} students</div>
              <div className="flex items-center gap-2"><Calendar className="h-4 w-4" />Updated {new Date(training.updated_at).toLocaleDateString('en', { month: 'short', year: 'numeric' })}</div>
            </div>
          </div>

          <div className="relative aspect-video rounded-3xl overflow-hidden border border-border/50 shadow-2xl">
            <Image src={training.thumbnail_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop'} alt={training.title} fill sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" priority />
          </div>

          <div ref={curriculumRef}>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="bg-muted/50 border border-border/50 p-1">
                <TabsTrigger value="about" className="rounded-md">About</TabsTrigger>
                <TabsTrigger value="curriculum" className="rounded-md">Curriculum ({materials.length})</TabsTrigger>
                {quizzes.length > 0 && (
                  <TabsTrigger value="quizzes" className="rounded-md">Quizzes ({quizzes.length})</TabsTrigger>
                )}
              </TabsList>
              <TabsContent value="about" className="mt-6 space-y-6">
                <div className="space-y-4">
                  <h3 className="text-2xl font-bold font-heading">Course Description</h3>
                  <p className="text-muted-foreground leading-relaxed text-lg">{training.description}</p>
                </div>
              </TabsContent>
              <TabsContent value="curriculum" className="mt-6">
                <div className="space-y-3">
                  {materials.map((material, index) => {
                    const isCompleted = completedMaterials.has(material.id)
                    const isLocked = !enrollment
                    return (
                      <button
                        key={material.id}
                        onClick={() => handleOpenMaterial(material)}
                        disabled={isLocked}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group text-left ${
                          isCompleted 
                            ? 'bg-green-500/5 border-green-500/20 hover:border-green-500/40'
                            : isLocked 
                              ? 'bg-card/20 border-border/30 opacity-60 cursor-not-allowed'
                              : 'bg-card/40 border-border/50 hover:border-primary/30 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                            isCompleted 
                              ? 'bg-green-500/10' 
                              : 'bg-muted/50 group-hover:bg-primary/10'
                          }`}>
                            {isCompleted ? (
                              <CheckCircle2 className="h-5 w-5 text-green-500" />
                            ) : material.type === "video" ? (
                              <Play className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                            ) : (
                              <FileText className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                            )}
                          </div>
                          <div>
                            <h4 className={`font-medium ${isCompleted ? 'text-green-400' : ''}`}>{material.title}</h4>
                            <p className="text-xs text-muted-foreground capitalize">{material.type}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isCompleted && (
                            <Badge className="bg-green-500/10 text-green-500 border-green-500/20 text-xs">Done</Badge>
                          )}
                          {!isLocked && !isCompleted && (
                            <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          )}
                        </div>
                      </button>
                    )
                  })}
                  {materials.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">No materials available yet.</div>
                  )}
                </div>
              </TabsContent>
              {quizzes.length > 0 && (
                <TabsContent value="quizzes" className="mt-6">
                  <div className="space-y-3">
                    {quizzes.map((quiz) => (
                      <div key={quiz.id} className="flex items-center justify-between p-4 rounded-2xl bg-card/40 border border-border/50 hover:border-primary/30 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                            <Award className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                          </div>
                          <div>
                            <h4 className="font-medium">{quiz.title}</h4>
                            <p className="text-xs text-muted-foreground">{quiz.questions?.length || 0} questions • {quiz.timer_minutes}min • Pass: {quiz.passing_grade}%</p>
                          </div>
                        </div>
                        {enrollment && (
                          <Link href={`/dashboard/quiz/${quiz.id}`}>
                            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                              Take Quiz
                            </Button>
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </TabsContent>
              )}
            </Tabs>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            <Card className="border-border/50 bg-card/60 backdrop-blur-xl shadow-2xl overflow-hidden">
              <CardContent className="p-6 space-y-6">
                {!enrollment ? (
                  <>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">This course is</p>
                      <p className="text-4xl font-bold font-heading text-primary">Free</p>
                    </div>
                    <Button 
                      className="w-full h-12 rounded-full text-lg font-bold shadow-xl shadow-primary/20" 
                      onClick={handleEnroll}
                      disabled={enrolling}
                    >
                      {enrolling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
                          <p className="text-2xl font-bold font-heading">{enrollment.progress}% Complete</p>
                        </div>
                        <Badge className={enrollment.status === 'completed' ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'}>
                          {enrollment.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <Progress value={enrollment.progress} className="h-2 bg-muted" />
                      <p className="text-xs text-muted-foreground">
                        {completedMaterials.size} of {materials.length} materials completed
                      </p>
                    </div>
                    {enrollment.status !== 'completed' && (
                      <Button 
                        className="w-full h-12 rounded-full text-lg font-bold shadow-lg shadow-primary/20"
                        onClick={handleContinueLearning}
                      >
                        <Play className="mr-2 h-5 w-5" />
                        Continue Learning
                      </Button>
                    )}
                    {enrollment.status === 'completed' && quizzes.length > 0 && (
                      <Link href={`/dashboard/quiz/${quizzes[0].id}`} className="block">
                        <Button className="w-full h-12 rounded-full text-lg font-bold" variant="outline">
                          <Award className="mr-2 h-5 w-5" />
                          Take Quiz
                        </Button>
                      </Link>
                    )}
                  </>
                )}
                
                <div className="space-y-4 pt-4 border-t border-border/40">
                  <h4 className="font-bold">This course includes:</h4>
                  <ul className="space-y-3">
                    {[
                      { icon: Play, text: `${materials.filter(m => m.type === 'video').length} video materials` },
                      { icon: FileText, text: `${materials.filter(m => m.type !== 'video').length} documents/PDFs` },
                      { icon: ShieldCheck, text: `${quizzes.length} quiz assessment${quizzes.length !== 1 ? 's' : ''}` },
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
          </div>
        </div>
      </div>
    </div>
  )
}
