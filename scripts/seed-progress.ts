#!/usr/bin/env tsx
/**
 * Seed script for 3 weeks of completed workout progress data for client1
 * 
 * Usage: npm run seed-progress
 */

import { PrismaClient } from "@prisma/client"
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
  console.log("🌱 Seeding 3 weeks of workout progress for client1...")

  // Find client1
  const client1 = await prisma.user.findUnique({
    where: { email: "client1@example.com" },
    include: {
      assignments: {
        where: { status: "ACTIVE" },
        include: {
          program: {
            include: {
              workoutTemplates: {
                include: {
                  exercises: {
                    orderBy: { order: "asc" },
                  },
                },
                orderBy: { order: "asc" },
              },
            },
          },
        },
      },
    },
  })

  if (!client1) {
    console.error("❌ client1@example.com not found. Please run npm run seed first.")
    process.exit(1)
  }

  if (client1.assignments.length === 0) {
    console.error("❌ No active program assignment found for client1. Please assign a program first.")
    process.exit(1)
  }

  const assignment = client1.assignments[0]
  const program = assignment.program

  console.log(`✅ Found client: ${client1.name || client1.email}`)
  console.log(`✅ Found program: ${program.title}`)
  console.log(`✅ Found ${program.workoutTemplates.length} workout templates`)

  // Delete existing completed sessions for client1 to avoid duplicates
  await prisma.workoutSession.deleteMany({
    where: {
      clientId: client1.id,
      status: "COMPLETED",
    },
  })

  console.log("🧹 Cleaned up existing completed sessions")

  // Create 3 weeks of completed workouts (going back in time)
  const today = new Date()
  today.setHours(18, 0, 0, 0) // Set to 6 PM for realistic completion times

  const completedSessions = []

  for (let week = 0; week < 3; week++) {
    for (const workout of program.workoutTemplates) {
      // Calculate date (going back in time, 3 weeks ago to 1 week ago)
      const sessionDate = new Date(today)
      sessionDate.setDate(sessionDate.getDate() - (3 - week) * 7 - (6 - workout.dayIndex))
      sessionDate.setHours(18 - Math.floor(Math.random() * 2), Math.floor(Math.random() * 60), 0, 0)

      const startedAt = new Date(sessionDate)
      startedAt.setHours(startedAt.getHours() - 1) // Started 1 hour before completion

      const completedAt = new Date(sessionDate)

      // Create workout session
      const session = await prisma.workoutSession.create({
        data: {
          clientId: client1.id,
          workoutTemplateId: workout.id,
          date: sessionDate,
          status: "COMPLETED",
          startedAt,
          completedAt,
        },
      })

      // Create set logs for each exercise with progressive overload
      for (const exercise of workout.exercises) {
        const sets = Array.isArray(exercise.sets) ? exercise.sets : []
        
        // Base weights that increase over time (progressive overload)
        const baseWeights: Record<string, number> = {
          "Bench Press": 60 + week * 5, // Start at 60kg, add 5kg per week
          "Overhead Press": 30 + week * 2.5,
          "Tricep Dips": 0, // Bodyweight
          "Squats": 80 + week * 7.5,
          "Romanian Deadlifts": 70 + week * 5,
          "Leg Press": 100 + week * 10,
          "Pull-ups": 0, // Bodyweight
          "Barbell Rows": 50 + week * 5,
          "Bicep Curls": 12.5 + week * 2.5,
        }

        const baseWeight = baseWeights[exercise.name] || 20 + week * 3

        for (let setIdx = 0; setIdx < sets.length; setIdx++) {
          const set = sets[setIdx] as any
          const targetReps = set.reps || 10
          
          // Vary reps slightly (within target range)
          const actualReps = targetReps + Math.floor(Math.random() * 3) - 1
          
          // Vary weight slightly per set (first set might be heavier, later sets lighter)
          const weightVariation = setIdx === 0 ? 0 : -Math.random() * 2
          const actualWeight = baseWeight + weightVariation
          
          // RPE varies between 7-9
          const rpe = 7 + Math.floor(Math.random() * 3)

          await prisma.setLog.create({
            data: {
              workoutSessionId: session.id,
              exerciseName: exercise.name,
              setNumber: setIdx + 1,
              reps: actualReps,
              weight: actualWeight > 0 ? Math.round(actualWeight * 2) / 2 : null, // Round to 0.5kg
              rpe,
              completed: true,
            },
          })
        }
      }

      completedSessions.push(session)
      console.log(`✅ Created completed session: ${workout.name} - ${sessionDate.toLocaleDateString()}`)
    }
  }

  console.log(`\n🎉 Successfully created ${completedSessions.length} completed workout sessions!`)
  console.log(`📊 Progress data is now available for viewing in the Progress page.`)
}

main()
  .catch((e) => {
    console.error("❌ Error seeding progress:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

