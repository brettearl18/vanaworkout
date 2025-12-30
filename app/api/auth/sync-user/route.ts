import { NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient()
    const {
      data: { user: supabaseUser },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !supabaseUser) {
      // Don't log full error details in production
      if (process.env.NODE_ENV === "development") {
        console.error("Auth error in sync-user:", authError)
      }
      return NextResponse.json(
        { 
          error: authError?.message || "Unauthorized",
          details: authError ? JSON.stringify(authError) : "No user found in session"
        },
        { status: 401 }
      )
    }

    // Find or create user in our database (optimized query)
    let user = await prisma.user.findUnique({
      where: { supabaseId: supabaseUser.id },
      select: { id: true, role: true }, // Only select what we need
    })

    if (!user) {
      // Create user from Supabase auth
      user = await prisma.user.create({
        data: {
          email: supabaseUser.email!,
          name: supabaseUser.user_metadata?.name || supabaseUser.email?.split("@")[0],
          supabaseId: supabaseUser.id,
          role: "CLIENT", // Default role
        },
        select: { id: true, role: true },
      })
    }

    return NextResponse.json({ role: user.role, userId: user.id })
  } catch (error: any) {
    console.error("Sync user error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to sync user" },
      { status: 500 }
    )
  }
}

