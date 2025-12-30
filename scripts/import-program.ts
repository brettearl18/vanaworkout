#!/usr/bin/env tsx
/**
 * Import Program from JSON
 * 
 * Imports a program from a JSON file
 * Usage: npm run import-program <path-to-json-file>
 * Example: npm run import-program json/program-example.json
 */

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

import { PrismaClient } from "@prisma/client"
import { extractYouTubeVideoId } from "../lib/utils/youtube"

const prisma = new PrismaClient()

interface ProgramData {
  title: string
  description?: string
  weeks?: number
  workouts: Array<{
    name: string
    dayIndex: number
    order?: number
    notes?: string
    exercises: Array<{
      exerciseId?: string
      name: string
      notes?: string
      youtubeUrl?: string
      order?: number
      sets: Array<{
        reps?: number
        target?: string
        tempo?: string
        rest?: string
      }>
    }>
  }>
}

async function importProgram(programData: ProgramData, adminId: string) {
  // Create program
  const program = await prisma.program.create({
    data: {
      title: programData.title,
      description: programData.description || null,
      weeks: programData.weeks || null,
      createdBy: adminId,
    },
  })

  console.log(`✅ Created program: ${program.title}`)

  // Create workout templates
  for (const workout of programData.workouts) {
    const workoutTemplate = await prisma.workoutTemplate.create({
      data: {
        programId: program.id,
        name: workout.name,
        dayIndex: workout.dayIndex,
        order: workout.order || 0,
        notes: workout.notes || null,
      },
    })

    console.log(`  ✅ Created workout: ${workout.name}`)

    // Create exercise templates
    for (const exercise of workout.exercises) {
      // Try to find exercise in library by name if exerciseId not provided
      let exerciseId = exercise.exerciseId || null
      if (!exerciseId && exercise.name) {
        const libraryExercise = await prisma.exercise.findFirst({
          where: { name: { equals: exercise.name, mode: "insensitive" } },
        })
        if (libraryExercise) {
          exerciseId = libraryExercise.id
          console.log(`    🔗 Linked to exercise library: ${exercise.name}`)
        }
      }

      // Extract and normalize YouTube video ID
      const youtubeUrl = exercise.youtubeUrl
        ? extractYouTubeVideoId(exercise.youtubeUrl) || null
        : null

      await prisma.exerciseTemplate.create({
        data: {
          workoutTemplateId: workoutTemplate.id,
          exerciseId: exerciseId,
          name: exercise.name,
          notes: exercise.notes || null,
          youtubeUrl: youtubeUrl,
          sets: exercise.sets || [],
          order: exercise.order || 0,
        },
      })

      console.log(`    ✅ Added exercise: ${exercise.name} (${exercise.sets?.length || 0} sets)`)
    }
  }

  return program
}

async function main() {
  const jsonFilePath = process.argv[2]

  if (!jsonFilePath) {
    console.error("❌ Error: Please provide a JSON file path")
    console.log("\nUsage: npm run import-program <path-to-json-file>")
    console.log("Example: npm run import-program json/program-example.json")
    process.exit(1)
  }

  const fullPath = path.isAbsolute(jsonFilePath)
    ? jsonFilePath
    : path.join(process.cwd(), jsonFilePath)

  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Error: File not found: ${fullPath}`)
    process.exit(1)
  }

  try {
    console.log(`📖 Reading program from: ${fullPath}\n`)

    const fileContent = fs.readFileSync(fullPath, "utf-8")
    const programData: ProgramData = JSON.parse(fileContent)

    // Validate required fields
    if (!programData.title) {
      throw new Error("Program title is required")
    }
    if (!programData.workouts || programData.workouts.length === 0) {
      throw new Error("Program must have at least one workout")
    }

    // Get admin user (or first admin)
    const admin = await prisma.user.findFirst({
      where: { role: "ADMIN" },
    })

    if (!admin) {
      throw new Error("No admin user found. Please create an admin user first.")
    }

    console.log(`👤 Using admin: ${admin.email}\n`)

    // Import program
    const program = await importProgram(programData, admin.id)

    console.log(`\n✅ Successfully imported program: ${program.title}`)
    console.log(`   Program ID: ${program.id}`)
    console.log(`   Workouts: ${programData.workouts.length}`)
    const totalExercises = programData.workouts.reduce(
      (sum, w) => sum + w.exercises.length,
      0
    )
    console.log(`   Total Exercises: ${totalExercises}`)
  } catch (error: any) {
    console.error(`❌ Error importing program:`, error.message)
    if (error instanceof SyntaxError) {
      console.error("   Invalid JSON format. Please check your file.")
    }
    process.exit(1)
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

