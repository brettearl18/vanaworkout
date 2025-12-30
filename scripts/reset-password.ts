#!/usr/bin/env tsx
/**
 * Reset a user's password in Supabase Auth
 */

import { createClient } from "@supabase/supabase-js"
import * as fs from "fs"
import * as path from "path"

// Load .env.local file
const envPath = path.join(process.cwd(), ".env.local")
if (fs.existsSync(envPath)) {
  const envFile = fs.readFileSync(envPath, "utf-8")
  envFile.split("\n").forEach((line) => {
    const match = line.match(/^([^=:#]+)=(.*)$/)
    if (match) {
      const key = match[1].trim()
      const value = match[2].trim()
      if (!process.env[key]) {
        process.env[key] = value
      }
    }
  })
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

async function main() {
  const email = process.argv[2] || "client2@example.com"
  const newPassword = process.argv[3] || "client2!@#"

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error("❌ Missing Supabase credentials in .env.local")
    console.error("   Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY")
    process.exit(1)
  }

  console.log(`🔐 Resetting password for: ${email}`)
  console.log(`   New password: ${newPassword}\n`)

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  // Find the user by email
  const { data: authUsers, error: listError } = await supabase.auth.admin.listUsers()

  if (listError) {
    console.error("❌ Error fetching users:", listError.message)
    process.exit(1)
  }

  const user = authUsers.users.find((u) => u.email === email)

  if (!user) {
    console.error(`❌ User ${email} not found in Supabase Auth`)
    console.error("\n💡 Make sure the user exists in Supabase Dashboard > Authentication > Users")
    process.exit(1)
  }

  console.log(`✅ Found user: ${user.email} (ID: ${user.id})`)

  // Update the password
  const { data, error } = await supabase.auth.admin.updateUserById(user.id, {
    password: newPassword,
  })

  if (error) {
    console.error("❌ Error updating password:", error.message)
    process.exit(1)
  }

  console.log("\n✅ Password reset successfully!")
  console.log(`\n📧 User can now log in with:`)
  console.log(`   Email: ${email}`)
  console.log(`   Password: ${newPassword}\n`)
}

main().catch((e) => {
  console.error("❌ Error:", e)
  process.exit(1)
})


