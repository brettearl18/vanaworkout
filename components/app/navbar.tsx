"use client"

import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { createSupabaseClient } from "@/lib/supabase/client"
import { 
  LayoutDashboard, 
  Home, 
  Calendar, 
  LogOut, 
  Menu,
  X,
  User,
  Users,
  BookOpen,
  Database,
  BarChart3,
  Settings,
  Target
} from "lucide-react"
import { useState } from "react"

interface NavbarProps {
  userRole: "ADMIN" | "CLIENT"
  userName?: string | null
}

export function Navbar({ userRole, userName }: NavbarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createSupabaseClient()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  const isActive = (path: string) => pathname === path

  const adminLinks = [
    { path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/clients", label: "Clients", icon: Users },
    { path: "/admin/programs", label: "Programs", icon: BookOpen },
    { path: "/admin/exercises", label: "Exercise Library", icon: Database },
    { path: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { path: "/admin/settings", label: "Settings", icon: Settings },
  ]

  const clientLinks = [
    { path: "/client/home", label: "Home", icon: Home },
    { path: "/client/progress", label: "Progress", icon: Target },
    { path: "/client/checkin", label: "Check-In", icon: Calendar },
    { path: "/client/settings", label: "Settings", icon: Settings },
  ]

  const links = userRole === "ADMIN" ? adminLinks : clientLinks

  return (
    <nav 
      className="sticky top-0 z-50 border-b backdrop-blur-lg"
      style={{ 
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        borderColor: "#e5e7eb",
        fontFamily: "Poppins, sans-serif"
      }}
    >
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => router.push(userRole === "ADMIN" ? "/admin/dashboard" : "/client/home")}
              className="flex items-center gap-2 group"
            >
              <div 
                className="w-8 h-8 rounded-[10px] flex items-center justify-center font-bold text-[16px] transition-transform group-hover:scale-105"
                style={{ 
                  background: "linear-gradient(135deg, #1f1f1f 0%, #0d0d12 100%)",
                  color: "#ffffff"
                }}
              >
                V
              </div>
              <span 
                className="text-[18px] font-semibold hidden sm:inline-block"
                style={{ color: "#0d0d12" }}
              >
                Vana Workout
              </span>
            </button>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {links.map((link) => {
                const Icon = link.icon
                const active = isActive(link.path)
                return (
                  <button
                    key={link.path}
                    onClick={() => {
                      router.push(link.path)
                      setMobileMenuOpen(false)
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-[10px] text-[14px] font-medium transition-all ${
                      active 
                        ? "shadow-sm" 
                        : "hover:bg-[#f9fafb]"
                    }`}
                    style={{
                      backgroundColor: active ? "#f9fafb" : "transparent",
                      color: active ? "#1f1f1f" : "#666d80",
                    }}
                  >
                    <Icon className="w-4 h-4" />
                    {link.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right Side - User & Actions */}
          <div className="flex items-center gap-3">
            {/* User Profile */}
            <div className="hidden sm:flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-[#f9fafb]">
                <div 
                  className="w-7 h-7 rounded-[8px] flex items-center justify-center text-[12px] font-semibold"
                  style={{ 
                    backgroundColor: "#007aff10",
                    color: "#007aff"
                  }}
                >
                  {(userName || "U")[0].toUpperCase()}
                </div>
                <span 
                  className="text-[14px] font-medium hidden lg:inline-block"
                  style={{ color: "#0d0d12" }}
                >
                  {userName || "User"}
                </span>
              </div>
            </div>

            {/* Logout Button */}
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-[10px] hover:bg-[#f9fafb] transition-all"
              style={{ color: "#666d80" }}
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline">Logout</span>
            </Button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-[8px] hover:bg-[#f9fafb] transition-all"
              style={{ color: "#0d0d12" }}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div 
            className="md:hidden border-t py-4 animate-in slide-in-from-top"
            style={{ borderColor: "#e5e7eb" }}
          >
            <div className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon
                const active = isActive(link.path)
                return (
                  <button
                    key={link.path}
                    onClick={() => {
                      router.push(link.path)
                      setMobileMenuOpen(false)
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-[10px] text-[14px] font-medium transition-all ${
                      active ? "shadow-sm" : ""
                    }`}
                    style={{
                      backgroundColor: active ? "#f9fafb" : "transparent",
                      color: active ? "#1f1f1f" : "#666d80",
                    }}
                  >
                    <Icon className="w-5 h-5" />
                    {link.label}
                  </button>
                )
              })}
              
              {/* Mobile User Info */}
              <div className="pt-4 mt-4 border-t" style={{ borderColor: "#e5e7eb" }}>
                <div className="flex items-center gap-3 px-4 py-2">
                  <div 
                    className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[12px] font-semibold"
                    style={{ 
                      backgroundColor: "#007aff10",
                      color: "#007aff"
                    }}
                  >
                    {(userName || "U")[0].toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-medium" style={{ color: "#0d0d12" }}>
                      {userName || "User"}
                    </p>
                    <p className="text-[12px] font-normal" style={{ color: "#666d80" }}>
                      {userRole === "ADMIN" ? "Administrator" : "Client"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-[10px] text-[14px] font-medium hover:bg-[#f9fafb] transition-all mt-2"
                  style={{ color: "#ef5c5c" }}
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
