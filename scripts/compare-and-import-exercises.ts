#!/usr/bin/env tsx
/**
 * Compare and Import Exercises
 * 
 * Compares new CSV data with existing exercises, removes duplicates,
 * and saves unique exercises to JSON file
 * Run: npm run compare-exercises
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

// CSV data from user
const csvData = `Exercise Name,Primary Muscle,Equipment,Description,Instructions,Injury Considerations
Barbell Bench Press,Chest,Barbell,Classic chest press with barbell.,"Lie on bench, feet planted. Grip bar, unrack, lower to mid-chest, press to lockout.","Avoid/modify with shoulder impingement, acute pec strain, or wrist/elbow pain. Use spotter and avoid excessive arch with low-back issues."
Incline Barbell Bench Press,Chest,Barbell,Upper-chest focused barbell press.,"Set bench 20–30°. Lower bar to upper chest, press up and back.","Caution with shoulder impingement/AC joint pain; limit range if pain. Avoid with acute shoulder/pec injury."
Decline Barbell Bench Press,Chest,Barbell,Lower-chest focused barbell press.,"Decline bench, secure feet, lower to lower chest, press up.","Caution with shoulder instability; avoid if dizziness/reflux issues on decline."
Close-Grip Barbell Bench Press,Triceps,Barbell,Press variation emphasising triceps.,"Hands just inside shoulder width, tuck elbows, lower to sternum, press.","Caution with wrist/elbow tendonitis; avoid with shoulder pain."
Barbell Floor Press,Chest,Barbell,Bench press from floor to limit shoulder range.,"Lie on floor, press from elbows on ground to lockout, pause each rep.","Good for shoulder issues but avoid with elbow pain; keep wrists neutral."
Barbell Overhead Press,Shoulders,Barbell,Standing press for delts and triceps.,"Rack bar at collarbone, brace core, press overhead, lower with control.","Avoid with shoulder impingement/neck pain; caution with low-back pain—brace and reduce load."
Seated Barbell Overhead Press,Shoulders,Barbell,Overhead press seated to reduce leg drive.,"Seated upright, press bar overhead, control down.","Caution with shoulder/neck pain; avoid excessive back arch if low-back issues."
Push Press,Shoulders,Barbell,Explosive overhead press using legs.,"Dip slightly, drive through legs, press overhead, reset.","Avoid with knee/ankle injuries; caution with shoulder issues and low-back pain."
Barbell Front Squat,Quads,Barbell,Squat variation emphasising quads and core.,"Front rack, elbows high, sit down between hips, stand tall.","Avoid with acute knee pain; caution with wrist/shoulder mobility limits and low-back issues."
Barbell Back Squat,Quads,Barbell,Main lower-body strength lift.,"Bar on upper back, brace, squat to depth, drive up.","Avoid with acute knee/hip/back injury; caution with disc issues—keep neutral spine."
Barbell Box Squat,Quads,Barbell,Squat to box for consistent depth.,"Sit back to box lightly, stay braced, stand up.","Caution with low-back pain; avoid rocking onto box."
Barbell Zercher Squat,Quads,Barbell,Squat holding bar in elbow crooks.,"Hold bar in elbows, brace, squat down, stand.","Avoid with elbow/biceps tendon pain; caution with low-back issues."
Barbell Romanian Deadlift (RDL),Hamstrings,Barbell,Hip hinge targeting hamstrings/glutes.,"Soft knees, hinge hips back, lower bar to mid-shin, stand by squeezing glutes.","Avoid with acute low-back pain/disc issues; keep spine neutral. Caution with hamstring strain."
Conventional Barbell Deadlift,Back,Barbell,Full-body pull emphasising posterior chain.,"Mid-foot under bar, brace, pull bar up close to legs, lockout, lower.","Avoid with acute low-back injury; caution with disc issues. Progress slowly and maintain neutral spine."
Sumo Barbell Deadlift,Glutes,Barbell,Wide-stance deadlift emphasising hips/adductors.,"Feet wide, toes out, sit hips down, pull up, lockout.","Avoid with hip impingement/groin strain; caution with low-back issues."
Barbell Hip Thrust,Glutes,Barbell,Glute bridge with barbell load.,"Upper back on bench, bar over hips, drive hips up, pause, lower.","Avoid with hip flexor strain; pad bar. Caution with low-back pain—avoid overextension."
Barbell Glute Bridge,Glutes,Barbell,Hip bridge from floor with barbell.,"Bar on hips, feet flat, lift hips, squeeze glutes, lower.","Caution with low-back pain; avoid over-arching."
Barbell Good Morning,Hamstrings,Barbell,Hip hinge with bar on back.,"Bar on back, slight knee bend, hinge forward, return.","Avoid with low-back injury/disc issues; start very light."
Barbell Bent-Over Row,Back,Barbell,Rowing for lats/mid-back.,"Hinge to ~45°, pull bar to lower ribs, lower under control.","Avoid with acute low-back pain; use chest-supported option if needed."
Pendlay Row,Back,Barbell,Strict row from floor each rep.,"Back parallel to floor, pull bar explosively to torso, reset to floor.","Caution with low-back issues; keep neutral spine."
Barbell Yates Row,Back,Barbell,Underhand row with more upright torso.,"Hinge slightly, pull to lower abs, squeeze back.","Caution with biceps tendonitis and low-back pain."
Barbell Shrug,Shoulders,Barbell,Trap-focused shrug.,"Hold bar, elevate shoulders straight up, pause, lower.","Caution with neck pain; avoid rolling shoulders."
Barbell Upright Row (wide grip),Shoulders,Barbell,Delts/traps upright pull.,"Grip wider than shoulders, pull bar to upper chest, elbows high.","Avoid with shoulder impingement; stop if pinching."
Barbell Curl,Biceps,Barbell,Standing curl with straight bar.,"Elbows tucked, curl up, control down.","Avoid with elbow tendonitis/wrist pain; don't swing."
EZ-Bar Curl,Biceps,Barbell,Curl using angled grip for comfort.,"Curl with EZ bar, squeeze, lower slowly.","Caution with elbow tendinopathy; keep wrists neutral."
Reverse EZ-Bar Curl,Arms,Barbell,Forearm/brachioradialis curl.,"Overhand grip, curl to mid-range, lower.","Avoid with wrist pain; use lighter load."
Barbell Skull Crusher,Triceps,Barbell,Lying triceps extension with bar.,"Lie on bench, lower bar toward forehead, extend elbows.","Avoid with elbow pain; keep upper arms stable and use EZ bar if needed."
Barbell JM Press,Triceps,Barbell,Hybrid press/extension for triceps.,"Lower bar toward upper chest with elbows forward, press back up.","Caution with elbows/wrists; start light."
Barbell Lunge (in-place),Glutes,Barbell,Loaded split squat/lunge.,"Bar on back, step to split stance, lower rear knee, drive up.","Avoid with knee pain; caution with balance issues."
Barbell Reverse Lunge,Glutes,Barbell,Reverse step lunge emphasising glutes.,"Step back, lower, push through front foot to stand.","Avoid with knee pain; caution with hip flexor strain."
Barbell Split Squat,Quads,Barbell,Stationary lunge focusing quads.,"Split stance, descend straight down, drive up.","Caution with knee pain; keep front knee tracking toes."
Barbell Step-Up,Glutes,Barbell,Step onto box/bench with barbell.,"Step up through working leg, stand tall, step down controlled.","Avoid with knee pain; use lower step height for hip/back issues."
Barbell Calf Raise (standing),Calves,Barbell,Calf raise holding bar on back.,"Bar on back, rise onto toes, pause, lower.","Caution with Achilles tendinopathy; use slow tempo and pain-free range."
Barbell Rollout (from knees),Core,Barbell,Core anti-extension using barbell.,"Kneel, roll bar forward, keep ribs down, pull back.","Avoid with low-back pain/hernia; limit range if lumbar arches."
Barbell Landmine Press,Chest,Barbell,Angled press using bar in landmine.,"Hold bar end, press up and forward, return.","Caution with shoulder impingement; keep scapula moving freely."
Barbell Landmine Row,Back,Barbell,Row using landmine attachment.,"Hinge, grab handle, pull to hip, lower.","Avoid with low-back pain; use chest support if needed."
Landmine Squat,Legs,Barbell,Goblet-style squat with landmine.,"Hold bar end at chest, squat down, stand.","Caution with knee pain; keep torso tall and depth comfortable."
Landmine Rotation,Core,Barbell,Rotational core movement with landmine.,"Arms straight, arc bar side to side using hips/core.","Avoid with acute low-back pain; caution with SI joint issues."
Barbell Power Clean,Full body,Barbell,Explosive pull to front rack.,"From floor or hang, pull explosively, catch on shoulders, stand.","Avoid with wrist/shoulder/knee injuries; high-skill—use coaching and light loads."
Barbell Bulgarian Split Squat,Quads,Barbell,Rear-foot elevated split squat for legs.,"Back foot on bench, lower until front thigh near parallel, drive up.","Avoid with knee pain; caution with balance/hip flexor tightness. Use support and shorter range if needed."
Dumbbell Bench Press,Chest,Dumbbell,Chest press with independent arms.,"Lie on bench, press DBs up, lower to chest level.","Caution with shoulder pain; keep elbows ~45° and wrists stacked."
Incline Dumbbell Press,Chest,Dumbbell,Upper-chest dumbbell press.,"Incline bench, press up, lower with control.","Avoid with shoulder impingement/AC pain; reduce incline and ROM if needed."
Decline Dumbbell Press,Chest,Dumbbell,Lower-chest dumbbell press.,"Decline bench, press DBs, lower to chest.","Caution with shoulder instability; avoid if uncomfortable on decline."
Dumbbell Fly,Chest,Dumbbell,Chest isolation through adduction.,"Slight elbow bend, open arms to stretch, squeeze back together.","Avoid with shoulder instability/pec strain history; keep ROM pain-free."
Incline Dumbbell Fly,Chest,Dumbbell,Upper-chest fly variation.,"Incline bench, open DBs wide, squeeze up.","Caution with shoulder/pec strain; use light loads."
Dumbbell Pullover,Chest,Dumbbell,Chest/lat pullover over bench.,"Hold DB above chest, lower behind head with slight bend, pull back.","Avoid with shoulder impingement; caution with rib/lat strain."
Dumbbell Shoulder Press,Shoulders,Dumbbell,Seated or standing overhead press.,"Press DBs overhead, control down.","Avoid with shoulder impingement/neck pain; keep neutral grip if needed."
Arnold Press,Shoulders,Dumbbell,Rotating press for front delts.,"Start palms in, rotate as you press, reverse down.","Caution with shoulder impingement; keep ROM controlled and light."
Dumbbell Lateral Raise,Shoulders,Dumbbell,Side delt isolation.,"Raise DBs to shoulder height, slight bend, lower slowly.","Avoid with shoulder impingement; stop below painful range."
Lean-Away Lateral Raise,Shoulders,Dumbbell,Lateral raise with more tension.,"Hold support, lean away, raise DB to shoulder height.","Caution with shoulder pain; keep light and strict."
Dumbbell Front Raise,Shoulders,Dumbbell,Front delt raise.,"Lift DBs to eye level, lower slowly.","Caution with shoulder impingement; keep thumbs up if painful."
Dumbbell Rear Delt Fly,Shoulders,Dumbbell,Rear delt isolation from hinge.,"Hinge forward, raise arms out/back, squeeze rear delts.","Avoid with low-back pain—support chest if needed."
Chest-Supported Dumbbell Row,Back,Dumbbell,Row supported on incline bench.,"Lie chest on incline, row DBs to hips, lower.","Good for low-back issues; caution with shoulder pain."
One-Arm Dumbbell Row,Back,Dumbbell,Single-arm row using bench support.,"Brace on bench, pull DB to hip, lower.","Caution with shoulder pain; keep spine neutral if low-back issues."
Dumbbell Renegade Row,Core,Dumbbell,Plank row for core/back.,"In plank, row one DB, resist rotation.","Avoid with wrist/shoulder pain; modify from knees."
Dumbbell Shrug,Shoulders,Dumbbell,Trap-focused shrug.,"Hold DBs, shrug up, pause, lower.","Caution with neck pain; avoid shoulder rolling."
Dumbbell Farmer's Carry,Core,Dumbbell,Loaded carry for grip/core.,"Walk tall holding DBs, ribs down, steady steps.","Avoid with acute low-back pain; start light if shoulder issues."
Dumbbell Suitcase Carry,Core,Dumbbell,Single-arm carry for anti-lateral flexion.,"Hold one DB, walk without leaning.","Avoid with low-back pain; keep load manageable."
Dumbbell Biceps Curl,Biceps,Dumbbell,Standard curl.,"Curl DBs, keep elbows still, lower slowly.","Avoid with elbow tendonitis; use neutral grip if needed."
Alternating Dumbbell Curl,Biceps,Dumbbell,Single-arm alternating curl.,"Curl one arm at a time, control down.","Caution with elbow/wrist pain; avoid swinging."
Hammer Curl,Biceps,Dumbbell,Neutral-grip curl for brachialis.,"Curl with palms facing in, lower.","Often easier on wrists; avoid with elbow pain if aggravated."
Cross-Body Hammer Curl,Biceps,Dumbbell,Hammer curl across torso.,"Curl DB toward opposite shoulder, lower.","Caution with elbow pain; keep movement controlled."
Zottman Curl,Biceps,Dumbbell,Curl up supinated, down pronated.,"Curl up palms up, rotate palms down, lower.","Avoid with wrist pain; use light weights."
Concentration Curl,Biceps,Dumbbell,Seated strict curl.,"Elbow on inner thigh, curl DB, lower.","Avoid with elbow pain; don't hyperflex wrist."
Dumbbell Triceps Kickback,Triceps,Dumbbell,Triceps extension from hinge.,"Hinge, upper arm fixed, extend elbow, lower.","Avoid with elbow pain; keep shoulder stable."
Overhead Dumbbell Triceps Extension,Triceps,Dumbbell,Overhead extension for long head.,"Hold one or two DBs overhead, bend elbows, extend.","Caution with shoulder mobility issues; avoid if shoulder pain."
Lying Dumbbell Triceps Extension,Triceps,Dumbbell,Skull crusher with DBs.,"Lie down, lower DBs by head, extend.","Avoid with elbow tendonitis; keep elbows in."
Dumbbell Goblet Squat,Quads,Dumbbell,Front-loaded squat holding one DB.,"Hold DB at chest, squat, drive up.","Caution with knee pain; keep depth pain-free."
Dumbbell Front Squat (two DBs),Quads,Dumbbell,Squat holding DBs at shoulders.,"DBs at shoulders, squat down, stand.","Caution with wrist/shoulder issues; keep elbows forward."
Dumbbell Walking Lunge,Glutes,Dumbbell,Lunge forward while walking.,"Step forward, lower, push through front foot to continue.","Avoid with knee pain; use shorter stride if hip pain."
Dumbbell Reverse Lunge,Glutes,Dumbbell,Reverse step lunge with DBs.,"Step back, lower, stand through front leg.","Avoid with knee pain; caution with balance issues."
Dumbbell Bulgarian Split Squat,Quads,Dumbbell,Rear-foot elevated split squat with DBs.,"Back foot on bench, descend, drive up.","Avoid with knee pain; use support and lighter load."
Dumbbell Step-Up,Glutes,Dumbbell,Step onto box holding DBs.,"Step up through working leg, stand, step down.","Avoid with knee pain; adjust box height."
Dumbbell Romanian Deadlift,Hamstrings,Dumbbell,Hip hinge with DBs.,"Hold DBs, hinge hips back, feel hamstrings, stand.","Avoid with acute low-back pain; keep neutral spine."
Single-Leg Dumbbell RDL,Hamstrings,Dumbbell,Single-leg hinge for hamstrings/glutes.,"Balance on one leg, hinge, reach DBs down, stand.","Caution with balance/ankle injury; avoid with acute hamstring strain."
Dumbbell Hip Thrust,Glutes,Dumbbell,Hip thrust with DB on hips.,"Upper back on bench, DB on hips, thrust up, lower.","Caution with low-back pain; avoid overextension."
Dumbbell Glute Bridge,Glutes,Dumbbell,Floor bridge with DB load.,"DB on hips, lift hips, squeeze glutes, lower.","Caution with low-back pain; keep ribs down."
Dumbbell Calf Raise,Calves,Dumbbell,Standing calf raise holding DBs.,"Rise onto toes, pause, lower fully.","Caution with Achilles tendinopathy; use slow tempo."
Dumbbell Wrist Curl,Arms,Dumbbell,Forearm flexor exercise.,"Forearms supported, curl wrists up, lower.","Avoid with wrist pain/carpal tunnel flare; keep light."
Dumbbell Reverse Wrist Curl,Arms,Dumbbell,Forearm extensor exercise.,"Forearms supported, lift knuckles up, lower.","Avoid with wrist pain; small ROM."
Dumbbell Turkish Get-Up,Full body,Dumbbell,Full-body stability movement.,"Rise from floor to standing with DB overhead, reverse down.","Avoid with shoulder instability or dizziness; start light and master technique."
Dumbbell Thruster,Full body,Dumbbell,Squat to press combo.,"Squat with DBs at shoulders, stand and press overhead.","Avoid with knee/shoulder injuries; keep loads light."
Dumbbell Chest-Supported Rear Delt Row,Back,Dumbbell,Rear delt/mid-back row on bench.,"Chest on incline, row elbows out, squeeze.","Caution with shoulder pain; keep range comfortable."
Dumbbell Incline Curl,Biceps,Dumbbell,Curl with biceps stretched on incline.,"Back on incline, curl without moving shoulders.","Avoid with biceps tendon pain; keep lighter load and slow tempo."
Dumbbell Squeeze Press,Chest,Dumbbell,Press while squeezing DBs together.,"Press DBs together over chest, lower, keep squeeze.","Caution with wrist pain; keep wrists straight."
Machine Chest Press,Chest,Machine,Seated machine press for chest.,"Set seat so handles align mid-chest, press, return slowly.","Caution with shoulder pain; keep elbows slightly below shoulders."
Incline Machine Chest Press,Chest,Machine,Upper-chest focused machine press.,"Adjust incline and seat, press handles, control back.","Avoid with shoulder impingement; limit range if painful."
Pec Deck Fly,Chest,Machine,Chest fly on pec-deck.,"Forearms on pads, bring arms together, slow return.","Avoid with shoulder instability; keep ROM comfortable."
Machine Shoulder Press,Shoulders,Machine,Seated overhead press machine.,"Adjust seat, press up, lower under control.","Avoid with shoulder/neck pain; use neutral grip if available."
Machine Lateral Raise,Shoulders,Machine,Side delt isolation machine.,"Set pads on elbows, raise to shoulder height, lower slowly.","Avoid with shoulder impingement; keep weight light."
Reverse Pec Deck (Rear Delt),Shoulders,Machine,Rear delt fly on pec-deck.,"Face machine, open arms back, squeeze rear delts.","Caution with shoulder pain; keep range pain-free."
Lat Pulldown Machine,Back,Machine,Vertical pull for lats.,"Grip bar, pull to upper chest, control up.","Avoid with shoulder pain; don't pull behind neck."
Assisted Pull-Up Machine,Back,Machine,Assisted pull-ups on machine.,"Kneel/stand on platform, pull chin over bar, lower.","Avoid with shoulder/elbow pain; use controlled tempo."
Seated Cable Row Machine (selectorised),Back,Machine,Rowing machine for mid-back.,"Chest up, pull handles to torso, squeeze, return.","Caution with low-back pain; keep neutral spine."
Machine High Row,Back,Machine,Row path angled for upper back.,"Pull handles toward upper ribs, squeeze, return.","Caution with shoulder pain; keep elbows slightly down."
Machine Pullover,Back,Machine,Lat-focused pullover machine.,"Lock elbows slightly bent, pull pads down, return.","Avoid with shoulder impingement; keep range comfortable."
Back Extension Machine,Back,Machine,Hip hinge/back extension on machine.,"Set pad at hips, hinge forward, extend to neutral.","Avoid with acute low-back pain; stop at neutral, no hyperextension."
Ab Crunch Machine,Abs,Machine,Machine crunch for abs.,"Set ROM, crunch by pulling ribs down, return slowly.","Avoid with hernia/acute low-back pain; keep controlled."
Torso Rotation Machine,Core,Machine,Rotational core machine.,"Rotate torso against resistance, return slowly.","Avoid with acute low-back/SI pain; use small range."
Hip Abductor Machine,Glutes,Machine,Outer hip/glute med isolation.,"Sit tall, push knees out, pause, return.","Caution with hip pain; keep ROM comfortable."
Hip Adductor Machine,Legs,Machine,Inner thigh adductor work.,"Squeeze knees in, pause, return.","Avoid with groin strain; start light."
Leg Press,Quads,Machine,Compound leg press.,"Feet on platform, lower sled to depth, press up without locking hard.","Avoid with acute knee/hip issues; caution with low-back—don't round pelvis at bottom."
Hack Squat Machine,Quads,Machine,Squat pattern with back support.,"Set feet, lower under control, press up.","Avoid with knee pain; adjust foot position and depth."
Smith Machine Squat,Quads,Machine,Guided bar squat on Smith machine.,"Feet slightly forward, squat to depth, stand.","Caution with knee/back issues; keep natural path and depth."
Smith Machine Split Squat,Quads,Machine,Split squat using Smith for stability.,"Set stance, lower rear knee, drive up.","Avoid with knee pain; adjust stance length."
Leg Extension,Quads,Machine,Quad isolation exercise.,"Align knee with pivot, extend to near lockout, lower slowly.","Avoid with knee pain/patellar issues; keep ROM pain-free and moderate load."
Seated Leg Curl,Hamstrings,Machine,Hamstring curl seated.,"Set pad above heels, curl down, control up.","Avoid with hamstring strain; start light."
Lying Leg Curl,Hamstrings,Machine,Prone hamstring curl.,"Curl heels to glutes, squeeze, lower.","Avoid with hamstring strain; keep hips down."
Standing Leg Curl,Hamstrings,Machine,Single-leg hamstring curl.,"Curl heel toward glutes, lower slowly.","Avoid with hamstring strain; use light load."
Glute Drive Machine,Glutes,Machine,Hip thrust on dedicated machine.,"Set pad on hips, drive up, squeeze, lower.","Caution with low-back pain; avoid overextension."
Cable/Selectorised Pull-Through Machine,Glutes,Machine,Hip hinge on machine/cable station.,"Hinge back, then drive hips forward to stand.","Avoid with low-back pain; keep movement from hips."
Seated Calf Raise Machine,Calves,Machine,Calf raise with knees bent.,"Lower heels, rise onto toes, pause, lower.","Caution with Achilles issues; slow tempo."
Standing Calf Raise Machine,Calves,Machine,Straight-leg calf raise machine.,"Press through toes, pause, lower fully.","Caution with Achilles tendinopathy; use pain-free range."
Donkey Calf Raise Machine,Calves,Machine,Calf raise with hips flexed.,"Lower heels, rise, pause, lower.","Avoid with low-back pain if position aggravates."
Machine Biceps Curl,Biceps,Machine,Selectorised biceps curl.,"Set elbow pivot, curl, squeeze, lower.","Avoid with elbow pain; keep smooth reps."
Machine Triceps Extension,Triceps,Machine,Selectorised triceps pressdown/extension.,"Extend elbows to full range, control back.","Avoid with elbow pain; keep wrists neutral."
Dip Machine (assisted),Chest,Machine,Assisted dip emphasising chest/triceps.,"Lower to comfortable depth, press up.","Avoid with shoulder pain/instability; limit depth."
Smith Machine Bench Press,Chest,Machine,Bench press with guided Smith bar.,"Lower to chest, press up, keep wrists stacked.","Caution with shoulder pain; bar path fixed—stop if pinching."
Cable Crossover Station (weight stack),Chest,Machine,Crossover using functional trainer stacks.,"Set pulleys, bring handles together, control back.","Avoid with shoulder instability; keep slight elbow bend."
Smith Machine Romanian Deadlift,Hamstrings,Machine,RDL using Smith machine for guided path.,"Stand under bar, hinge hips back, lower to mid-shin, stand tall.","Avoid with acute low-back pain; keep neutral spine and start light."
Cable Chest Fly,Chest,Cable,Standing fly with cables.,"Set pulleys, step forward, bring hands together, return slowly.","Avoid with shoulder instability; keep slight elbow bend."
Low-to-High Cable Fly,Chest,Cable,Upper-chest cable fly.,"Handles low, sweep up toward eye level, squeeze, return.","Caution with shoulder impingement; keep ROM pain-free."
High-to-Low Cable Fly,Chest,Cable,Lower-chest cable fly.,"Handles high, sweep down and across, squeeze, return.","Caution with shoulder pain; keep shoulders down."
Cable Crossover,Chest,Cable,Cross hands slightly for peak contraction.,"Bring handles together and slightly past midline, control back.","Avoid with shoulder instability; moderate ROM."
Cable Press (standing),Chest,Cable,Standing single or double cable press.,"Press handles forward, resist rotation, return.","Caution with shoulder pain; keep elbows ~45°."
Cable Lat Pulldown,Back,Cable,Pulldown using cable stack.,"Grip bar, pull to upper chest, control up.","Avoid behind-the-neck pulls if shoulder pain."
Cable Straight-Arm Pulldown,Back,Cable,Lat isolation with straight arms.,"Arms straight, pull bar to thighs, return slowly.","Avoid with shoulder impingement; keep ribs down."
Cable Seated Row,Back,Cable,Seated cable row for mid-back.,"Pull handle to torso, squeeze shoulder blades, return.","Caution with low-back pain; sit tall."
One-Arm Cable Row,Back,Cable,Single-arm row for symmetry.,"Row handle to hip, avoid torso twist, return.","Caution with shoulder pain; keep elbow close."
Cable Face Pull,Shoulders,Cable,Rear delts/external rotators.,"Pull rope to face, elbows high, squeeze, return.","Good for shoulders; avoid if acute shoulder pain flare."
Cable Lateral Raise,Shoulders,Cable,Side delt raise with cable tension.,"Cable low, raise arm to shoulder height, lower slowly.","Avoid with shoulder impingement; keep light."
Cable Rear Delt Fly,Shoulders,Cable,Rear delt fly from cables.,"Cross cables, open arms back, squeeze, return.","Caution with shoulder pain; small ROM."
Cable Upright Row,Shoulders,Cable,Upright pull on cable.,"Pull bar to upper chest, elbows up, lower.","Avoid with shoulder impingement—use wide grip or skip."
Cable Biceps Curl,Biceps,Cable,Curl with cable for constant tension.,"Curl bar/rope, squeeze, lower slowly.","Avoid with elbow pain; keep wrists neutral."
Cable Rope Hammer Curl,Biceps,Cable,Neutral-grip cable curl.,"Curl rope ends up, control down.","Caution with elbow pain; avoid swinging."
Cable Triceps Pushdown (rope),Triceps,Cable,Triceps extension on cable.,"Elbows tucked, press rope down, spread at bottom, return.","Avoid with elbow pain; keep shoulders relaxed."
Cable Triceps Pushdown (bar),Triceps,Cable,Straight-bar triceps pushdown.,"Press bar down to lockout, control up.","Caution with wrist pain; use angled bar if needed."
Overhead Cable Triceps Extension,Triceps,Cable,Overhead rope extension.,"Face away, elbows up, extend, return.","Caution with shoulder mobility limits; keep light."
Cable Pull-Through,Glutes,Cable,Hip hinge using cable between legs.,"Hinge back, then drive hips forward, squeeze glutes.","Avoid with low-back pain; keep spine neutral."
Cable Hip Abduction,Glutes,Cable,Standing hip abduction with ankle strap.,"Move leg out to side, pause, return.","Avoid with hip pain; keep pelvis level."
Cable Hip Extension (kickback),Glutes,Cable,Glute kickback with ankle strap.,"Kick leg back without arching low back, return.","Avoid with low-back pain; keep ribs down."
Cable Woodchop (high-to-low),Core,Cable,Rotational core chop.,"Rotate through torso/hips, bring handle across body, return.","Avoid with acute low-back/SI pain; use small range."
Cable Pallof Press,Core,Cable,Anti-rotation core press.,"Press handle straight out, hold, return.","Avoid with acute shoulder pain; adjust height and stance."
Cable Crunch,Abs,Cable,Kneeling cable crunch.,"Kneel, pull rope down by curling spine, return slowly.","Avoid with hernia/acute low-back pain; keep controlled."
Cable Leg Curl (ankle strap),Hamstrings,Cable,Hamstring curl on cable.,"Attach strap, curl heel toward glute, lower.","Avoid with hamstring strain; start light."
Push-Up,Chest,Bodyweight,Classic bodyweight chest press.,"Hands under shoulders, body straight, lower chest to floor, press up.","Avoid with wrist pain/shoulder impingement; elevate hands if needed."
Incline Push-Up,Chest,Bodyweight,Easier push-up on bench.,"Hands on bench, maintain plank, lower, press.","Good for beginners; caution with wrist pain."
Decline Push-Up,Chest,Bodyweight,Harder push-up with feet elevated.,"Feet on bench, lower, press.","Avoid with shoulder pain; keep elbows ~45°."
Diamond Push-Up,Triceps,Bodyweight,Triceps-focused push-up.,"Hands close/diamond, lower with elbows tucked, press.","Avoid with wrist/elbow pain; modify on knees."
Pike Push-Up,Shoulders,Bodyweight,Shoulder-focused push-up.,"Hips high, lower head toward floor, press.","Avoid with shoulder impingement; reduce range."
Handstand Push-Up (wall),Shoulders,Bodyweight,Advanced overhead press.,"Kick up to wall, lower head, press to lockout.","Avoid with neck/shoulder issues; high skill—progress carefully."
Pull-Up,Back,Bodyweight,Vertical pull using bar.,"Hang, pull chin over bar, lower fully.","Avoid with shoulder/elbow pain; use assistance if needed."
Chin-Up,Back,Bodyweight,Supinated pull-up emphasising biceps.,"Pull chin over bar, control down.","Caution with biceps tendonitis/elbow pain."
Inverted Row,Back,Bodyweight,Horizontal row under bar/TRX.,"Body straight, pull chest to bar, lower.","Avoid with shoulder pain; adjust angle for difficulty."
Dip (parallel bars),Chest,Bodyweight,Bodyweight dip for chest/triceps.,"Lower to comfortable depth, press up.","Avoid with shoulder pain/instability; limit depth or use assistance."
Bodyweight Squat,Quads,Bodyweight,Basic squat pattern.,"Feet shoulder width, sit down, stand.","Avoid with acute knee/hip pain; reduce depth."
Jump Squat,Legs,Bodyweight,Explosive squat jump.,"Squat, jump up, land softly, repeat.","Avoid with knee/ankle injuries; not for acute joint pain."
Walking Lunge (bodyweight),Glutes,Bodyweight,Forward lunges with no load.,"Step forward, lower, push through front foot.","Avoid with knee pain; keep knee tracking toes."
Reverse Lunge (bodyweight),Glutes,Bodyweight,Reverse step lunge.,"Step back, lower, stand.","Caution with balance issues; use support."
Bulgarian Split Squat (bodyweight),Quads,Bodyweight,Rear-foot elevated split squat.,"Back foot on bench, descend, drive up.","Avoid with knee pain; shorten range and use support."
Step-Up (bodyweight),Glutes,Bodyweight,Step onto box/bench.,"Step up, stand tall, step down controlled.","Avoid with knee pain; lower step height."
Single-Leg Glute Bridge,Glutes,Bodyweight,Glute bridge one leg at a time.,"One foot on floor, lift hips, squeeze, lower.","Caution with hamstring cramp; avoid if acute low-back pain."
Nordic Hamstring Curl (assisted),Hamstrings,Bodyweight,Eccentric hamstring strength.,"Kneel anchored, lower slowly, push up to start.","Avoid with hamstring strain; progress gradually."
Calf Raise (bodyweight),Calves,Bodyweight,Standing calf raise.,"Rise onto toes, pause, lower.","Caution with Achilles tendinopathy; slow tempo."
Plank,Core,Bodyweight,Anti-extension core hold.,"Elbows under shoulders, hold straight line.","Avoid with shoulder pain; modify on knees."
Side Plank,Core,Bodyweight,Anti-lateral flexion core hold.,"Stack feet, elbow under shoulder, lift hips.","Avoid with shoulder pain; bend bottom knee to modify."
Dead Bug,Core,Bodyweight,Core stability drill.,"Back flat, extend opposite arm/leg, alternate.","Good for low-back; stop if back arches."
Hanging Knee Raise,Abs,Bodyweight,Hanging core exercise.,"Hang, raise knees to chest, lower slowly.","Avoid with shoulder pain; caution with hip flexor strain."
Hanging Leg Raise,Abs,Bodyweight,Advanced hanging leg raise.,"Hang, raise straight legs, control down.","Avoid with low-back/hip flexor pain; use knee raise instead."
Mountain Climber,Full body,Bodyweight,Core + conditioning movement.,"In plank, drive knees alternating, keep hips stable.","Avoid with wrist/shoulder pain; slow down or elevate hands."
Kettlebell Swing,Glutes,Kettlebell,Explosive hip hinge for posterior chain.,"Hike KB back, snap hips to swing to chest height, let it float, hinge again.","Avoid with acute low-back pain; hinge (not squat) and keep spine neutral."
Kettlebell Goblet Squat,Quads,Kettlebell,Front-loaded squat holding KB.,"Hold KB at chest, squat down, stand.","Caution with knee pain; keep depth comfortable."
Kettlebell Front Rack Squat,Quads,Kettlebell,Squat with KBs in rack position.,"Rack KB(s), squat, stand tall.","Caution with wrist/shoulder discomfort; keep elbows in."
Kettlebell Deadlift,Hamstrings,Kettlebell,Hip hinge deadlift with KB.,"KB between feet, hinge, stand, lower.","Avoid with low-back pain; keep neutral spine."
Kettlebell Romanian Deadlift,Hamstrings,Kettlebell,RDL with KB(s).,"Hold KB(s), hinge to mid-shin, stand.","Avoid with acute low-back pain; control tempo."
Kettlebell Clean,Full body,Kettlebell,Explosive clean to rack.,"Hike, pull and rotate KB to rack softly.","Avoid with wrist/forearm pain; learn technique first."
Kettlebell Press,Shoulders,Kettlebell,Single-arm overhead press.,"Rack KB, press overhead, lower.","Avoid with shoulder impingement; keep ribs down and neutral wrist."
Kettlebell Push Press,Shoulders,Kettlebell,Leg-driven KB press.,"Dip, drive, press, reset.","Avoid with knee/ankle injuries; caution with shoulder pain."
Kettlebell Snatch,Full body,Kettlebell,Explosive snatch overhead.,"Swing then punch through overhead, control down.","Avoid with shoulder/wrist issues; high-skill—progress gradually."
Kettlebell Turkish Get-Up,Full body,Kettlebell,Full-body stability get-up.,"Stand up from floor with KB overhead, reverse down.","Avoid with shoulder instability/dizziness; start light."
Kettlebell Row,Back,Kettlebell,Single-arm KB row.,"Hinge and brace, row KB to hip, lower.","Caution with low-back pain; support with bench if needed."
Kettlebell Halo,Shoulders,Kettlebell,Shoulder mobility circle.,"Circle KB around head slowly, keep ribs down.","Avoid with shoulder pain; keep light and pain-free."
Kettlebell Windmill,Core,Kettlebell,Core/hip hinge with overhead KB.,"KB overhead, hinge sideways to touch shin, stand.","Avoid with low-back/shoulder issues; high mobility demand."
Kettlebell Farmer Carry,Core,Kettlebell,Loaded carry with KBs.,"Walk tall holding KBs, steady breath.","Avoid with acute low-back pain; keep load moderate."
Kettlebell Suitcase Carry,Core,Kettlebell,Single KB carry for obliques.,"Hold KB one side, walk without leaning.","Avoid with low-back pain; keep short sets."
Band Pull-Apart,Shoulders,Resistance band,Upper-back/rear-delt band drill.,"Hold band at chest height, pull apart, control back.","Good for shoulder health; avoid if acute shoulder pain."
Band Face Pull,Shoulders,Resistance band,Rear delt/rotator cuff activation.,"Anchor band, pull toward face, elbows high.","Avoid if shoulder pain worsens; keep light."
Band Chest Press,Chest,Resistance band,Standing band press.,"Band anchored behind, press forward, return.","Caution with shoulder pain; keep elbows ~45°."
Band Row,Back,Resistance band,Standing/seated band row.,"Anchor band, pull to ribs, squeeze, return.","Caution with elbow/shoulder pain; keep neutral wrist."
Band Lat Pulldown (kneeling),Back,Resistance band,Band pulldown for lats.,"Anchor overhead, pull elbows down to sides, return.","Avoid with shoulder pain; don't pull behind neck."
Band Biceps Curl,Biceps,Resistance band,Curl against band resistance.,"Stand on band, curl up, lower slowly.","Avoid with elbow pain; keep wrists neutral."
Band Triceps Pressdown,Triceps,Resistance band,Pressdown with band anchored high.,"Elbows tucked, press down to lockout, return.","Avoid with elbow pain; keep shoulders relaxed."
Band Good Morning,Hamstrings,Resistance band,Hip hinge with band around neck/feet.,"Band under feet and across upper back, hinge, stand.","Avoid with low-back pain; keep neutral spine and light tension."
Band Glute Kickback,Glutes,Resistance band,Glute extension with mini-band/ankle band.,"Extend leg back, squeeze glute, return.","Avoid with low-back pain—don't arch."
Band Lateral Walk,Glutes,Resistance band,Glute med activation with mini-band.,"Band above knees/ankles, step side-to-side under tension.","Avoid with knee pain; keep knees tracking toes."
Medicine Ball Slam,Full body,Medicine ball,Powerful slam for core/conditioning.,"Lift ball overhead, slam to floor, catch/retrieve safely.","Avoid with shoulder/back injuries; use lighter ball and hinge safely."
Medicine Ball Chest Pass,Chest,Medicine ball,Explosive chest throw.,"Hold at chest, throw to wall/partner, catch softly.","Avoid with shoulder pain; don't hyperextend wrists."
Medicine Ball Rotational Throw,Core,Medicine ball,Rotational power throw.,"Rotate hips/torso, throw ball to wall, reset.","Avoid with acute low-back/SI pain; keep range controlled."
Medicine Ball Overhead Throw,Full body,Medicine ball,Explosive overhead heave.,"Dip, extend, throw overhead (open space), retrieve.","Avoid with shoulder/low-back pain; use light ball."
Medicine Ball Russian Twist,Abs,Medicine ball,Seated trunk rotation with ball.,"Sit tall, rotate side-to-side, keep control.","Avoid with low-back pain; keep spine tall and reduce range."`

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
  "Abs": "abs",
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
}

function normalizeName(name: string): string {
  // Normalize exercise names for comparison (remove extra spaces, lowercase)
  return name.trim().toLowerCase().replace(/\s+/g, " ")
}

function parseCSV(csv: string): any[] {
  const lines = csv.trim().split("\n")
  const headers = lines[0].split(",").map((h) => h.trim())
  const exercises: any[] = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]
    // Handle CSV with quoted fields that may contain commas
    const values: string[] = []
    let current = ""
    let inQuotes = false

    for (let j = 0; j < line.length; j++) {
      const char = line[j]
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === "," && !inQuotes) {
        values.push(current.trim())
        current = ""
      } else {
        current += char
      }
    }
    values.push(current.trim()) // Add last value

    if (values.length >= headers.length) {
      const exercise: any = {}
      headers.forEach((header, index) => {
        exercise[header] = values[index] || ""
      })
      exercises.push(exercise)
    }
  }

  return exercises
}

function normalizeExercise(exercise: any) {
  return {
    name: exercise["Exercise Name"] || exercise.name,
    description: exercise.Description || exercise.description || null,
    primaryMuscle: muscleMapping[exercise["Primary Muscle"]] || exercise.primaryMuscle?.toLowerCase() || null,
    secondaryMuscles: [],
    equipment: equipmentMapping[exercise.Equipment] || exercise.equipment?.toLowerCase() || null,
    category: "strength",
    instructions: exercise.Instructions || exercise.instructions || null,
    youtubeUrl: null,
    imageUrl: null,
    tags: [],
    injuryConsiderations: exercise["Injury Considerations"] || exercise.injuryConsiderations || null,
  }
}

async function main() {
  console.log("🔍 Comparing exercises and removing duplicates...\n")

  // Get existing exercises from database
  const existingExercises = await prisma.exercise.findMany({
    select: { id: true, name: true },
  })

  const existingNames = new Set(
    existingExercises.map((e) => normalizeName(e.name))
  )

  console.log(`📊 Found ${existingExercises.length} existing exercises in database\n`)

  // Parse CSV data
  const csvExercises = parseCSV(csvData)
  console.log(`📦 Found ${csvExercises.length} exercises in CSV\n`)

  // Normalize and filter duplicates
  const uniqueExercises: any[] = []
  const duplicates: string[] = []

  for (const exercise of csvExercises) {
    const normalized = normalizeExercise(exercise)
    const normalizedName = normalizeName(normalized.name)

    if (existingNames.has(normalizedName)) {
      duplicates.push(normalized.name)
    } else {
      uniqueExercises.push(normalized)
      existingNames.add(normalizedName) // Track to avoid duplicates within CSV
    }
  }

  console.log(`✅ Found ${uniqueExercises.length} unique new exercises`)
  console.log(`⏭️  Skipped ${duplicates.length} duplicates\n`)

  if (duplicates.length > 0) {
    console.log("📋 Duplicates found:")
    duplicates.slice(0, 10).forEach((name) => console.log(`   - ${name}`))
    if (duplicates.length > 10) {
      console.log(`   ... and ${duplicates.length - 10} more`)
    }
    console.log()
  }

  // Create JSON folder
  const jsonDir = path.join(process.cwd(), "json")
  if (!fs.existsSync(jsonDir)) {
    fs.mkdirSync(jsonDir, { recursive: true })
    console.log(`📁 Created JSON folder: ${jsonDir}\n`)
  }

  // Save unique exercises to JSON file
  const jsonPath = path.join(jsonDir, "unique-exercises.json")
  fs.writeFileSync(jsonPath, JSON.stringify(uniqueExercises, null, 2))
  console.log(`💾 Saved ${uniqueExercises.length} unique exercises to: ${jsonPath}\n`)

  // Optionally import them
  if (uniqueExercises.length > 0) {
    console.log("🌱 Importing unique exercises...\n")
    let created = 0
    let errors = 0

    for (const exercise of uniqueExercises) {
      try {
        await prisma.exercise.create({
          data: exercise,
        })
        console.log(`✅ Created: ${exercise.name}`)
        created++
      } catch (error: any) {
        console.error(`❌ Error with ${exercise.name}:`, error.message)
        errors++
      }
    }

    console.log(`\n✅ Import complete!`)
    console.log(`   Created: ${created}`)
    console.log(`   Errors: ${errors}`)
  } else {
    console.log("ℹ️  No new exercises to import")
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

