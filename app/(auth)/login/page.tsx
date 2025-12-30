"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createSupabaseClient } from "@/lib/supabase/client"
import { loginSchema, type LoginInput } from "@/lib/validations/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"

export default function LoginPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const supabase = createSupabaseClient()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })

  const getErrorMessage = (error: any): string => {
    const errorMessage = error?.message || ""
    const errorCode = error?.status || error?.code || ""
    
    // Map Supabase error messages to user-friendly messages
    if (errorMessage.includes("Invalid login credentials") || 
        errorMessage.includes("invalid_credentials") ||
        errorMessage.includes("Email not confirmed") ||
        errorMessage.toLowerCase().includes("password")) {
      return "Invalid email or password. Please check your credentials and try again."
    }
    
    // Handle rate limiting errors
    if (errorMessage.includes("rate limit") || 
        errorMessage.includes("Rate limit") ||
        errorMessage.includes("Request rate limit") ||
        errorCode === "429" ||
        error?.status === 429) {
      return "Too many login attempts. The rate limit will reset automatically in 15-60 minutes. You can also try: using a different network, or checking Supabase Dashboard > Settings > API for rate limit settings."
    }
    
    if (errorMessage.includes("Email rate limit")) {
      return "Too many login attempts. The rate limit will reset automatically in 15-60 minutes. You can also try: using a different network, or checking Supabase Dashboard > Settings > API for rate limit settings."
    }
    
    if (errorMessage.includes("network") || errorMessage.includes("fetch")) {
      return "Network error. Please check your connection and try again."
    }
    
    // Return a generic message for unknown errors
    return errorMessage || "Failed to sign in. Please try again."
  }

  const quickLogin = async (email: string, password: string) => {
    setIsLoading(true)
    setAuthError(null)
    
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (error) {
        const friendlyMessage = getErrorMessage(error)
        setAuthError(friendlyMessage)
        toast({
          title: "Sign in failed",
          description: friendlyMessage,
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      if (authData.user) {
        // Sync user in parallel with redirect preparation
        const syncPromise = fetch("/api/auth/sync-user", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }).catch((err) => {
          console.error("Sync user error:", err)
          return null
        })

        // Determine redirect path immediately (default to client)
        let redirectPath = "/client/home"
        
        // Wait for sync with timeout
        try {
          const response = await Promise.race([
            syncPromise,
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error("Sync timeout")), 2000)
            )
          ]) as Response | null

          if (response?.ok) {
            const { role } = await response.json()
            redirectPath = role === "ADMIN" ? "/admin/dashboard" : "/client/home"
          }
        } catch (syncError) {
          console.warn("User sync delayed, redirecting anyway:", syncError)
        }

        // Redirect immediately
        router.push(redirectPath)
        router.refresh()
      }
    } catch (error: any) {
      setIsLoading(false)
      const friendlyMessage = getErrorMessage(error)
      setAuthError(friendlyMessage)
      toast({
        title: "Sign in failed",
        description: friendlyMessage,
        variant: "destructive",
      })
    }
  }

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true)
    setAuthError(null) // Clear any previous errors
    
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (error) {
        const friendlyMessage = getErrorMessage(error)
        setAuthError(friendlyMessage)
        toast({
          title: "Sign in failed",
          description: friendlyMessage,
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      if (authData.user) {
        // Sync user in parallel with redirect preparation
        const syncPromise = fetch("/api/auth/sync-user", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }).catch((err) => {
          console.error("Sync user error:", err)
          // Don't block login if sync fails - it will retry on next page load
          return null
        })

        // Determine redirect path immediately (default to client)
        let redirectPath = "/client/home"
        
        // Wait for sync with timeout
        try {
          const response = await Promise.race([
            syncPromise,
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error("Sync timeout")), 2000)
            )
          ]) as Response | null

          if (response?.ok) {
            const { role } = await response.json()
            redirectPath = role === "ADMIN" ? "/admin/dashboard" : "/client/home"
          }
        } catch (syncError) {
          // Sync failed or timed out - proceed with default redirect
          console.warn("User sync delayed, redirecting anyway:", syncError)
        }

        // Redirect immediately
        router.push(redirectPath)
        router.refresh()
      }
    } catch (error: any) {
      setIsLoading(false)
      const friendlyMessage = getErrorMessage(error)
      setAuthError(friendlyMessage)
      toast({
        title: "Sign in failed",
        description: friendlyMessage,
        variant: "destructive",
      })
    }
  }

  return (
    <>
      <style jsx global>{`
        input::placeholder {
          color: #a4a2a2 !important;
        }
      `}</style>
      <div 
        className="flex min-h-screen items-center justify-center px-4 py-12"
        style={{ 
          backgroundColor: "#fafafa",
          backgroundImage: "linear-gradient(180deg, #fafafa 0%, #ffffff 100%)",
          fontFamily: "Poppins, sans-serif"
        }}
      >
      <Card 
        className="w-full max-w-md border-0 shadow-lg"
        style={{ 
          backgroundColor: "#ffffff",
          borderRadius: "12px"
        }}
      >
        <CardHeader className="pb-6">
          <CardDescription 
            className="text-center"
            style={{ 
              fontSize: "14px",
              fontWeight: 400,
              lineHeight: "24px",
              color: "#0d0d12",
              margin: 0
            }}
          >
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label 
                htmlFor="email" 
                style={{ 
                  fontSize: "14px",
                  fontWeight: 600,
                  lineHeight: "24px",
                  color: "#0d0d12",
                  display: "block"
                }}
              >
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full"
                style={{
                  fontSize: "14px",
                  fontWeight: 400,
                  lineHeight: "24px",
                  color: "#0d0d12",
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  padding: "12px 16px",
                  outline: "none",
                  transition: "all 0.2s"
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#007aff"
                  e.target.style.boxShadow = "0 0 0 3px rgba(0, 122, 255, 0.1)"
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e5e7eb"
                  e.target.style.boxShadow = "none"
                }}
                {...register("email")}
              />
              {errors.email && (
                <p 
                  className="text-sm mt-1"
                  style={{ 
                    color: "#ef5c5c",
                    fontSize: "14px",
                    fontWeight: 400,
                    lineHeight: "24px"
                  }}
                >
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label 
                htmlFor="password"
                style={{ 
                  fontSize: "14px",
                  fontWeight: 600,
                  lineHeight: "24px",
                  color: "#0d0d12",
                  display: "block"
                }}
              >
                Password
              </Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full"
                style={{
                  fontSize: "14px",
                  fontWeight: 400,
                  lineHeight: "24px",
                  color: "#0d0d12",
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  padding: "12px 16px",
                  outline: "none",
                  transition: "all 0.2s"
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#007aff"
                  e.target.style.boxShadow = "0 0 0 3px rgba(0, 122, 255, 0.1)"
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e5e7eb"
                  e.target.style.boxShadow = "none"
                }}
                {...register("password")}
              />
              {errors.password && (
                <p 
                  className="text-sm mt-1"
                  style={{ 
                    color: "#ef5c5c",
                    fontSize: "14px",
                    fontWeight: 400,
                    lineHeight: "24px"
                  }}
                >
                  {errors.password.message}
                </p>
              )}
            </div>
            
            {/* Authentication Error Display */}
            {authError && (
              <div 
                className="rounded-[8px] p-4 border"
                style={{
                  backgroundColor: "#fef2f2",
                  borderColor: "#fecaca",
                  color: "#991b1b"
                }}
              >
                <p 
                  className="text-sm font-medium mb-2"
                  style={{ 
                    fontSize: "14px",
                    fontWeight: 500,
                    lineHeight: "20px",
                    color: "#991b1b"
                  }}
                >
                  {authError}
                </p>
                {authError.includes("rate limit") && (
                  <div className="mt-2 pt-2 border-t border-red-200">
                    <p 
                      className="text-xs"
                      style={{ 
                        fontSize: "12px",
                        fontWeight: 400,
                        lineHeight: "16px",
                        color: "#991b1b",
                        opacity: 0.8
                      }}
                    >
                      💡 Quick fixes: Wait 15-60 minutes, try a different network, or check Supabase Dashboard settings.
                    </p>
                  </div>
                )}
              </div>
            )}
            
            <Button 
              type="submit" 
              size="lg"
              className="w-full mt-6" 
              disabled={isLoading}
              style={{
                fontSize: "16px",
                fontWeight: 500,
                lineHeight: "20.8px",
                color: "#ffffff",
                backgroundColor: isLoading ? "#a4a2a2" : "#1f1f1f",
                border: "none",
                borderRadius: "8px",
                padding: "12px 24px",
                cursor: isLoading ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)"
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = "#0d0d12"
                  e.currentTarget.style.boxShadow = "0 4px 8px rgba(0, 0, 0, 0.15)"
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = "#1f1f1f"
                  e.currentTarget.style.boxShadow = "0 2px 4px rgba(0, 0, 0, 0.1)"
                }
              }}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* Development Quick Login Buttons */}
          {process.env.NODE_ENV === "development" && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p 
                className="text-xs font-medium mb-3 text-center"
                style={{ 
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "#666d80",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px"
                }}
              >
                🚀 Dev Quick Login
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  onClick={() => quickLogin("admin@example.com", "admin123")}
                  disabled={isLoading}
                  className="text-xs py-2"
                  style={{
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#ffffff",
                    backgroundColor: isLoading ? "#a4a2a2" : "#007aff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    cursor: isLoading ? "not-allowed" : "pointer",
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={(e) => {
                    if (!isLoading) {
                      e.currentTarget.style.backgroundColor = "#0056b3"
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isLoading) {
                      e.currentTarget.style.backgroundColor = "#007aff"
                    }
                  }}
                >
                  Admin
                </Button>
                <Button
                  type="button"
                  onClick={() => quickLogin("client1@example.com", "client1!@#")}
                  disabled={isLoading}
                  className="text-xs py-2"
                  style={{
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#ffffff",
                    backgroundColor: isLoading ? "#a4a2a2" : "#00d261",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    cursor: isLoading ? "not-allowed" : "pointer",
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={(e) => {
                    if (!isLoading) {
                      e.currentTarget.style.backgroundColor = "#00b050"
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isLoading) {
                      e.currentTarget.style.backgroundColor = "#00d261"
                    }
                  }}
                >
                  Client 1
                </Button>
                <Button
                  type="button"
                  onClick={() => quickLogin("client2@example.com", "client2!@#")}
                  disabled={isLoading}
                  className="text-xs py-2"
                  style={{
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#ffffff",
                    backgroundColor: isLoading ? "#a4a2a2" : "#ff9900",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    cursor: isLoading ? "not-allowed" : "pointer",
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={(e) => {
                    if (!isLoading) {
                      e.currentTarget.style.backgroundColor = "#e68900"
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isLoading) {
                      e.currentTarget.style.backgroundColor = "#ff9900"
                    }
                  }}
                >
                  Client 2
                </Button>
              </div>
              <p 
                className="text-xs text-center mt-2"
                style={{ 
                  fontSize: "10px",
                  fontWeight: 400,
                  color: "#999999",
                  fontStyle: "italic"
                }}
              >
                Only visible in development mode
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    </>
  )
}

