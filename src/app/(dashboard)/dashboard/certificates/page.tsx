"use client"

import { motion } from "framer-motion"
import { Award, Download, ExternalLink, Search, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

const CERTIFICATES = [
  {
    id: "CERT-12345",
    title: "Cybersecurity Advanced Protection",
    date: "April 12, 2026",
    issuer: "Global Learning Academy",
    credentialId: "G-452-9981",
    thumbnail: "https://images.unsplash.com/photo-1606326666333-4799224744b5?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: "CERT-67890",
    title: "Next.js Enterprise Architecture",
    date: "March 05, 2026",
    issuer: "Vercel Certified Partner",
    credentialId: "V-NEXT-8827",
    thumbnail: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: "CERT-11223",
    title: "Product Management Foundations",
    date: "January 20, 2026",
    issuer: "Product School",
    credentialId: "PS-F-2211",
    thumbnail: "https://images.unsplash.com/photo-1542744094-24638eff58bb?q=80&w=800&auto=format&fit=crop"
  }
]

export default function CertificatesPage() {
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
            />
          </div>
          <Button variant="outline" className="border-border/50 bg-card/50">
            Verify Certificate
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {CERTIFICATES.map((cert, index) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card className="group overflow-hidden border-border/50 bg-card/40 backdrop-blur-xl hover:border-primary/50 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10">
              <div className="relative aspect-[1.414/1] overflow-hidden bg-muted m-4 rounded-xl border border-border/40">
                {/* Certificate Background Pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-indigo-500/10" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <Award className="h-6 w-6 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold tracking-tight line-clamp-2">{cert.title}</h4>
                    <p className="text-[10px] text-muted-foreground">Issued on {cert.date}</p>
                  </div>
                  <div className="pt-2">
                    <Badge variant="outline" className="text-[8px] h-4 border-primary/20 text-primary">
                      {cert.credentialId}
                    </Badge>
                  </div>
                </div>
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
                  <Button size="icon" variant="secondary" className="rounded-full">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="secondary" className="rounded-full">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardHeader className="p-6 pt-2">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg line-clamp-1">{cert.title}</CardTitle>
                    <p className="text-sm text-muted-foreground font-medium">{cert.issuer}</p>
                  </div>
                </div>
              </CardHeader>
              <CardFooter className="p-6 pt-0 border-t border-border/40 bg-muted/20">
                <div className="flex items-center justify-between w-full mt-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-green-500">
                    <ShieldCheck className="h-4 w-4" />
                    Verified Credential
                  </div>
                  <Button variant="ghost" size="sm" className="text-xs h-8">
                    View Public Link
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Stats Section */}
      <Card className="border-border/50 bg-gradient-to-r from-primary/10 via-transparent to-indigo-500/10 backdrop-blur-xl">
        <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 text-center md:text-left">
            <h3 className="text-2xl font-bold font-heading">Level up your career with more skills</h3>
            <p className="text-muted-foreground max-w-[500px]">
              Complete more courses to earn verified certificates that highlight your expertise and professional growth within the company.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="text-center">
              <p className="text-4xl font-black text-primary">03</p>
              <p className="text-sm text-muted-foreground font-medium mt-1">Earned</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-black text-indigo-500">02</p>
              <p className="text-sm text-muted-foreground font-medium mt-1">Upcoming</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
