"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Award, Download, Search, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { supabase, Certificate } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth-store"

export default function CertificatesPage() {
  const { profile } = useAuthStore()
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (!profile) return
    const fetchCerts = async () => {
      const { data } = await supabase
        .from('certificates')
        .select('*, enrollment:enrollments(*, training:trainings(title, category, thumbnail_url))')
        .eq('user_id', profile.id)
        .order('generated_at', { ascending: false })
      setCertificates(data || [])
      setLoading(false)
    }
    fetchCerts()
  }, [profile])

  const filteredCerts = certificates.filter(c => {
    const title = c.enrollment?.training?.title || ''
    return title.toLowerCase().includes(searchQuery.toLowerCase())
  })

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-72 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">My Certificates</h1>
          <p className="text-muted-foreground mt-1">Manage and share your professional achievements.</p>
        </div>
        <div className="flex w-full md:w-auto gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search certificates..." 
              className="pl-10 bg-card/50 border-border/50"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredCerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mb-6">
            <Award className="h-10 w-10 text-muted-foreground opacity-20" />
          </div>
          <h3 className="text-xl font-bold">No certificates yet</h3>
          <p className="text-muted-foreground max-w-[300px] mt-2">
            Complete training courses to earn verified certificates.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCerts.map((cert, index) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="group overflow-hidden border-border/50 bg-card/40 backdrop-blur-xl hover:border-primary/50 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10">
                <div className="relative aspect-[1.414/1] overflow-hidden bg-muted m-4 rounded-xl border border-border/40">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-indigo-500/10" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <Award className="h-6 w-6 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold tracking-tight line-clamp-2">{cert.enrollment?.training?.title || 'Certificate'}</h4>
                      <p className="text-[10px] text-muted-foreground">
                        Issued on {new Date(cert.generated_at).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[8px] h-4 border-primary/20 text-primary">
                      CERT-{cert.id.slice(0, 8).toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <CardHeader className="p-6 pt-2">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg line-clamp-1">{cert.enrollment?.training?.title || 'Certificate'}</CardTitle>
                      <p className="text-sm text-muted-foreground font-medium">{cert.enrollment?.training?.category || 'General'}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardFooter className="p-6 pt-0 border-t border-border/40 bg-muted/20">
                  <div className="flex items-center justify-between w-full mt-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-green-500">
                      <ShieldCheck className="h-4 w-4" />
                      Verified Credential
                    </div>
                  </div>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Stats Section */}
      <Card className="border-border/50 bg-gradient-to-r from-primary/10 via-transparent to-indigo-500/10 backdrop-blur-xl">
        <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 text-center md:text-left">
            <h3 className="text-2xl font-bold font-heading">Level up your career with more skills</h3>
            <p className="text-muted-foreground max-w-[500px]">
              Complete more courses to earn verified certificates that highlight your expertise and professional growth.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="text-center">
              <p className="text-4xl font-black text-primary">{String(certificates.length).padStart(2, '0')}</p>
              <p className="text-sm text-muted-foreground font-medium mt-1">Earned</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
