# ChatGPT JSON Template for Vana Workout Programs

This template is designed for use with ChatGPT to generate workout programs that reference exercises from the Vana Workout Exercise Library.

## Important Notes

- **Use exercise names from the library** - The system will automatically match exercises by name
- **Do NOT create new exercises** - All exercises must exist in the exercise library
- **Exercise names must match exactly** (case-insensitive matching is supported)

## JSON Structure

```json
{
  "title": "Program Title (Required)",
  "description": "Optional program description",
  "weeks": 4,
  "workouts": [
    {
      "name": "Workout Name (Required)",
      "dayIndex": 0,
      "order": 0,
      "notes": "Optional workout notes",
      "exercises": [
        {
          "name": "Exercise Name from Library (Required - must match library exactly)",
          "notes": "Optional exercise-specific notes for this workout",
          "order": 0,
          "isWarmup": false,
          "technique": null,
          "supersetGroupId": null,
          "sets": [
            {
              "reps": 8,
              "target": "8-10",
              "tempo": "2-0-1",
              "rest": "2-3 min"
            }
          ]
        }
      ]
    }
  ]
}
```

## Field Descriptions

### Program Level
- **title** (required): Program name
- **description** (optional): Program description
- **weeks** (optional): Number of weeks for the program

### Workout Level
- **name** (required): Workout name (e.g., "Day 1 - Upper Body Push")
- **dayIndex** (required): Day number, starting from 0 (0 = Day 1, 1 = Day 2, etc.)
- **order** (optional): Order in program, defaults to workout index
- **notes** (optional): Workout-specific notes

### Exercise Level
- **name** (required): Exercise name - **MUST match an exercise in the library exactly**
- **notes** (optional): Exercise-specific notes for this workout (overrides library notes if needed)
- **order** (optional): Order in workout, defaults to exercise index
- **isWarmup** (optional): `true` for warm-up/activation exercises, `false` otherwise
- **technique** (optional): One of:
  - `null` - No special technique
  - `"superset"` - Part of a superset (requires `supersetGroupId`)
  - `"drop-set"` - Drop set technique
  - `"rest-pause"` - Rest-pause technique
  - `"cluster-set"` - Cluster set technique
  - `"giant-set"` - Giant set technique
  - `"circuit"` - Circuit training
- **supersetGroupId** (optional): Group ID for supersets. Exercises with the same ID will be grouped together. Only used when `technique` is `"superset"`.

### Set Level
- **reps** (optional): Number of reps (can be a number or range like "8-10")
- **target** (optional): Target rep range or description (e.g., "8-10", "12 steps each way")
- **tempo** (optional): Tempo notation (e.g., "2-0-1" = 2 seconds down, 0 pause, 1 second up)
- **rest** (optional): Rest period (e.g., "2-3 min", "90 sec", "60 sec")

## Example: Complete Program

