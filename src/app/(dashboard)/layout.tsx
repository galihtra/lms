"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { 
  Award,
  Bell, 
  BookOpen, 
  Calendar,
  LayoutDashboard, 
  LogOut, 
  Menu,
  FileText,
  Settings, 
  Shield,
  User,
  Users,
  GraduationCap,
  ChevronRight
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuthStore } from "@/store/auth-store"
import { supabase, Notification } from "@/lib/supabase"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"

const userNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/trainings", label: "My Trainings", icon: BookOpen },
  { href: "/dashboard/schedules", label: "Schedules", icon: Calendar },
  { href: "/dashboard/certificates", label: "Certificates", icon: Award },
  { href: "/dashboard/profile", label: "Profile", icon: User },
]

const adminNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/admin/trainings", label: "Manage Trainings", icon: BookOpen },
  { href: "/dashboard/admin/materials", label: "Manage Materials", icon: FileText },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
  { href: "/dashboard/admin/quizzes", label: "Manage Quizzes", icon: Shield },
  { href: "/dashboard/admin/analytics", label: "Analytics", icon: Settings },
  { href: "/dashboard/profile", label: "Profile", icon: User },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { session, profile, loading, initialize, signOut } = useAuthStore()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (!loading && !session) {
      router.push("/login")
    }
  }, [loading, session, router])

  // Redirect non-admin users away from admin pages
  useEffect(() => {
    if (!loading && profile && pathname.startsWith('/dashboard/admin')) {
      if (profile.role !== 'super_admin' && profile.role !== 'admin_training') {
        router.push("/dashboard")
      }
    }
  }, [loading, profile, pathname, router])

  useEffect(() => {
    if (!session?.user) return
    const fetchNotifications = async () => {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('is_read', false)
        .order('created_at', { ascending: false })
        .limit(5)
      setNotifications(data || [])
    }
    fetchNotifications()
  }, [session])

  if (loading || !session || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  const isAdmin = profile.role === 'super_admin' || profile.role === 'admin_training'
  const navItems = isAdmin ? adminNavItems : userNavItems
  const initials = profile.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  const handleSignOut = async () => {
    setMobileOpen(false)
    await signOut()
    window.location.href = "/login"
  }

  const handleMarkNotificationRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const NavLinks = () => (
    <>
      {navItems.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
        return (
          <Link 
            key={item.href}
            href={item.href} 
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all duration-200 ${
              isActive 
                ? 'bg-primary/10 text-primary shadow-sm' 
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <item.icon className="h-5 w-5" /> {item.label}
            {isActive && <ChevronRight className="h-4 w-4 ml-auto" />}
          </Link>
        )
      })}
    </>
  )

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-background">
      {/* Desktop Sidebar */}
      <aside className="w-full md:w-64 border-r border-border/40 bg-card/50 backdrop-blur-xl hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border/40">
          <GraduationCap className="h-6 w-6 text-primary mr-2" />
          <span className="text-xl font-bold font-heading tracking-tight">LMS</span>
          {isAdmin && (
            <Badge className="ml-2 text-[9px] bg-primary/10 text-primary border-primary/20">Admin</Badge>
          )}
        </div>
        <div className="p-4 flex-1 overflow-auto space-y-1">
          <NavLinks />
        </div>
        <div className="p-4 border-t border-border/40">
          <button 
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="h-5 w-5" /> Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border/40 bg-background/60 backdrop-blur-xl flex items-center justify-between px-4 md:px-8 sticky top-0 z-30">
          {/* Mobile menu */}
          <div className="md:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <Menu className="h-5 w-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0" showCloseButton={false}>
                <div className="h-16 flex items-center px-6 border-b border-border/40">
                  <GraduationCap className="h-6 w-6 text-primary mr-2" />
                  <span className="text-xl font-bold font-heading tracking-tight">LMS</span>
                  {isAdmin && (
                    <Badge className="ml-2 text-[9px] bg-primary/10 text-primary border-primary/20">Admin</Badge>
                  )}
                </div>
                <div className="p-4 flex-1 overflow-auto space-y-1">
                  <NavLinks />
                </div>
                <div className="p-4 border-t border-border/40">
                  <button 
                    onClick={handleSignOut}
                    className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                  >
                    <LogOut className="h-5 w-5" /> Log out
                  </button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
          
          <div className="hidden md:block flex-1">
            <p className="text-sm text-muted-foreground">
              Welcome back, <span className="font-semibold text-foreground">{profile.name}</span>
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="relative p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground">
                  <Bell className="h-5 w-5" />
                  {notifications.length > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-background" />
                  )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    No new notifications
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <DropdownMenuItem key={notif.id} onClick={() => handleMarkNotificationRead(notif.id)} className="flex flex-col items-start gap-1 cursor-pointer">
                      <span className="font-medium text-sm">{notif.title}</span>
                      <span className="text-xs text-muted-foreground line-clamp-2">{notif.message}</span>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium text-sm overflow-hidden ring-2 ring-primary/20 cursor-pointer hover:ring-primary/40 transition-all">
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.name} className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <div>
                      <p className="font-medium">{profile.name}</p>
                      <p className="text-xs text-muted-foreground">{profile.email}</p>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/dashboard/profile')}>
                  <User className="mr-2 h-4 w-4" /> Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="flex-1 p-4 md:p-8 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
