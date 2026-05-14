"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Clock, HelpCircle, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, Timer, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useParams, useRouter } from "next/navigation"
import { supabase, Quiz, Question } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth-store"
import { toast } from "sonner"

export default function QuizPage() {
  const params = useParams()
  const router = useRouter()
  const { profile } = useAuthStore()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const [isStarted, setIsStarted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [score, setScore] = useState(0)

  useEffect(() => {
    const fetchQuiz = async () => {
      const { data } = await supabase
        .from('quizzes')
        .select('*, questions(*), training:trainings(id, title)')
        .eq('id', params.id)
        .single()

      if (data) {
        setQuiz(data)
        setQuestions(data.questions || [])
        setTimeLeft(data.timer_minutes * 60)
      }
      setLoading(false)
    }
    fetchQuiz()
  }, [params.id])

  useEffect(() => {
    if (isStarted && !isFinished && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
      return () => clearInterval(timer)
    } else if (timeLeft === 0 && isStarted) {
      handleFinish()
    }
  }, [isStarted, isFinished, timeLeft])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleSelectOption = (option: string) => {
    setAnswers({ ...answers, [currentQuestion]: option })
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      handleFinish()
    }
  }

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleFinish = async () => {
    if (!profile || !quiz || isFinished) return
    setSubmitting(true)
    setIsFinished(true)

    // Calculate score
    let correct = 0
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correct_answer) {
        correct++
      }
    })
    const calculatedScore = Math.round((correct / questions.length) * 100)
    setScore(calculatedScore)

    const passed = calculatedScore >= (quiz.passing_grade || 70)

    // Save to database
    const { error } = await supabase
      .from('quiz_attempts')
      .insert({
        quiz_id: quiz.id,
        user_id: profile.id,
        score: calculatedScore,
        status: passed ? 'passed' : 'failed',
        completed_at: new Date().toISOString()
      })

    if (error) {
      toast.error("Failed to save quiz result")
    }

    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!quiz || questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
        <h2 className="text-2xl font-bold">Quiz not found</h2>
        <Button className="mt-4" onClick={() => router.back()}>Go Back</Button>
      </div>
    )
  }

  if (!isStarted) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Card className="w-full max-w-lg border-border/50 bg-card/60 backdrop-blur-xl shadow-2xl">
          <CardHeader className="text-center space-y-4">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <HelpCircle className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold font-heading">{quiz.title}</CardTitle>
            <p className="text-muted-foreground">
              This quiz contains {questions.length} questions. You have {quiz.timer_minutes} minutes to complete it.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-muted/30 border border-border/40 text-center">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Time Limit</p>
                <p className="text-xl font-bold">{quiz.timer_minutes}m</p>
              </div>
              <div className="p-4 rounded-2xl bg-muted/30 border border-border/40 text-center">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Passing Grade</p>
                <p className="text-xl font-bold">{quiz.passing_grade}%</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <p className="text-sm">Once you start, the timer cannot be paused. Make sure you have a stable connection.</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full h-12 rounded-full text-lg font-bold shadow-xl shadow-primary/20" onClick={() => setIsStarted(true)}>
              Start Quiz
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  if (isFinished) {
    const passed = score >= (quiz.passing_grade || 70)
    const correctCount = questions.filter((q, i) => answers[i] === q.correct_answer).length

    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Card className="w-full max-w-lg border-border/50 bg-card/60 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className={`h-2 w-full ${passed ? 'bg-green-500' : 'bg-red-500'}`} />
          <CardHeader className="text-center space-y-4 pt-10">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 ${passed ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
              {passed ? <CheckCircle2 className="h-12 w-12" /> : <AlertCircle className="h-12 w-12" />}
            </div>
            <CardTitle className="text-4xl font-bold font-heading">{passed ? 'Congratulations!' : 'Keep Practicing!'}</CardTitle>
            <p className="text-muted-foreground">You have completed the {quiz.title}.</p>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Your Score</p>
              <p className={`text-6xl font-black ${passed ? 'text-green-500' : 'text-red-500'}`}>{score}%</p>
            </div>
            <div className="flex justify-center gap-8 text-sm">
              <div><p className="text-muted-foreground">Correct</p><p className="font-bold text-xl">{correctCount}</p></div>
              <div><p className="text-muted-foreground">Incorrect</p><p className="font-bold text-xl">{questions.length - correctCount}</p></div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 p-8">
            <Button className="w-full h-12 rounded-full font-bold" onClick={() => router.push(`/dashboard/trainings/${quiz.training_id}`)}>
              Back to Course
            </Button>
            {!passed && (
              <Button variant="outline" className="w-full h-12 rounded-full font-bold" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    )
  }

  const question = questions[currentQuestion]
  const options: string[] = typeof question.options === 'string' ? JSON.parse(question.options) : question.options
  const progress = ((currentQuestion + 1) / questions.length) * 100

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h2 className="text-2xl font-bold font-heading">{quiz.title}</h2>
          <p className="text-muted-foreground">Question {currentQuestion + 1} of {questions.length}</p>
        </div>
        <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-card/60 border border-border/50 backdrop-blur-xl shadow-lg">
          <Timer className={`h-5 w-5 ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-primary'}`} />
          <span className={`text-xl font-mono font-bold ${timeLeft < 60 ? 'text-red-500' : 'text-foreground'}`}>
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      <Progress value={progress} className="h-2 bg-muted rounded-full" />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-border/50 bg-card/60 backdrop-blur-xl shadow-2xl overflow-hidden">
            <CardHeader className="p-8">
              <h3 className="text-2xl font-medium leading-relaxed">{question.text}</h3>
            </CardHeader>
            <CardContent className="p-8 pt-0 grid gap-4">
              {options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(option)}
                  className={`w-full p-5 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between group ${
                    answers[currentQuestion] === option
                      ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                      : 'border-border/50 bg-muted/20 hover:border-primary/50 hover:bg-muted/40'
                  }`}
                >
                  <span className="text-lg">{option}</span>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    answers[currentQuestion] === option ? 'border-primary bg-primary' : 'border-muted-foreground/30'
                  }`}>
                    {answers[currentQuestion] === option && <CheckCircle2 className="h-4 w-4 text-white" />}
                  </div>
                </button>
              ))}
            </CardContent>
            <CardFooter className="p-8 border-t border-border/40 flex justify-between">
              <Button variant="ghost" size="lg" className="rounded-full px-8" onClick={handlePrev} disabled={currentQuestion === 0}>
                <ChevronLeft className="mr-2 h-5 w-5" /> Previous
              </Button>
              <Button size="lg" className="rounded-full px-8" onClick={handleNext} disabled={answers[currentQuestion] === undefined}>
                {currentQuestion === questions.length - 1 ? 'Finish Quiz' : 'Next Question'} 
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-center gap-2">
        {questions.map((_, idx) => (
          <div 
            key={idx}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              idx === currentQuestion ? 'w-8 bg-primary' : answers[idx] !== undefined ? 'bg-primary/40' : 'bg-muted'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
