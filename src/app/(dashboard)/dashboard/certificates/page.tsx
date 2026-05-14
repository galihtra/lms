"use client"

import { useEffect, useState, useMemo, useCallback } from "react"
import { Award, Download, Search, ShieldCheck, Eye, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { supabase, Certificate } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth-store"
import { downloadCertificatePDF, getCertificateDataURL } from "@/lib/certificate-pdf"

export default function CertificatesPage() {
  const { profile } = useAuthStore()
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null)
  const [previewDataURL, setPreviewDataURL] = useState<string>("")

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

  const filteredCerts = useMemo(() => certificates.filter(c => {
    const title = c.enrollment?.training?.title || ''
    return title.toLowerCase().includes(searchQuery.toLowerCase())
  }), [certificates, searchQuery])

  const getCertData = useCallback((cert: Certificate) => ({
    recipientName: profile?.name || 'Student',
    trainingTitle: cert.enrollment?.training?.title || 'Training Program',
    category: cert.enrollment?.training?.category || 'General',
    issuedDate: new Date(cert.generated_at).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }),
    certificateId: `CERT-${cert.id.slice(0, 8).toUpperCase()}`
  }), [profile])

  const handleDownload = useCallback((cert: Certificate) => {
    downloadCertificatePDF(getCertData(cert))
  }, [getCertData])

  const handlePreview = useCallback((cert: Certificate) => {
    setPreviewCert(cert)
    const dataURL = getCertificateDataURL(getCertData(cert))
    setPreviewDataURL(dataURL)
  }, [getCertData])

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
            <div
              key={cert.id}
              className="animate-in fade-in zoom-in-95 duration-300"
              style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'backwards' }}
            >
              <Card className="group overflow-hidden border-border/50 bg-card/40 backdrop-blur-xl hover:border-primary/50 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10">
                {/* Certificate Preview Thumbnail */}
                <div className="relative aspect-[1.414/1] overflow-hidden bg-slate-900 m-4 rounded-xl border border-border/40 cursor-pointer" onClick={() => handlePreview(cert)}>
                  {/* Decorative certificate preview */}
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-slate-900 to-amber-500/5" />
                  
                  {/* Gold border simulation */}
                  <div className="absolute inset-2 rounded-lg border border-amber-500/30" />
                  
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3">
                    {/* LMS badge */}
                    <div className="px-3 py-0.5 rounded bg-indigo-500/15 text-[8px] font-bold text-indigo-400 tracking-wider">LMS</div>
                    
                    {/* Title */}
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-slate-200 tracking-widest">CERTIFICATE</h4>
                      <p className="text-[7px] text-slate-500 tracking-wider">OF COMPLETION</p>
                    </div>
                    
                    {/* Gold line */}
                    <div className="w-12 h-px bg-gradient-to-r from-transparent via-amber-500/60 to-transparent" />
                    
                    {/* Name */}
                    <p className="text-sm font-bold text-slate-100 truncate max-w-full">{profile?.name || 'Student'}</p>
                    
                    {/* Course */}
                    <p className="text-[9px] font-semibold text-indigo-400 line-clamp-2">{cert.enrollment?.training?.title || 'Certificate'}</p>
                    
                    {/* Date */}
                    <p className="text-[7px] text-slate-500">
                      {new Date(cert.generated_at).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                    
                    {/* Cert ID */}
                    <Badge variant="outline" className="text-[6px] h-3.5 border-indigo-500/20 text-indigo-400 px-2">
                      CERT-{cert.id.slice(0, 8).toUpperCase()}
                    </Badge>
                  </div>
                  
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex gap-2">
                      <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                        <Eye className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </div>
                </div>

                <CardHeader className="p-6 pt-2">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 min-w-0 flex-1">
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
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="h-8 px-3 text-xs" onClick={() => handlePreview(cert)}>
                        <Eye className="mr-1.5 h-3.5 w-3.5" /> View
                      </Button>
                      <Button size="sm" className="h-8 px-3 text-xs shadow-lg shadow-primary/20" onClick={() => handleDownload(cert)}>
                        <Download className="mr-1.5 h-3.5 w-3.5" /> Download
                      </Button>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* Certificate Preview Modal */}
      <Dialog open={!!previewCert} onOpenChange={() => { setPreviewCert(null); setPreviewDataURL('') }}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-slate-950 border-border/50">
          <div className="relative">
            {/* Close button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 right-3 z-10 rounded-full bg-white/10 hover:bg-white/20 text-white"
              onClick={() => { setPreviewCert(null); setPreviewDataURL('') }}
            >
              <X className="h-4 w-4" />
            </Button>

            {/* PDF Preview */}
            {previewDataURL && (
              <div className="p-6">
                <iframe
                  src={previewDataURL}
                  className="w-full rounded-xl border border-border/30"
                  style={{ height: '65vh', minHeight: 400 }}
                  title="Certificate Preview"
                />
              </div>
            )}

            {/* Footer */}
            {previewCert && (
              <div className="p-6 pt-0 flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="font-bold text-white text-lg">{previewCert.enrollment?.training?.title}</h3>
                  <p className="text-sm text-slate-400">
                    Issued on {new Date(previewCert.generated_at).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}
                    {' · '}CERT-{previewCert.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>
                <Button className="shadow-xl shadow-primary/20 rounded-full px-6" onClick={() => handleDownload(previewCert)}>
                  <Download className="mr-2 h-4 w-4" /> Download PDF
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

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
