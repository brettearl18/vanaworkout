#!/usr/bin/env tsx
/**
 * Check if a user exists in the database and Supabase Auth
 */

import { PrismaClient } from "@prisma/client"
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

const prisma = new PrismaClient()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

async function main() {
  const email = process.argv[2] || "client2@example.com"
  
  console.log(`🔍 Checking user: ${email}\n`)

  // Check in database
  const dbUser = await prisma.user.findUnique({
    where: { email },
  })

  if (dbUser) {
    console.log("✅ User exists in database:")
    console.log(`   ID: ${dbUser.id}`)
    console.log(`   Name: ${dbUser.name || "N/A"}`)
    console.log(`   Role: ${dbUser.role}`)
    console.log(`   Supabase ID: ${dbUser.supabaseId || "❌ NOT LINKED"}\n`)
  } else {
    console.log("❌ User NOT found in database\n")
  }

  // Check in Supabase Auth
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  const { data: authUsers, error } = await supabase.auth.admin.listUsers()
  
  if (error) {
    console.error("❌ Error fetching Supabase users:", error.message)
    return
  }

  const authUser = authUsers.users.find((u) => u.email === email)

  if (authUser) {
    console.log("✅ User exists in Supabase Auth:")
    console.log(`   ID: ${authUser.id}`)
    console.log(`   Email: ${authUser.email}`)
    console.log(`   Created: ${authUser.created_at}\n`)

    if (dbUser && dbUser.supabaseId !== authUser.id) {
      console.log("⚠️  MISMATCH: Database supabaseId doesn't match Supabase Auth ID")
      console.log(`   Database has: ${dbUser.supabaseId || "null"}`)
      console.log(`   Supabase has: ${authUser.id}`)
      console.log("\n💡 Run 'npm run setup-users' to fix this\n")
    } else if (!dbUser) {
      console.log("⚠️  User exists in Supabase but NOT in database")
      console.log("💡 The sync-user API should auto-create this, but you can also run 'npm run setup-users'\n")
    } else {
      console.log("✅ User is properly linked!\n")
    }
  } else {
    console.log("❌ User NOT found in Supabase Auth")
    console.log("\n💡 Steps to fix:")
    console.log("1. Go to Supabase Dashboard > Authentication > Users")
    console.log("2. Click 'Add user' > 'Create new user'")
    console.log(`3. Enter email: ${email}`)
    console.log("4. Set a password")
    console.log("5. Run 'npm run setup-users' to link to database\n")
  }
}

main()
  .catch((e) => {
    console.error("❌ Error:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

