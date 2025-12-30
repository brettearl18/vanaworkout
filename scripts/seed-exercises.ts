#!/usr/bin/env tsx
/**
 * Seed Exercise Library
 * 
 * Populates the exercise library with common exercises
 * Run: npm run seed-exercises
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

const prisma = new PrismaClient()

const exercises = [
  // Chest
  {
    name: "Bench Press",
    description: "Classic chest exercise using a barbell",
    primaryMuscle: "chest",
    secondaryMuscles: ["shoulders", "triceps"],
    equipment: "barbell",
    category: "strength",
    instructions: "Lie on bench, lower bar to chest, press up",
    tags: ["compound", "push"],
  },
  {
    name: "Dumbbell Flyes",
    description: "Isolation exercise for chest",
    primaryMuscle: "chest",
    secondaryMuscles: ["shoulders"],
    equipment: "dumbbell",
    category: "strength",
    tags: ["isolation"],
  },
  {
    name: "Push-ups",
    description: "Bodyweight chest exercise",
    primaryMuscle: "chest",
    secondaryMuscles: ["shoulders", "triceps", "core"],
    equipment: "bodyweight",
    category: "strength",
    tags: ["compound", "push"],
  },
  // Back
  {
    name: "Barbell Rows",
    description: "Compound back exercise",
    primaryMuscle: "back",
    secondaryMuscles: ["biceps", "shoulders"],
    equipment: "barbell",
    category: "strength",
    tags: ["compound", "pull"],
  },
  {
    name: "Pull-ups",
    description: "Bodyweight back exercise",
    primaryMuscle: "back",
    secondaryMuscles: ["biceps", "shoulders"],
    equipment: "bodyweight",
    category: "strength",
    tags: ["compound", "pull"],
  },
  {
    name: "Lat Pulldown",
    description: "Machine-based back exercise",
    primaryMuscle: "back",
    secondaryMuscles: ["biceps"],
    equipment: "machine",
    category: "strength",
    tags: ["compound", "pull"],
  },
  // Shoulders
  {
    name: "Overhead Press",
    description: "Shoulder press with barbell",
    primaryMuscle: "shoulders",
    secondaryMuscles: ["triceps", "core"],
    equipment: "barbell",
    category: "strength",
    tags: ["compound", "push"],
  },
  {
    name: "Lateral Raises",
    description: "Isolation exercise for side delts",
    primaryMuscle: "shoulders",
    secondaryMuscles: [],
    equipment: "dumbbell",
    category: "strength",
    tags: ["isolation"],
  },
  // Legs
  {
    name: "Squats",
    description: "King of leg exercises",
    primaryMuscle: "legs",
    secondaryMuscles: ["glutes", "core"],
    equipment: "barbell",
    category: "strength",
    tags: ["compound", "squat"],
  },
  {
    name: "Leg Press",
    description: "Machine-based leg exercise",
    primaryMuscle: "legs",
    secondaryMuscles: ["glutes"],
    equipment: "machine",
    category: "strength",
    tags: ["compound"],
  },
  {
    name: "Romanian Deadlifts",
    description: "Hamstring and glute focused",
    primaryMuscle: "hamstrings",
    secondaryMuscles: ["glutes", "back"],
    equipment: "barbell",
    category: "strength",
    tags: ["compound", "hinge"],
  },
  {
    name: "Leg Curls",
    description: "Isolation for hamstrings",
    primaryMuscle: "hamstrings",
    secondaryMuscles: [],
    equipment: "machine",
    category: "strength",
    tags: ["isolation"],
  },
  // Arms
  {
    name: "Bicep Curls",
    description: "Classic bicep exercise",
    primaryMuscle: "biceps",
    secondaryMuscles: [],
    equipment: "dumbbell",
    category: "strength",
    tags: ["isolation"],
  },
  {
    name: "Tricep Dips",
    description: "Bodyweight tricep exercise",
    primaryMuscle: "triceps",
    secondaryMuscles: ["shoulders"],
    equipment: "bodyweight",
    category: "strength",
    tags: ["isolation"],
  },
  // Core
  {
    name: "Plank",
    description: "Core stability exercise",
    primaryMuscle: "core",
    secondaryMuscles: [],
    equipment: "bodyweight",
    category: "strength",
    tags: ["isometric"],
  },
  {
    name: "Crunches",
    description: "Abdominal exercise",
    primaryMuscle: "abs",
    secondaryMuscles: [],
    equipment: "bodyweight",
    category: "strength",
    tags: ["isolation"],
  },
]

async function main() {
  console.log("🌱 Seeding exercise library...")

  for (const exercise of exercises) {
    try {
      // Check if exercise already exists
      const existing = await prisma.exercise.findFirst({
        where: { name: exercise.name },
      })

      if (existing) {
        console.log(`⏭️  ${exercise.name} (already exists)`)
      } else {
        await prisma.exercise.create({
          data: exercise,
        })
        console.log(`✅ ${exercise.name}`)
      }
    } catch (error: any) {
      console.error(`❌ Failed to seed ${exercise.name}:`, error.message)
    }
  }

  console.log(`\n✅ Seeded ${exercises.length} exercises`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

