#!/usr/bin/env tsx
/**
 * Setup Users Script
 * 
 * This script helps link Supabase Auth users to your database.
 * 
 * Usage:
 *   1. Create users in Supabase Auth Dashboard first
 *   2. Run: npm run setup-users
 *   3. Enter the Supabase User UIDs when prompted
 */

import { PrismaClient, UserRole } from "@prisma/client"
import * as readline from "readline"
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

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

function question(query: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(query, resolve)
  })
}

async function main() {
  console.log("🔐 User Setup Script")
  console.log("==================\n")
  console.log("First, make sure you've created users in Supabase Auth Dashboard:")
  console.log("1. Go to: Authentication > Users")
  console.log("2. Create users with these emails:")
  console.log("   - admin@example.com (set role to ADMIN)")
  console.log("   - client1@example.com (set role to CLIENT)")
  console.log("   - client2@example.com (set role to CLIENT)\n")

  const continueSetup = await question("Have you created the users in Supabase Auth? (y/n): ")
  if (continueSetup.toLowerCase() !== "y") {
    console.log("\n❌ Please create the users in Supabase Auth first, then run this script again.")
    rl.close()
    process.exit(0)
  }

  console.log("\n📋 Now we'll link them to your database.")
  console.log("You can find the User UID in Supabase Dashboard > Authentication > Users\n")

  // Admin user
  console.log("--- ADMIN USER ---")
  const adminEmail = await question("Admin email (default: admin@example.com): ") || "admin@example.com"
  const adminName = await question("Admin name (default: Admin User): ") || "Admin User"
  const adminSupabaseId = await question("Admin Supabase User UID: ")

  if (!adminSupabaseId) {
    console.log("❌ Supabase UID is required")
    rl.close()
    process.exit(1)
  }

  // Create or update admin
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      supabaseId: adminSupabaseId,
      name: adminName,
      role: UserRole.ADMIN,
    },
    create: {
      email: adminEmail,
      name: adminName,
      role: UserRole.ADMIN,
      supabaseId: adminSupabaseId,
    },
  })

  console.log(`✅ Admin user created/updated: ${admin.email} (ID: ${admin.id})\n`)

  // Client 1
  console.log("--- CLIENT 1 ---")
  const client1Email = await question("Client 1 email (default: client1@example.com): ") || "client1@example.com"
  const client1Name = await question("Client 1 name (default: Client One): ") || "Client One"
  const client1SupabaseId = await question("Client 1 Supabase User UID: ")

  if (client1SupabaseId) {
    const client1 = await prisma.user.upsert({
      where: { email: client1Email },
      update: {
        supabaseId: client1SupabaseId,
        name: client1Name,
        role: UserRole.CLIENT,
      },
      create: {
        email: client1Email,
        name: client1Name,
        role: UserRole.CLIENT,
        supabaseId: client1SupabaseId,
        clientProfile: {
          create: {
            goals: "Build muscle and strength",
          },
        },
      },
    })
    console.log(`✅ Client 1 created/updated: ${client1.email} (ID: ${client1.id})\n`)
  }

  // Client 2
  console.log("--- CLIENT 2 (Optional) ---")
  const addClient2 = await question("Add client 2? (y/n): ")
  if (addClient2.toLowerCase() === "y") {
    const client2Email = await question("Client 2 email (default: client2@example.com): ") || "client2@example.com"
    const client2Name = await question("Client 2 name (default: Client Two): ") || "Client Two"
    const client2SupabaseId = await question("Client 2 Supabase User UID: ")

    if (client2SupabaseId) {
      const client2 = await prisma.user.upsert({
        where: { email: client2Email },
        update: {
          supabaseId: client2SupabaseId,
          name: client2Name,
          role: UserRole.CLIENT,
        },
        create: {
          email: client2Email,
          name: client2Name,
          role: UserRole.CLIENT,
          supabaseId: client2SupabaseId,
          clientProfile: {
            create: {
              goals: "Lose weight and improve cardio",
            },
          },
        },
      })
      console.log(`✅ Client 2 created/updated: ${client2.email} (ID: ${client2.id})\n`)
    }
  }

  console.log("\n🎉 User setup complete!")
  console.log("\nYou can now:")
  console.log("1. Log in at http://localhost:3000/login")
  console.log("2. Use the emails and passwords you set in Supabase Auth")
  console.log("3. Run 'npm run seed' to add sample programs and workouts")

  rl.close()
}

main()
  .catch((e) => {
    console.error("❌ Error:", e)
    rl.close()
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