```json
{
  "title": "4-Day Upper/Lower Split",
  "description": "A balanced program focusing on strength and hypertrophy",
  "weeks": 8,
  "workouts": [
    {
      "name": "Day 1 - Upper Body Push",
      "dayIndex": 0,
      "order": 0,
      "notes": "Focus on chest, shoulders, and triceps. Keep 1-2 reps in reserve.",
      "exercises": [
        {
          "name": "Band Lateral Walk",
          "isWarmup": true,
          "technique": null,
          "notes": "Warm-up/activation. Stay under tension; knees track toes.",
          "order": 0,
          "sets": [
            {
              "reps": 12,
              "target": "12 steps each way",
              "tempo": "30 sec",
              "rest": "30 sec"
            }
          ]
        },
        {
          "name": "Barbell Bench Press",
          "isWarmup": false,
          "technique": "superset",
          "supersetGroupId": "superset-1",
          "order": 1,
          "sets": [
            {
              "reps": 8,
              "target": "8-10",
              "tempo": "2-0-1",
              "rest": "2-3 min"
            },
            {
              "reps": 8,
              "target": "8-10",
              "tempo": "2-0-1",
              "rest": "2-3 min"
            },
            {
              "reps": 8,
              "target": "8-10",
              "tempo": "2-0-1",
              "rest": "2-3 min"
            }
          ]
        },
        {
          "name": "Barbell Row",
          "isWarmup": false,
          "technique": "superset",
          "supersetGroupId": "superset-1",
          "order": 2,
          "sets": [
            {
              "reps": 8,
              "target": "8-10",
              "tempo": "2-0-1",
              "rest": "2-3 min"
            },
            {
              "reps": 8,
              "target": "8-10",
              "tempo": "2-0-1",
              "rest": "2-3 min"
            },
            {
              "reps": 8,
              "target": "8-10",
              "tempo": "2-0-1",
              "rest": "2-3 min"
            }
          ]
        },
        {
          "name": "Dumbbell Shoulder Press",
          "isWarmup": false,
          "technique": null,
          "order": 3,
          "sets": [
            {
              "reps": 10,
              "target": "10-12",
              "tempo": "2-1-2",
              "rest": "90 sec"
            },
            {
              "reps": 10,
              "target": "10-12",
              "tempo": "2-1-2",
              "rest": "90 sec"
            },
            {
              "reps": 10,
              "target": "10-12",
              "tempo": "2-1-2",
              "rest": "90 sec"
            }
          ]
        }
      ]
    },
    {
      "name": "Day 2 - Lower Body",
      "dayIndex": 1,
      "order": 1,
      "notes": "Focus on quads, glutes, and hamstrings",
      "exercises": [
        {
          "name": "Barbell Back Squat",
          "isWarmup": false,
          "technique": null,
          "order": 0,
          "sets": [
            {
              "reps": 6,
              "target": "6-8",
              "tempo": "3-0-1",
              "rest": "3-4 min"
            },
            {
              "reps": 6,
              "target": "6-8",
              "tempo": "3-0-1",
              "rest": "3-4 min"
            },
            {
              "reps": 6,
              "target": "6-8",
              "tempo": "3-0-1",
              "rest": "3-4 min"
            }
          ]
        },
        {
          "name": "Barbell Romanian Deadlift",
          "isWarmup": false,
          "technique": null,
          "order": 1,
          "sets": [
            {
              "reps": 8,
              "target": "8-10",
              "tempo": "2-0-1",
              "rest": "2-3 min"
            },
            {
              "reps": 8,
              "target": "8-10",
              "tempo": "2-0-1",
              "rest": "2-3 min"
            }
          ]
        }
      ]
    }
  ]
}
```

## ChatGPT Prompt Template

Use this prompt with ChatGPT (especially if you've uploaded the exercise catalogue):

```
Create a workout program JSON file for the Vana Workout App using ONLY exercises from the provided exercise catalogue.

Requirements:
1. Use exercise names EXACTLY as they appear in the exercise catalogue
2. Do NOT create new exercises - only use exercises that exist in the library
3. Follow this JSON structure:

{
  "title": "[Program Name]",
  "description": "[Program Description]",
  "weeks": [number],
  "workouts": [
    {
      "name": "[Workout Name]",
      "dayIndex": [0, 1, 2, etc.],
      "order": [0, 1, 2, etc.],
      "notes": "[Optional workout notes]",
      "exercises": [
        {
          "name": "[Exercise Name - MUST match catalogue exactly]",
          "notes": "[Optional exercise notes]",
          "order": [0, 1, 2, etc.],
          "isWarmup": [true/false],
          "technique": [null, "superset", "drop-set", "rest-pause", "cluster-set", "giant-set", or "circuit"],
          "supersetGroupId": [null or group ID string if technique is "superset"],
          "sets": [
            {
              "reps": [number],
              "target": "[target description]",
              "tempo": "[tempo notation]",
              "rest": "[rest period]"
            }
          ]
        }
      ]
    }
  ]
}

Create a [X]-day program for [goal/description]. Use exercises from the provided catalogue.
```

## Superset Example

To create a superset, use the same `supersetGroupId` for exercises that should be grouped:

```json
{
  "name": "Barbell Bench Press",
  "technique": "superset",
  "supersetGroupId": "superset-1",
  "sets": [...]
},
{
  "name": "Barbell Row",
  "technique": "superset",
  "supersetGroupId": "superset-1",
  "sets": [...]
}
```

## Notes

- Exercise names are case-insensitive, but should match the library as closely as possible
- If an exercise name doesn't match, the system will still create the program but won't link to the library
- You can override exercise notes per workout using the `notes` field
- YouTube videos from the library will automatically be included
- The `youtubeUrl` field is optional and can override the library default if needed

