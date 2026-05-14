"use client"

import { useEffect, useState } from "react"
import { Plus, Search, Edit2, Trash2, Loader2, MoreVertical, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { supabase, Quiz, Training, Question } from "@/lib/supabase"
import { toast } from "sonner"

export default function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState<(Quiz & { training?: Training; questions?: Question[] })[]>([])
  const [trainings, setTrainings] = useState<Training[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // Quiz form
  const [form, setForm] = useState({
    training_id: "",
    title: "",
    timer_minutes: 15,
    passing_grade: 70
  })

  // Question management
  const [questionDialogOpen, setQuestionDialogOpen] = useState(false)
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [qForm, setQForm] = useState({ text: "", options: "", correct_answer: "" })
  const [savingQ, setSavingQ] = useState(false)

  const fetchData = async () => {
    const [quizzesResult, trainingsResult] = await Promise.all([
      supabase.from('quizzes').select('*, training:trainings(id, title), questions(*)').order('created_at', { ascending: false }),
      supabase.from('trainings').select('id, title').order('title')
    ])
    setQuizzes(quizzesResult.data || [])
    setTrainings(trainingsResult.data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const openCreateDialog = () => {
    setEditingQuiz(null)
    setForm({ training_id: "", title: "", timer_minutes: 15, passing_grade: 70 })
    setDialogOpen(true)
  }

  const openEditDialog = (q: Quiz) => {
    setEditingQuiz(q)
    setForm({ training_id: q.training_id, title: q.title, timer_minutes: q.timer_minutes, passing_grade: q.passing_grade })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.training_id) {
      toast.error("Title and Training are required")
      return
    }
    setSaving(true)

    const payload = {
      training_id: form.training_id,
      title: form.title,
      timer_minutes: form.timer_minutes,
      passing_grade: form.passing_grade
    }

    if (editingQuiz) {
      const { error } = await supabase.from('quizzes').update(payload).eq('id', editingQuiz.id)
      if (error) toast.error("Failed: " + error.message)
      else toast.success("Quiz updated!")
    } else {
      const { error } = await supabase.from('quizzes').insert(payload)
      if (error) toast.error("Failed: " + error.message)
      else toast.success("Quiz created!")
    }

    setSaving(false)
    setDialogOpen(false)
    fetchData()
  }

  const handleDelete = async () => {
    if (!deleteId) return
    // Delete questions first
    await supabase.from('questions').delete().eq('quiz_id', deleteId)
    const { error } = await supabase.from('quizzes').delete().eq('id', deleteId)
    if (error) toast.error("Failed: " + error.message)
    else toast.success("Quiz deleted!")
    setDeleteId(null)
    fetchData()
  }

  const openQuestionManager = async (quizId: string) => {
    setSelectedQuizId(quizId)
    const { data } = await supabase.from('questions').select('*').eq('quiz_id', quizId).order('created_at')
    setQuestions(data || [])
    setQForm({ text: "", options: "", correct_answer: "" })
    setQuestionDialogOpen(true)
  }

  const handleAddQuestion = async () => {
    if (!selectedQuizId || !qForm.text.trim() || !qForm.options.trim() || !qForm.correct_answer.trim()) {
      toast.error("All fields are required")
      return
    }
    setSavingQ(true)

    const options = qForm.options.split('\n').map(o => o.trim()).filter(Boolean)
    if (options.length < 2) {
      toast.error("Provide at least 2 options (one per line)")
      setSavingQ(false)
      return
    }

    const { data, error } = await supabase
      .from('questions')
      .insert({
        quiz_id: selectedQuizId,
        text: qForm.text,
        options: JSON.stringify(options),
        correct_answer: qForm.correct_answer
      })
      .select()
      .single()

    if (error) toast.error("Failed: " + error.message)
    else {
      toast.success("Question added!")
      setQuestions(prev => [...prev, data])
      setQForm({ text: "", options: "", correct_answer: "" })
    }
    setSavingQ(false)
  }

  const handleDeleteQuestion = async (qId: string) => {
    const { error } = await supabase.from('questions').delete().eq('id', qId)
    if (error) toast.error("Failed: " + error.message)
    else {
      toast.success("Question deleted!")
      setQuestions(prev => prev.filter(q => q.id !== qId))
    }
  }

  const filtered = quizzes.filter(q =>
    q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (q.training?.title || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">Manage Quizzes</h1>
          <p className="text-muted-foreground mt-1">Create and manage quizzes and questions.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search..." className="pl-10 bg-card/50 border-border/50" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <Button className="rounded-full shadow-lg shadow-primary/20" onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" /> Add Quiz
          </Button>
        </div>
      </div>

      <Card className="border-border/50 bg-card/40 backdrop-blur-xl overflow-hidden">
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40">
              <tr>
                <th className="px-6 py-4">Quiz</th>
                <th className="px-6 py-4 hidden md:table-cell">Training</th>
                <th className="px-6 py-4">Questions</th>
                <th className="px-6 py-4 hidden md:table-cell">Timer / Pass</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map(q => (
                <tr key={q.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-bold">{q.title}</td>
                  <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">{q.training?.title || '-'}</td>
                  <td className="px-6 py-4">
                    <Badge className="bg-primary/10 text-primary border-primary/20">{q.questions?.length || 0}</Badge>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">{q.timer_minutes}m / {q.passing_grade}%</td>
                  <td className="px-6 py-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                        <MoreVertical className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(q)}>
                          <Edit2 className="mr-2 h-4 w-4" /> Edit Quiz
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openQuestionManager(q.id)}>
                          <HelpCircle className="mr-2 h-4 w-4" /> Manage Questions
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(q.id)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">No quizzes found.</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Create/Edit Quiz Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingQuiz ? 'Edit Quiz' : 'Create Quiz'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="bg-background/50" />
            </div>
            <div className="space-y-2">
              <Label>Training *</Label>
              <Select value={form.training_id} onValueChange={v => setForm(f => ({ ...f, training_id: v }))}>
                <SelectTrigger className="bg-background/50"><SelectValue placeholder="Select training" /></SelectTrigger>
                <SelectContent>
                  {trainings.map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Timer (minutes)</Label>
                <Input type="number" value={form.timer_minutes} onChange={e => setForm(f => ({ ...f, timer_minutes: parseInt(e.target.value) || 15 }))} className="bg-background/50" />
              </div>
              <div className="space-y-2">
                <Label>Passing Grade (%)</Label>
                <Input type="number" value={form.passing_grade} onChange={e => setForm(f => ({ ...f, passing_grade: parseInt(e.target.value) || 70 }))} className="bg-background/50" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingQuiz ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Question Manager Dialog */}
      <Dialog open={questionDialogOpen} onOpenChange={setQuestionDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Manage Questions</DialogTitle>
            <DialogDescription>{questions.length} question(s) in this quiz</DialogDescription>
          </DialogHeader>

          {/* Existing Questions */}
          <div className="space-y-3 max-h-[300px] overflow-auto">
            {questions.map((q, i) => {
              const opts: string[] = typeof q.options === 'string' ? JSON.parse(q.options) : q.options
              return (
                <div key={q.id} className="p-4 rounded-xl bg-muted/30 border border-border/40 space-y-2">
                  <div className="flex justify-between items-start">
                    <p className="font-medium text-sm">{i + 1}. {q.text}</p>
                    <Button variant="ghost" size="sm" className="text-destructive h-7 px-2" onClick={() => handleDeleteQuestion(q.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {opts.map((opt, j) => (
                      <Badge key={j} variant={opt === q.correct_answer ? 'default' : 'outline'} className="text-[10px]">
                        {opt === q.correct_answer ? '✓ ' : ''}{opt}
                      </Badge>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Add Question Form */}
          <div className="space-y-4 border-t border-border/40 pt-4">
            <h4 className="font-bold">Add New Question</h4>
            <div className="space-y-2">
              <Label>Question Text</Label>
              <Input value={qForm.text} onChange={e => setQForm(f => ({ ...f, text: e.target.value }))} placeholder="Enter the question..." className="bg-background/50" />
            </div>
            <div className="space-y-2">
              <Label>Options (one per line)</Label>
              <Textarea value={qForm.options} onChange={e => setQForm(f => ({ ...f, options: e.target.value }))} rows={4} placeholder={"Option A\nOption B\nOption C\nOption D"} className="bg-background/50" />
            </div>
            <div className="space-y-2">
              <Label>Correct Answer (must match exactly one option)</Label>
              <Input value={qForm.correct_answer} onChange={e => setQForm(f => ({ ...f, correct_answer: e.target.value }))} placeholder="Type the correct option exactly..." className="bg-background/50" />
            </div>
            <Button onClick={handleAddQuestion} disabled={savingQ} className="w-full">
              {savingQ && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Question
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Quiz?</DialogTitle>
            <DialogDescription>This will also delete all associated questions.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
