#!/usr/bin/env tsx
/**
 * Check Secondary Muscles Import
 * 
 * Verifies that secondary muscles were imported correctly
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

async function main() {
  console.log("🔍 Checking secondary muscles import...\n")

  // Check a few exercises that should have secondary muscles
  const testExercises = [
    "Barbell Back Squat",
    "Barbell Front Squat",
    "Barbell Bench Press",
    "Dumbbell Bench Press",
    "Barbell Hip Thrust",
  ]

  for (const exerciseName of testExercises) {
    const exercise = await prisma.exercise.findFirst({
      where: { name: exerciseName },
      select: {
        name: true,
        primaryMuscle: true,
        secondaryMuscles: true,
      },
    })

    if (exercise) {
      console.log(`📋 ${exercise.name}`)
      console.log(`   Primary: ${exercise.primaryMuscle || "None"}`)
      console.log(
        `   Secondary: ${
          exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0
            ? exercise.secondaryMuscles.join(", ")
            : "None"
        }`
      )
      console.log(
        `   Secondary Count: ${exercise.secondaryMuscles?.length || 0}\n`
      )
    } else {
      console.log(`❌ ${exerciseName} not found\n`)
    }
  }

  // Get statistics
  const totalExercises = await prisma.exercise.count()
  const exercisesWithSecondary = await prisma.exercise.count({
    where: {
      secondaryMuscles: {
        isEmpty: false,
      },
    },
  })

  console.log("\n📊 Statistics:")
  console.log(`   Total Exercises: ${totalExercises}`)
  console.log(`   Exercises with Secondary Muscles: ${exercisesWithSecondary}`)
  console.log(
    `   Exercises without Secondary Muscles: ${totalExercises - exercisesWithSecondary}`
  )
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

