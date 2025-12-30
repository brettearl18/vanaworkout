#!/usr/bin/env tsx
/**
 * Seed script for development data
 * 
 * Usage: npm run seed
 */

import { PrismaClient, UserRole } from "@prisma/client"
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

async function main() {
  console.log("🌱 Seeding database...")

  // Create admin user (you'll need to create this in Supabase Auth first)
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin User",
      role: UserRole.ADMIN,
      // Note: You'll need to set supabaseId after creating the user in Supabase Auth
    },
  })

  console.log("✅ Admin user created:", admin.email)

  // Create client users
  const client1 = await prisma.user.upsert({
    where: { email: "client1@example.com" },
    update: {},
    create: {
      email: "client1@example.com",
      name: "Client One",
      role: UserRole.CLIENT,
      clientProfile: {
        create: {
          goals: "Build muscle and strength",
        },
      },
    },
  })

  const client2 = await prisma.user.upsert({
    where: { email: "client2@example.com" },
    update: {},
    create: {
      email: "client2@example.com",
      name: "Client Two",
      role: UserRole.CLIENT,
      clientProfile: {
        create: {
          goals: "Lose weight and improve cardio",
        },
      },
    },
  })

  console.log("✅ Client users created")

  // Create a sample program
  const program = await prisma.program.create({
    data: {
      title: "4-Week Strength Program",
      description: "A comprehensive strength training program for beginners",
      weeks: 4,
      createdBy: admin.id,
      workoutTemplates: {
        create: [
          {
            name: "Upper Body Push",
            dayIndex: 0,
            order: 0,
            notes: "Focus on chest, shoulders, and triceps",
            exercises: {
              create: [
                {
                  name: "Bench Press",
                  notes: "3 sets of 8-10 reps",
                  sets: [
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2-3 min" },
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2-3 min" },
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2-3 min" },
                  ],
                  order: 0,
                },
                {
                  name: "Overhead Press",
                  notes: "3 sets of 8-10 reps",
                  sets: [
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2 min" },
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2 min" },
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2 min" },
                  ],
                  order: 1,
                },
                {
                  name: "Tricep Dips",
                  notes: "3 sets to failure",
                  sets: [
                    { reps: undefined, target: "Failure", tempo: "2-0-1", rest: "90 sec" },
                    { reps: undefined, target: "Failure", tempo: "2-0-1", rest: "90 sec" },
                    { reps: undefined, target: "Failure", tempo: "2-0-1", rest: "90 sec" },
                  ],
                  order: 2,
                },
              ],
            },
          },
          {
            name: "Lower Body",
            dayIndex: 1,
            order: 1,
            notes: "Focus on legs and glutes",
            exercises: {
              create: [
                {
                  name: "Squats",
                  notes: "4 sets of 8-10 reps",
                  sets: [
                    { reps: 8, target: "8-10", tempo: "3-0-1", rest: "3 min" },
                    { reps: 8, target: "8-10", tempo: "3-0-1", rest: "3 min" },
                    { reps: 8, target: "8-10", tempo: "3-0-1", rest: "3 min" },
                    { reps: 8, target: "8-10", tempo: "3-0-1", rest: "3 min" },
                  ],
                  order: 0,
                },
                {
                  name: "Romanian Deadlifts",
                  notes: "3 sets of 8-10 reps",
                  sets: [
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2-3 min" },
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2-3 min" },
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2-3 min" },
                  ],
                  order: 1,
                },
                {
                  name: "Leg Press",
                  notes: "3 sets of 12-15 reps",
                  sets: [
                    { reps: 12, target: "12-15", tempo: "2-0-1", rest: "90 sec" },
                    { reps: 12, target: "12-15", tempo: "2-0-1", rest: "90 sec" },
                    { reps: 12, target: "12-15", tempo: "2-0-1", rest: "90 sec" },
                  ],
                  order: 2,
                },
              ],
            },
          },
          {
            name: "Upper Body Pull",
            dayIndex: 2,
            order: 2,
            notes: "Focus on back and biceps",
            exercises: {
              create: [
                {
                  name: "Pull-ups",
                  notes: "3 sets to failure",
                  sets: [
                    { reps: undefined, target: "Failure", tempo: "2-0-1", rest: "2 min" },
                    { reps: undefined, target: "Failure", tempo: "2-0-1", rest: "2 min" },
                    { reps: undefined, target: "Failure", tempo: "2-0-1", rest: "2 min" },
                  ],
                  order: 0,
                },
                {
                  name: "Barbell Rows",
                  notes: "3 sets of 8-10 reps",
                  sets: [
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2-3 min" },
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2-3 min" },
                    { reps: 8, target: "8-10", tempo: "2-0-1", rest: "2-3 min" },
                  ],
                  order: 1,
                },
                {
                  name: "Bicep Curls",
                  notes: "3 sets of 12-15 reps",
                  sets: [
                    { reps: 12, target: "12-15", tempo: "2-0-1", rest: "60 sec" },
                    { reps: 12, target: "12-15", tempo: "2-0-1", rest: "60 sec" },
                    { reps: 12, target: "12-15", tempo: "2-0-1", rest: "60 sec" },
                  ],
                  order: 2,
                },
              ],
            },
          },
        ],
      },
    },
  })

  console.log("✅ Sample program created:", program.title)

  // Assign program to client1
  const assignment = await prisma.programAssignment.create({
    data: {
      programId: program.id,
      clientId: client1.id,
      status: "ACTIVE",
    },
  })

  console.log("✅ Program assigned to client1")

  // Create some workout sessions for client1
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const workouts = await prisma.workoutTemplate.findMany({
    where: { programId: program.id },
  })

  for (let week = 0; week < 2; week++) {
    for (const workout of workouts) {
      const sessionDate = new Date(today)
      sessionDate.setDate(sessionDate.getDate() + week * 7 + workout.dayIndex)

      await prisma.workoutSession.create({
        data: {
          clientId: client1.id,
          workoutTemplateId: workout.id,
          date: sessionDate,
          status: week === 0 && workout.dayIndex === 0 ? "NOT_STARTED" : "NOT_STARTED",
        },
      })
    }
  }

  console.log("✅ Workout sessions created")

  console.log("🎉 Seeding complete!")
}

main()
  .catch((e) => {
    console.error("❌ Error seeding:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

