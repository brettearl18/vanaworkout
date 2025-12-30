#!/usr/bin/env tsx
/**
 * Convert and Import Program from Custom JSON Format
 * 
 * Converts a custom program JSON format to our standard format and imports it
 * Usage: npm run convert-program <path-to-json-file>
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

// Day of week mapping
const dayMapping: Record<string, number> = {
  "Monday": 0,
  "Tuesday": 1,
  "Wednesday": 2,
  "Thursday": 3,
  "Friday": 4,
  "Saturday": 5,
  "Sunday": 6,
}

function convertRestSec(restSec: number): string {
  if (restSec >= 60) {
    const minutes = Math.floor(restSec / 60)
    const seconds = restSec % 60
    if (seconds === 0) {
      return `${minutes} min`
    }
    return `${minutes} min ${seconds} sec`
  }
  return `${restSec} sec`
}

function parseReps(reps: string): { reps?: number; target: string } {
  // Handle different rep formats:
  // "6-8" -> target: "6-8", reps: undefined
  // "8-10/leg" -> target: "8-10/leg", reps: undefined
  // "30-60s" -> target: "30-60s", reps: undefined
  // "10" -> target: "10", reps: 10
  // "12 steps each way" -> target: "12 steps each way", reps: undefined

  const trimmed = reps.trim()

  // If it's a simple number
  if (/^\d+$/.test(trimmed)) {
    return { reps: parseInt(trimmed), target: trimmed }
  }

  // If it contains range, per leg, time, or other qualifiers
  return { target: trimmed }
}

function convertExercise(exercise: any, order: number): any {
  const { reps, target } = parseReps(exercise.reps || exercise.rep || "10")
  const setsCount = exercise.sets || 1

  // Create array of sets
  const sets = Array.from({ length: setsCount }, () => ({
    reps: reps,
    target: target,
    tempo: exercise.tempo || undefined,
    rest: exercise.restSec ? convertRestSec(exercise.restSec) : exercise.rest || undefined,
  }))

  return {
    name: exercise.exercise || exercise.name,
    notes: exercise.notes || undefined,
    youtubeUrl: exercise.youtubeUrl || undefined,
    order: order,
    sets: sets,
  }
}

function convertProgram(customProgram: any): any {
  // Map schedule to workout dayIndex
  const scheduleMap = new Map<string, number>()
  if (customProgram.schedule) {
    customProgram.schedule.forEach((item: any, index: number) => {
      const dayIndex = dayMapping[item.dayOfWeek] ?? index
      scheduleMap.set(item.workoutId, dayIndex)
    })
  }

  // Convert workouts
  const workouts = customProgram.workouts.map((workout: any, workoutIndex: number) => {
    const dayIndex = scheduleMap.get(workout.id) ?? workoutIndex

    // Combine warmup, main, and optional exercises
    const allExercises: any[] = []
    let exerciseOrder = 0

    // Add warmup exercises
    if (workout.warmup && Array.isArray(workout.warmup)) {
      workout.warmup.forEach((ex: any) => {
        allExercises.push(convertExercise(ex, exerciseOrder++))
      })
    }

    // Add main exercises
    if (workout.main && Array.isArray(workout.main)) {
      workout.main.forEach((ex: any) => {
        allExercises.push(convertExercise(ex, exerciseOrder++))
      })
    }

    // Add optional exercises (like optionalGluteMicroDose)
    if (workout.optionalGluteMicroDose && Array.isArray(workout.optionalGluteMicroDose)) {
      workout.optionalGluteMicroDose.forEach((ex: any) => {
        allExercises.push(convertExercise(ex, exerciseOrder++))
      })
    }

    // Build notes from focus and injuryNotes
    const notesParts: string[] = []
    if (workout.focus && Array.isArray(workout.focus)) {
      notesParts.push(`Focus: ${workout.focus.join(", ")}`)
    }
    if (workout.injuryNotes && Array.isArray(workout.injuryNotes)) {
      notesParts.push(`\nInjury Considerations: ${workout.injuryNotes.join(" ")}`)
    }

    return {
      name: workout.name || workout.id,
      dayIndex: dayIndex,
      order: workoutIndex,
      notes: notesParts.length > 0 ? notesParts.join("\n") : undefined,
      exercises: allExercises,
    }
  })

  return {
    title: customProgram.programName || customProgram.title || "Imported Program",
    description: customProgram.description || 
      (customProgram.progressionRule?.guidance 
        ? `Progression: ${customProgram.progressionRule.guidance}` 
        : undefined),
    weeks: customProgram.weeks || 4,
    workouts: workouts,
  }
}

async function importProgram(programData: any, adminId: string) {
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

    console.log(`  ✅ Created workout: ${workout.name} (Day ${workout.dayIndex + 1})`)

    // Create exercise templates
    for (const exercise of workout.exercises) {
      // Try to find exercise in library by name
      let exerciseId = exercise.exerciseId || null
      if (!exerciseId && exercise.name) {
        const libraryExercise = await prisma.exercise.findFirst({
          where: { name: { equals: exercise.name, mode: "insensitive" } },
        })
        if (libraryExercise) {
          exerciseId = libraryExercise.id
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
    }

    console.log(`    ✅ Added ${workout.exercises.length} exercises`)
  }

  return program
}

async function main() {
  const jsonFilePath = process.argv[2]

  if (!jsonFilePath) {
    console.error("❌ Error: Please provide a JSON file path")
    console.log("\nUsage: npm run convert-program <path-to-json-file>")
    console.log("Example: npm run convert-program ../Downloads/female_focus_glute_dominant_4_day_split.json")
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
    const customProgram = JSON.parse(fileContent)

    // Convert to our format
    console.log("🔄 Converting program format...\n")
    const programData = convertProgram(customProgram)

    // Save converted version
    const jsonDir = path.join(process.cwd(), "json")
    if (!fs.existsSync(jsonDir)) {
      fs.mkdirSync(jsonDir, { recursive: true })
    }
    const convertedPath = path.join(jsonDir, "converted-program.json")
    fs.writeFileSync(convertedPath, JSON.stringify(programData, null, 2))
    console.log(`💾 Saved converted program to: ${convertedPath}\n`)

    // Get admin user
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
    console.error(error.stack)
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

