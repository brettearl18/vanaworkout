#!/usr/bin/env tsx
/**
 * Import Exercise Catalogue from JSON
 * 
 * Imports the full exercise catalogue from exercise-catalogue_UPDATED.json
 * Run: npm run import-catalogue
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
import { extractYouTubeVideoId } from "@/lib/utils/youtube"

const prisma = new PrismaClient()

// Muscle group mapping (normalize to lowercase)
const muscleMapping: Record<string, string> = {
  "Chest": "chest",
  "Shoulders": "shoulders",
  "Back": "back",
  "Arms": "arms",
  "Biceps": "biceps",
  "Triceps": "triceps",
  "Quads": "quads",
  "Hamstrings": "hamstrings",
  "Glutes": "glutes",
  "Calves": "calves",
  "Core": "core",
  "Abs": "abs",
  "Legs": "legs",
  "Full body": "full body",
}

// Equipment mapping (normalize to lowercase)
const equipmentMapping: Record<string, string> = {
  "Barbell": "barbell",
  "Dumbbell": "dumbbell",
  "Machine": "machine",
  "Bodyweight": "bodyweight",
  "Cable": "cable",
  "Kettlebell": "kettlebell",
  "Resistance band": "resistance band",
  "Medicine ball": "medicine ball",
  "Other": "other",
}

function normalizeMuscle(muscle: string | null | undefined): string | null {
  if (!muscle) return null
  const normalized = muscle.trim()
  return muscleMapping[normalized] || normalized.toLowerCase()
}

function normalizeEquipment(equipment: string | null | undefined): string | null {
  if (!equipment) return null
  const normalized = equipment.trim()
  return equipmentMapping[normalized] || normalized.toLowerCase()
}

function normalizeExercise(exercise: any) {
  // Use description if available, otherwise use notes
  const description = exercise.description || exercise.notes || null
  
  // Normalize primary muscle
  const primaryMuscle = normalizeMuscle(exercise.primaryMuscle)
  
  // Normalize secondary muscles array
  const secondaryMuscles = Array.isArray(exercise.secondaryMuscles)
    ? exercise.secondaryMuscles
        .map((m: string) => normalizeMuscle(m))
        .filter((m: string | null): m is string => m !== null)
    : []
  
  // Normalize equipment
  const equipment = normalizeEquipment(exercise.equipment)
  
  // Extract YouTube video ID if provided
  const youtubeUrl = exercise.youtubeUrl
    ? extractYouTubeVideoId(exercise.youtubeUrl) || null
    : null
  
  return {
    name: exercise.name.trim(),
    description: description?.trim() || null,
    primaryMuscle,
    secondaryMuscles,
    equipment,
    category: "strength", // Default category
    instructions: exercise.instructions?.trim() || null,
    youtubeUrl,
    imageUrl: null,
    tags: [], // Can be added later if needed
    injuryConsiderations: exercise.injuryConsiderations?.trim() || null,
  }
}

async function main() {
  console.log("🌱 Importing exercise catalogue from JSON...\n")

  // Path to the JSON file - try multiple locations
  const possiblePaths = [
    path.join(process.cwd(), "../Downloads/exercise-catalogue_UPDATED.json"),
    path.join(process.cwd(), "exercise-catalogue_UPDATED.json"),
    path.join(process.cwd(), "json/exercise-catalogue_UPDATED.json"),
    path.join(process.env.HOME || "", "Downloads/exercise-catalogue_UPDATED.json"),
  ]
  
  let jsonPath: string | null = null
  for (const possiblePath of possiblePaths) {
    if (fs.existsSync(possiblePath)) {
      jsonPath = possiblePath
      break
    }
  }
  
  if (!jsonPath) {
    console.error(`❌ File not found: exercise-catalogue_UPDATED.json`)
    console.error("   Tried locations:")
    possiblePaths.forEach(p => console.error(`     - ${p}`))
    console.error("\n   Please ensure the file exists in one of these locations")
    process.exit(1)
  }
  
  console.log(`📁 Reading from: ${jsonPath}\n`)

  try {
    const fileContent = fs.readFileSync(jsonPath, "utf-8")
    const exercises = JSON.parse(fileContent)
    
    if (!Array.isArray(exercises)) {
      console.error("❌ JSON file must contain an array of exercises")
      process.exit(1)
    }

    console.log(`📦 Found ${exercises.length} exercises to import\n`)

    let created = 0
    let updated = 0
    let skipped = 0
    let errors = 0

    for (let i = 0; i < exercises.length; i++) {
      const exercise = exercises[i]
      
      try {
        if (!exercise.name) {
          console.log(`⚠️  Skipping exercise ${i + 1}: Missing name`)
          skipped++
          continue
        }

        const normalized = normalizeExercise(exercise)

        // Check if exercise already exists (by name)
        const existing = await prisma.exercise.findFirst({
          where: { name: normalized.name },
        })

        if (existing) {
          // Update existing exercise
          await prisma.exercise.update({
            where: { id: existing.id },
            data: normalized,
          })
          console.log(`🔄 Updated: ${normalized.name}`)
          updated++
        } else {
          // Create new exercise
          await prisma.exercise.create({
            data: normalized,
          })
          console.log(`✅ Created: ${normalized.name}`)
          created++
        }
      } catch (error: any) {
        console.error(`❌ Error with "${exercise.name || `exercise ${i + 1}`}":`, error.message)
        errors++
      }
    }

    console.log(`\n✅ Import complete!`)
    console.log(`   Created: ${created}`)
    console.log(`   Updated: ${updated}`)
    console.log(`   Skipped: ${skipped}`)
    console.log(`   Errors: ${errors}`)
  } catch (error: any) {
    console.error("❌ Failed to read or parse JSON file:", error.message)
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

