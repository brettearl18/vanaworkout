#!/usr/bin/env tsx
/**
 * Import Exercises from JSON
 * 
 * Imports a comprehensive exercise library from JSON data
 * Run: npm run import-exercises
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

// Exercise data from user
const exercisesJson = `[{"name":"Barbell Bench Press","primaryMuscle":"Chest","equipment":"Barbell","description":"Flat barbell press for chest and triceps.","instructions":"Lie on bench with feet planted. Unrack, lower to mid-chest, press to full extension.","injuryConsiderations":"Avoid/modify with shoulder impingement, acute pec strain, or wrist/elbow pain. Use a spotter and keep shoulders packed."},{"name":"Incline Barbell Bench Press","primaryMuscle":"Chest","equipment":"Barbell","description":"Incline press targeting upper chest.","instructions":"Set bench 20–30°. Lower bar to upper chest, press up and slightly back.","injuryConsiderations":"Caution with AC joint/shoulder impingement. Reduce incline/ROM if painful."},{"name":"Decline Barbell Bench Press","primaryMuscle":"Chest","equipment":"Barbell","description":"Decline press emphasising lower chest.","instructions":"Secure on decline bench. Lower to lower chest, press to lockout.","injuryConsiderations":"Caution with shoulder instability; avoid if dizziness/reflux on decline."},{"name":"Close-Grip Barbell Bench Press","primaryMuscle":"Triceps","equipment":"Barbell","description":"Narrower grip press to load triceps.","instructions":"Hands just inside shoulders. Tuck elbows, lower to sternum, press up.","injuryConsiderations":"Caution with wrist/elbow tendinopathy; keep wrists neutral and use manageable ROM."},{"name":"Barbell Floor Press","primaryMuscle":"Chest","equipment":"Barbell","description":"Press from floor to limit shoulder stretch.","instructions":"Lie on floor, press from elbows on ground to lockout; pause each rep.","injuryConsiderations":"Good shoulder-friendly option but avoid with elbow pain; don't bounce."},{"name":"Barbell Overhead Press","primaryMuscle":"Shoulders","equipment":"Barbell","description":"Standing vertical press for delts and triceps.","instructions":"Brace core, press from collarbone to overhead, lower under control.","injuryConsiderations":"Avoid with shoulder impingement or neck pain; brace for low-back issues."},{"name":"Seated Barbell Overhead Press","primaryMuscle":"Shoulders","equipment":"Barbell","description":"Seated barbell press with reduced leg drive.","instructions":"Sit tall, press overhead, lower to chin/collarbone.","injuryConsiderations":"Caution with shoulder/neck pain; avoid excessive back arch."},{"name":"Push Press","primaryMuscle":"Shoulders","equipment":"Barbell","description":"Explosive press using leg drive.","instructions":"Dip a few cm, drive up, press overhead, reset.","injuryConsiderations":"Avoid with knee/ankle injuries; caution with shoulder/low-back pain."},{"name":"Barbell Back Squat","primaryMuscle":"Quads","equipment":"Barbell","description":"Classic squat for quads/glutes.","instructions":"Bar on upper back, brace, squat to depth, drive up.","injuryConsiderations":"Avoid with acute knee/hip/back injury; keep spine neutral."},{"name":"Barbell Front Squat","primaryMuscle":"Quads","equipment":"Barbell","description":"Front-loaded squat emphasising quads and core.","instructions":"Front rack with elbows high, squat down, stand tall.","injuryConsiderations":"Caution with wrist/shoulder mobility limits; avoid with acute knee pain."},{"name":"Barbell Box Squat","primaryMuscle":"Quads","equipment":"Barbell","description":"Squat to box for consistent depth.","instructions":"Sit back to box lightly, stay braced, stand.","injuryConsiderations":"Caution with low-back pain; don't rock onto box."},{"name":"Barbell Zercher Squat","primaryMuscle":"Quads","equipment":"Barbell","description":"Squat holding bar in elbow creases.","instructions":"Hold bar in elbows, brace, squat, stand.","injuryConsiderations":"Avoid with elbow/biceps tendon pain; start light."},{"name":"Barbell Romanian Deadlift (RDL)","primaryMuscle":"Hamstrings","equipment":"Barbell","description":"Hip hinge targeting hamstrings and glutes.","instructions":"Soft knees, hinge hips back, lower to mid-shin, stand by squeezing glutes.","injuryConsiderations":"Avoid with acute low-back/disc issues; keep bar close and spine neutral."},{"name":"Conventional Barbell Deadlift","primaryMuscle":"Back","equipment":"Barbell","description":"Full-body hinge pull from floor.","instructions":"Brace, push floor away, stand tall, lower with control.","injuryConsiderations":"Avoid with acute low-back injury; progress gradually and maintain neutral spine."},{"name":"Sumo Barbell Deadlift","primaryMuscle":"Glutes","equipment":"Barbell","description":"Wide-stance deadlift emphasising hips/adductors.","instructions":"Feet wide, toes out, wedge hips, pull to lockout.","injuryConsiderations":"Avoid with hip impingement/groin strain; keep knees tracking toes."},{"name":"Barbell Hip Thrust","primaryMuscle":"Glutes","equipment":"Barbell","description":"Loaded hip extension for glutes.","instructions":"Upper back on bench, bar on hips, drive hips up, pause, lower.","injuryConsiderations":"Caution with low-back pain—don't overextend; pad bar."},{"name":"Barbell Glute Bridge","primaryMuscle":"Glutes","equipment":"Barbell","description":"Floor hip bridge with barbell load.","instructions":"Bar on hips, drive hips up, squeeze glutes, lower.","injuryConsiderations":"Avoid over-arching low back; stop if hip flexor pain."},{"name":"Barbell Good Morning","primaryMuscle":"Hamstrings","equipment":"Barbell","description":"Hinge with bar on back to load posterior chain.","instructions":"Soft knees, hinge forward to torso angle, return to tall.","injuryConsiderations":"Avoid with low-back injuries; start very light and controlled."},{"name":"Barbell Bent-Over Row","primaryMuscle":"Back","equipment":"Barbell","description":"Horizontal row for lats/mid-back.","instructions":"Hinge to ~45°, row to lower ribs, lower slowly.","injuryConsiderations":"Caution with low-back pain; use chest-supported option if needed."},{"name":"Pendlay Row","primaryMuscle":"Back","equipment":"Barbell","description":"Row from floor each rep for strict form.","instructions":"Back near parallel, pull to torso, set down each rep.","injuryConsiderations":"Caution with low-back issues; keep neutral spine."},{"name":"Underhand Barbell Row","primaryMuscle":"Back","equipment":"Barbell","description":"Supinated row with more biceps involvement.","instructions":"Hinge slightly, pull bar to lower abs, control down.","injuryConsiderations":"Caution with biceps tendonitis; keep elbows close."},{"name":"Barbell Shrug","primaryMuscle":"Shoulders","equipment":"Barbell","description":"Trap shrug for upper traps.","instructions":"Hold bar, shrug straight up, pause, lower.","injuryConsiderations":"Caution with neck pain; avoid rolling shoulders."},{"name":"Barbell Curl","primaryMuscle":"Biceps","equipment":"Barbell","description":"Standing barbell curl.","instructions":"Curl without swinging, squeeze, lower slowly.","injuryConsiderations":"Avoid with wrist/elbow pain; consider EZ bar for comfort."},{"name":"EZ-Bar Curl","primaryMuscle":"Biceps","equipment":"Barbell","description":"Curl using EZ bar to reduce wrist strain.","instructions":"Curl up, pause, lower under control.","injuryConsiderations":"Caution with elbow tendinopathy; keep ROM pain-free."},{"name":"Reverse EZ-Bar Curl","primaryMuscle":"Arms","equipment":"Barbell","description":"Overhand curl for forearms/brachioradialis.","instructions":"Overhand grip, curl to mid-range, lower.","injuryConsiderations":"Avoid with wrist pain; use lighter loads."},{"name":"Barbell Skull Crusher (EZ)","primaryMuscle":"Triceps","equipment":"Barbell","description":"Lying triceps extension.","instructions":"Lower bar toward forehead/top of head, extend elbows.","injuryConsiderations":"Avoid with elbow pain; keep upper arms stable."},{"name":"Barbell JM Press","primaryMuscle":"Triceps","equipment":"Barbell","description":"Hybrid press/extension for triceps.","instructions":"Lower bar toward upper chest with elbows forward, press back up.","injuryConsiderations":"Caution with elbows/wrists; start light."},{"name":"Barbell Lunge (in-place)","primaryMuscle":"Glutes","equipment":"Barbell","description":"Stationary lunge with bar on back.","instructions":"Step to split stance, lower rear knee, drive up.","injuryConsiderations":"Avoid with knee pain; use support for balance if needed."},{"name":"Barbell Reverse Lunge","primaryMuscle":"Glutes","equipment":"Barbell","description":"Reverse step lunge with barbell.","instructions":"Step back, lower, push through front foot to stand.","injuryConsiderations":"Caution with hip flexor strain; shorten stride if painful."},{"name":"Barbell Step-Up","primaryMuscle":"Glutes","equipment":"Barbell","description":"Step onto box/bench with barbell.","instructions":"Step up through working leg, stand tall, step down controlled.","injuryConsiderations":"Avoid with knee pain; reduce box height."},{"name":"Barbell Calf Raise (standing)","primaryMuscle":"Calves","equipment":"Barbell","description":"Standing calf raise with bar on back.","instructions":"Rise onto toes, pause, lower fully.","injuryConsiderations":"Caution with Achilles tendinopathy; slow tempo and pain-free range."},{"name":"Barbell Rollout (knees)","primaryMuscle":"Core","equipment":"Barbell","description":"Anti-extension rollout using barbell.","instructions":"Kneel, roll forward keeping ribs down, pull back.","injuryConsiderations":"Avoid with low-back pain/hernia; limit range if lumbar arches."},{"name":"Landmine Press","primaryMuscle":"Chest","equipment":"Barbell","description":"Angled single-arm press via landmine.","instructions":"Press up/forward, keep ribs down, return.","injuryConsiderations":"Caution with shoulder pain; keep scapula moving freely."},{"name":"Landmine Row","primaryMuscle":"Back","equipment":"Barbell","description":"Landmine-supported row for lats/mid-back.","instructions":"Hinge, pull handle to hip, squeeze, lower.","injuryConsiderations":"Caution with low-back pain; use chest support if needed."},{"name":"Landmine Squat","primaryMuscle":"Legs","equipment":"Barbell","description":"Front-loaded squat using landmine.","instructions":"Hold bar end at chest, squat down, stand.","injuryConsiderations":"Caution with knee pain; keep depth comfortable."},{"name":"Landmine Rotation","primaryMuscle":"Core","equipment":"Barbell","description":"Rotational core movement using landmine.","instructions":"Arms straight, arc bar side to side with hips/core.","injuryConsiderations":"Avoid with acute low-back/SI pain; keep range small."},{"name":"Dumbbell Bench Press","primaryMuscle":"Chest","equipment":"Dumbbell","description":"Flat dumbbell press with independent arms.","instructions":"Press DBs up over chest, lower to chest level, repeat.","injuryConsiderations":"Caution with shoulder pain; keep elbows ~45° and wrists stacked."},{"name":"Incline Dumbbell Press","primaryMuscle":"Chest","equipment":"Dumbbell","description":"Incline press for upper chest.","instructions":"Incline bench, press up, lower slowly.","injuryConsiderations":"Avoid with shoulder impingement; reduce incline/ROM if needed."},{"name":"Decline Dumbbell Press","primaryMuscle":"Chest","equipment":"Dumbbell","description":"Decline press emphasising lower chest.","instructions":"Decline bench, press DBs, lower controlled.","injuryConsiderations":"Caution with shoulder instability; avoid deep stretch."},{"name":"Dumbbell Fly","primaryMuscle":"Chest","equipment":"Dumbbell","description":"Chest isolation fly on flat bench.","instructions":"Slight elbow bend, open to stretch, squeeze back together.","injuryConsiderations":"Avoid with shoulder instability/pec strain history; keep light."},{"name":"Incline Dumbbell Fly","primaryMuscle":"Chest","equipment":"Dumbbell","description":"Upper-chest fly on incline.","instructions":"Open arms wide under control, squeeze up.","injuryConsiderations":"Caution with shoulder/pec strain; moderate ROM."},{"name":"Dumbbell Squeeze Press","primaryMuscle":"Chest","equipment":"Dumbbell","description":"Press while squeezing DBs together.","instructions":"Keep DBs touching, press up, lower slowly.","injuryConsiderations":"Caution with wrist pain; keep wrists neutral."},{"name":"Dumbbell Pullover","primaryMuscle":"Chest","equipment":"Dumbbell","description":"Pullover for chest/lats.","instructions":"Lower DB behind head with slight bend, pull back over chest.","injuryConsiderations":"Avoid with shoulder impingement; keep ribs down."},{"name":"Dumbbell Shoulder Press","primaryMuscle":"Shoulders","equipment":"Dumbbell","description":"Seated/standing overhead press.","instructions":"Press overhead, lower to shoulder level.","injuryConsiderations":"Avoid with shoulder/neck pain; use neutral grip if needed."},{"name":"Arnold Press","primaryMuscle":"Shoulders","equipment":"Dumbbell","description":"Rotating press for front delts.","instructions":"Rotate palms as you press, reverse down.","injuryConsiderations":"Caution with shoulder impingement; keep light."},{"name":"Dumbbell Lateral Raise","primaryMuscle":"Shoulders","equipment":"Dumbbell","description":"Side delt raise.","instructions":"Raise to shoulder height, control down.","injuryConsiderations":"Avoid painful arc with shoulder impingement; thumbs slightly up may help."},{"name":"Dumbbell Front Raise","primaryMuscle":"Shoulders","equipment":"Dumbbell","description":"Front delt raise.","instructions":"Lift to eye level, lower slowly.","injuryConsiderations":"Caution with shoulder impingement; avoid swinging."},{"name":"Dumbbell Rear Delt Fly","primaryMuscle":"Shoulders","equipment":"Dumbbell","description":"Hinged rear delt fly.","instructions":"Hinge, raise arms out/back, squeeze, lower.","injuryConsiderations":"Caution with low-back pain; use chest support if needed."},{"name":"Chest-Supported Dumbbell Row","primaryMuscle":"Back","equipment":"Dumbbell","description":"Row supported on incline bench.","instructions":"Row DBs to hips, pause, lower.","injuryConsiderations":"Good for low-back issues; avoid shrugging if neck pain."},{"name":"One-Arm Dumbbell Row","primaryMuscle":"Back","equipment":"Dumbbell","description":"Single-arm row with bench support.","instructions":"Brace, row to hip, control down.","injuryConsiderations":"Caution with low-back pain—keep spine neutral."},{"name":"Dumbbell Shrug","primaryMuscle":"Shoulders","equipment":"Dumbbell","description":"DB shrug for traps.","instructions":"Shrug straight up, pause, lower.","injuryConsiderations":"Caution with neck pain; avoid rolling shoulders."},{"name":"Dumbbell Farmer Carry","primaryMuscle":"Core","equipment":"Dumbbell","description":"Loaded carry for grip and trunk.","instructions":"Walk tall with DBs, ribs down, steady steps.","injuryConsiderations":"Avoid with acute low-back pain; keep loads manageable."},{"name":"Dumbbell Suitcase Carry","primaryMuscle":"Core","equipment":"Dumbbell","description":"Single-arm carry for obliques.","instructions":"Hold one DB, walk without leaning.","injuryConsiderations":"Avoid with low-back pain; use short carries."},{"name":"Dumbbell Biceps Curl","primaryMuscle":"Biceps","equipment":"Dumbbell","description":"Standard supinated curl.","instructions":"Curl up, squeeze, lower slowly.","injuryConsiderations":"Avoid with elbow tendonitis; keep wrists neutral."},{"name":"Alternating Dumbbell Curl","primaryMuscle":"Biceps","equipment":"Dumbbell","description":"Alternating curls for control.","instructions":"Curl one arm at a time, keep torso still.","injuryConsiderations":"Caution with elbow pain; avoid swinging."},{"name":"Hammer Curl","primaryMuscle":"Biceps","equipment":"Dumbbell","description":"Neutral-grip curl for brachialis.","instructions":"Curl with palms facing in, lower slowly.","injuryConsiderations":"Often wrist-friendly; avoid if elbow pain increases."},{"name":"Cross-Body Hammer Curl","primaryMuscle":"Biceps","equipment":"Dumbbell","description":"Hammer curl across torso.","instructions":"Curl toward opposite shoulder, lower.","injuryConsiderations":"Caution with elbow pain; keep strict."},{"name":"Incline Dumbbell Curl","primaryMuscle":"Biceps","equipment":"Dumbbell","description":"Curl with biceps in stretched position.","instructions":"Back on incline, curl without shoulder drift.","injuryConsiderations":"Avoid with biceps tendon pain; keep lighter load."},{"name":"Concentration Curl","primaryMuscle":"Biceps","equipment":"Dumbbell","description":"Strict seated curl.","instructions":"Elbow on inner thigh, curl, lower.","injuryConsiderations":"Caution with elbow pain; don't hyperflex wrist."},{"name":"Dumbbell Triceps Kickback","primaryMuscle":"Triceps","equipment":"Dumbbell","description":"Triceps extension from hinge.","instructions":"Upper arm fixed, extend elbow, return.","injuryConsiderations":"Avoid with elbow pain; keep shoulder stable."},{"name":"Overhead Dumbbell Triceps Extension","primaryMuscle":"Triceps","equipment":"Dumbbell","description":"Overhead extension for long head.","instructions":"Lower DB behind head, extend elbows.","injuryConsiderations":"Caution with shoulder mobility limits; keep light."},{"name":"Lying Dumbbell Triceps Extension","primaryMuscle":"Triceps","equipment":"Dumbbell","description":"DB skull crushers.","instructions":"Lower by sides of head, extend, control down.","injuryConsiderations":"Avoid with elbow pain; reduce ROM."},{"name":"Dumbbell Goblet Squat","primaryMuscle":"Quads","equipment":"Dumbbell","description":"Front-loaded squat holding one DB.","instructions":"Hold DB at chest, squat, stand.","injuryConsiderations":"Caution with knee pain; keep depth comfortable."},{"name":"Dumbbell Split Squat","primaryMuscle":"Quads","equipment":"Dumbbell","description":"Stationary split squat with DBs.","instructions":"Split stance, lower straight down, drive up.","injuryConsiderations":"Avoid with knee pain; keep shin angle comfortable."},{"name":"Dumbbell Reverse Lunge","primaryMuscle":"Glutes","equipment":"Dumbbell","description":"Reverse lunge for glutes/quads.","instructions":"Step back, lower, stand through front leg.","injuryConsiderations":"Caution with balance; hold support if needed."},{"name":"Dumbbell Walking Lunge","primaryMuscle":"Glutes","equipment":"Dumbbell","description":"Loaded walking lunge.","instructions":"Step forward, lower, drive to next step.","injuryConsiderations":"Avoid with knee pain; shorten stride."},{"name":"Dumbbell Romanian Deadlift","primaryMuscle":"Hamstrings","equipment":"Dumbbell","description":"Hip hinge for hamstrings/glutes.","instructions":"Hinge to mid-shin, stand tall, repeat.","injuryConsiderations":"Avoid with acute low-back pain; keep spine neutral."},{"name":"Single-Leg Dumbbell RDL","primaryMuscle":"Hamstrings","equipment":"Dumbbell","description":"Single-leg hinge for balance and posterior chain.","instructions":"Hinge on one leg, reach DB toward floor, stand.","injuryConsiderations":"Avoid with ankle instability; use support if needed."},{"name":"Dumbbell Hip Thrust","primaryMuscle":"Glutes","equipment":"Dumbbell","description":"Hip thrust with DB on hips.","instructions":"Drive hips up, pause, lower.","injuryConsiderations":"Caution with low-back pain—avoid overextension."},{"name":"Dumbbell Calf Raise","primaryMuscle":"Calves","equipment":"Dumbbell","description":"Standing calf raise holding DBs.","instructions":"Rise onto toes, pause, lower fully.","injuryConsiderations":"Caution with Achilles tendinopathy; slow tempo."},{"name":"Dumbbell Thruster","primaryMuscle":"Full body","equipment":"Dumbbell","description":"Squat to press combination.","instructions":"Squat with DBs at shoulders, stand and press overhead.","injuryConsiderations":"Avoid with knee/shoulder injuries; keep load light."},{"name":"Dumbbell Renegade Row","primaryMuscle":"Core","equipment":"Dumbbell","description":"Plank row for core anti-rotation.","instructions":"In plank, row one DB, resist twisting.","injuryConsiderations":"Avoid with wrist/shoulder pain; modify from knees."},{"name":"Machine Chest Press","primaryMuscle":"Chest","equipment":"Machine","description":"Seated press for chest.","instructions":"Set seat so handles align mid-chest, press, return slowly.","injuryConsiderations":"Caution with shoulder pain; keep elbows slightly below shoulders."},{"name":"Incline Machine Chest Press","primaryMuscle":"Chest","equipment":"Machine","description":"Upper chest machine press.","instructions":"Adjust seat, press handles, control back.","injuryConsiderations":"Avoid painful ROM with AC joint/shoulder impingement."},{"name":"Pec Deck Fly","primaryMuscle":"Chest","equipment":"Machine","description":"Chest fly on pec deck.","instructions":"Bring pads together, squeeze, return slowly.","injuryConsiderations":"Avoid with shoulder instability; keep ROM comfortable."},{"name":"Assisted Dip Machine","primaryMuscle":"Chest","equipment":"Machine","description":"Assisted dips for chest/triceps.","instructions":"Lower to comfortable depth, press up.","injuryConsiderations":"Avoid with shoulder pain/instability; limit depth."},{"name":"Machine Shoulder Press","primaryMuscle":"Shoulders","equipment":"Machine","description":"Seated overhead press machine.","instructions":"Press up, lower under control.","injuryConsiderations":"Avoid with shoulder/neck pain; keep neutral spine."},{"name":"Machine Lateral Raise","primaryMuscle":"Shoulders","equipment":"Machine","description":"Machine lateral raise for side delts.","instructions":"Raise handles to shoulder height, control down.","injuryConsiderations":"Caution with shoulder impingement; keep ROM comfortable."}]`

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
  "Resistance Band": "resistance band",
}

function normalizeExercise(exercise: any) {
  return {
    name: exercise.name,
    description: exercise.description || null,
    primaryMuscle: muscleMapping[exercise.primaryMuscle] || exercise.primaryMuscle?.toLowerCase() || null,
    secondaryMuscles: [], // Can be added later if needed
    equipment: equipmentMapping[exercise.equipment] || exercise.equipment?.toLowerCase() || null,
    category: "strength", // Default category
    instructions: exercise.instructions || null,
    youtubeUrl: null, // Can be added later
    imageUrl: null,
    tags: [], // Can be added later
    injuryConsiderations: exercise.injuryConsiderations || null,
  }
}

async function main() {
  console.log("🌱 Importing exercises from JSON...")

  try {
    const exercises = JSON.parse(exercisesJson)
    console.log(`📦 Found ${exercises.length} exercises to import\n`)

    let created = 0
    let skipped = 0
    let errors = 0

    for (const exercise of exercises) {
      try {
        const normalized = normalizeExercise(exercise)

        // Check if exercise already exists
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
          skipped++
        } else {
          // Create new exercise
          await prisma.exercise.create({
            data: normalized,
          })
          console.log(`✅ Created: ${normalized.name}`)
          created++
        }
      } catch (error: any) {
        console.error(`❌ Error with ${exercise.name}:`, error.message)
        errors++
      }
    }

    console.log(`\n✅ Import complete!`)
    console.log(`   Created: ${created}`)
    console.log(`   Updated: ${skipped}`)
    console.log(`   Errors: ${errors}`)
  } catch (error: any) {
    console.error("❌ Failed to parse JSON:", error.message)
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

