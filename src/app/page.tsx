"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, BookOpen, GraduationCap, LayoutDashboard, Sparkles, TrendingUp, Users } from "lucide-react"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground overflow-hidden selection:bg-primary/30">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 -z-10 h-full w-full bg-background">
        <div className="absolute bottom-auto left-auto right-0 top-0 h-[500px] w-[500px] -translate-x-[30%] translate-y-[20%] rounded-full bg-primary/20 opacity-50 blur-[80px]"></div>
        <div className="absolute bottom-auto left-0 right-auto top-0 h-[500px] w-[500px] translate-x-[10%] translate-y-[20%] rounded-full bg-indigo-500/20 opacity-50 blur-[80px]"></div>
      </div>

      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold font-heading tracking-tight">LMS</span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-muted-foreground">
            <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
            <Link href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</Link>
            <Link href="#pricing" className="hover:text-foreground transition-colors">Pricing</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="hidden sm:flex">Log in</Button>
            </Link>
            <Link href="/register">
              <Button className="rounded-full shadow-lg shadow-primary/20">
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="container px-4 md:px-8 py-24 md:py-32 flex flex-col items-center text-center max-w-[64rem] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            <span className="tracking-tight">Next-Gen Enterprise Learning</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading text-4xl font-bold sm:text-5xl md:text-6xl lg:text-7xl tracking-tighter"
          >
            Empowering Digital <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">Employee Learning</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-[42rem] leading-normal text-muted-foreground sm:text-xl sm:leading-8 mt-6"
          >
            Transform your workforce with an intelligent, modern, and engaging learning management system. Built for the future of enterprise education.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex gap-4 mt-10"
          >
            <Link href="/register">
              <Button size="lg" className="h-12 px-8 rounded-full shadow-lg shadow-primary/25">
                Start Learning Now
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="h-12 px-8 rounded-full bg-background/50 backdrop-blur-sm border-border">
                View Dashboard
              </Button>
            </Link>
          </motion.div>
        </section>

        {/* Dashboard Preview Section */}
        <section className="container px-4 md:px-8 pb-24 mx-auto max-w-screen-2xl">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="relative rounded-2xl md:rounded-3xl border border-border/50 bg-background/50 backdrop-blur-xl shadow-2xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-indigo-500/5"></div>
            <div className="h-10 border-b border-border/50 flex items-center px-4 gap-2 bg-muted/30">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              </div>
            </div>
            <div className="p-4 md:p-8 grid md:grid-cols-4 gap-6">
              {/* Sidebar Mock */}
              <div className="hidden md:flex flex-col gap-4 border-r border-border/50 pr-6 min-h-[400px]">
                <div className="h-8 w-24 bg-muted rounded-md mb-4"></div>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-8 w-full bg-muted/50 rounded-md flex items-center px-3">
                    <div className="w-4 h-4 rounded-sm bg-muted-foreground/20 mr-3"></div>
                    <div className="w-16 h-2 bg-muted-foreground/20 rounded-full"></div>
                  </div>
                ))}
              </div>
              
              {/* Main Content Mock */}
              <div className="md:col-span-3 flex flex-col gap-6">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="h-6 w-32 bg-foreground/10 rounded-md mb-2"></div>
                    <div className="h-4 w-48 bg-muted rounded-md"></div>
                  </div>
                  <div className="h-10 w-32 bg-primary/20 rounded-full border border-primary/30"></div>
                </div>
                
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-28 rounded-xl border border-border/50 bg-card p-4 flex flex-col justify-between hover:border-primary/50 transition-colors cursor-pointer group">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <div className="w-4 h-4 bg-primary/50 rounded-sm"></div>
                      </div>
                      <div>
                        <div className="h-6 w-16 bg-foreground/10 rounded-md mb-2"></div>
                        <div className="h-3 w-20 bg-muted rounded-md"></div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="h-64 rounded-xl border border-border/50 bg-card flex items-end p-6 gap-4">
                  {[40, 70, 45, 90, 65, 85, 100].map((h, i) => (
                    <div key={i} className="w-full bg-primary/20 rounded-t-sm" style={{ height: `${h}%` }}>
                      <div className="w-full h-full bg-gradient-to-t from-primary/10 to-primary/40 rounded-t-sm"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>
        
        {/* Features Section */}
        <section id="features" className="container px-4 md:px-8 py-24 mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold font-heading mb-4">Everything you need to learn</h2>
            <p className="text-muted-foreground max-w-[42rem] mx-auto">Powerful features to help you manage, track, and complete your corporate training effortlessly.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-[64rem] mx-auto">
            <div className="p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition-colors group">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Rich Materials</h3>
              <p className="text-muted-foreground">Access videos, PDFs, and interactive documents seamlessly in our native player.</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition-colors group">
              <div className="h-12 w-12 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500 mb-6 group-hover:scale-110 transition-transform">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Track Progress</h3>
              <p className="text-muted-foreground">Monitor learning paths and visualize completion rates with beautiful analytics.</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition-colors group">
              <div className="h-12 w-12 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-500 mb-6 group-hover:scale-110 transition-transform">
                <LayoutDashboard className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Smart Dashboard</h3>
              <p className="text-muted-foreground">A unified workspace showing upcoming schedules, deadlines, and active trainings.</p>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="border-t border-border/40 py-12 bg-background/40">
        <div className="container px-4 md:px-8 max-w-screen-2xl flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold font-heading tracking-tight">LMS</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 Digital LMS Platform. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link href="#" className="text-muted-foreground hover:text-foreground">Terms</Link>
            <Link href="#" className="text-muted-foreground hover:text-foreground">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
