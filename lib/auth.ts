import { prisma } from "./db"
import { createSupabaseServerClient } from "./supabase/server"
import { redirect } from "next/navigation"

export async function getCurrentUser() {
  try {
    const supabase = await createSupabaseServerClient()
    
    // Add timeout to prevent hanging
    const getUserPromise = supabase.auth.getUser()
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Auth timeout")), 2000)
    )

    const {
      data: { user: supabaseUser },
    } = await Promise.race([getUserPromise, timeoutPromise]) as Awaited<
      ReturnType<typeof supabase.auth.getUser>
    >

    if (!supabaseUser) {
      return null
    }

    // Optimize query - only get what we need
    const user = await prisma.user.findUnique({
      where: { supabaseId: supabaseUser.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        clientProfile: {
          select: {
            id: true,
            goals: true,
          },
        },
      },
    })

    return user
  } catch (error) {
    console.error("getCurrentUser error:", error)
    return null
  }
}

export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }
  return user
}

export async function requireAdmin() {
  const user = await requireAuth()
  if (user.role !== "ADMIN") {
    redirect("/client/home")
  }
  return user
}

export async function requireClient() {
  const user = await requireAuth()
  if (user.role !== "CLIENT") {
    redirect("/admin/dashboard")
  }
  return user
}

