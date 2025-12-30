# JSON Templates and Import

This directory contains JSON templates for importing programs and exercises into the Vana Workout App.

## Program Template

The `program-template.json` file shows the structure for creating programs via JSON upload.

### Features Supported in JSON:

- **Program Details**: title, description, weeks
- **Workouts**: name, dayIndex, order, notes
- **Exercises**: 
  - Basic: name, notes, youtubeUrl, order
  - **New**: isWarmup (boolean), technique (string), supersetGroupId (string)
  - Sets: reps, target, tempo, rest

### Technique Options:

- `null` or omitted - No special technique
- `"superset"` - Exercise is part of a superset (use same `supersetGroupId` for grouped exercises)
- `"drop-set"` - Drop set technique
- `"rest-pause"` - Rest-pause technique
- `"cluster-set"` - Cluster set technique
- `"giant-set"` - Giant set technique
- `"circuit"` - Circuit training

### Superset Grouping:

When using `"technique": "superset"`, you can group exercises together by using the same `supersetGroupId`. For example:

```json
{
  "name": "Barbell Bench Press",
  "technique": "superset",
  "supersetGroupId": "group-1",
  "sets": [...]
},
{
  "name": "Barbell Row",
  "technique": "superset",
  "supersetGroupId": "group-1",
  "sets": [...]
}
```

These two exercises will be grouped together as a superset.

### Example Program JSON:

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
      "notes": "Focus on chest, shoulders, and triceps",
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
            }
          ]
        }
      ]
    }
  ]
}
```

## Using ChatGPT to Generate Programs

You can use ChatGPT to generate program JSON files. Here's a prompt template:

```
Create a workout program JSON file for the Vana Workout App with the following structure:

- Title: [Your program name]
- Description: [Program description]
- Weeks: [Number of weeks]
- Workouts: [List of workouts]

Each workout should have:
- name: [Workout name]
- dayIndex: [Day number, starting from 0]
- order: [Order in program, starting from 0]
- notes: [Optional workout notes]
- exercises: [List of exercises]

Each exercise should have:
- name: [Exercise name]
- isWarmup: [true/false]
- technique: [null, "superset", "drop-set", "rest-pause", "cluster-set", "giant-set", or "circuit"]
- supersetGroupId: [null or a group ID string if technique is "superset"]
- notes: [Optional exercise notes]
- youtubeUrl: [Optional YouTube URL or video ID]
- order: [Order in workout, starting from 0]
- sets: [Array of sets]

Each set should have:
- reps: [Number of reps]
- target: [Target rep range or description]
- tempo: [Tempo notation, e.g., "2-0-1"]
- rest: [Rest period, e.g., "2-3 min"]

For supersets, use the same supersetGroupId for exercises that should be grouped together.

Generate a [X]-day program for [goal/description].
```

## Import Methods

### 1. JSON Upload (Recommended for ChatGPT-generated programs)

1. Go to `/admin/programs/new`
2. Click "Upload JSON" button in the Program Details card
3. Select your JSON file
4. The form will be automatically populated with the program data
5. Review and edit as needed
6. Click "Create Program"

### 2. Script Import (For bulk imports)

Use the import script:

```bash
npm run import-program json/your-program.json
```

This requires an admin user ID. The script will:
- Create the program
- Link exercises to the exercise library (if names match)
- Create all workouts and exercises

## Exercise Library Linking

If you include an `exerciseId` in your JSON, the exercise will be linked to the exercise library. If you don't include it but the exercise name matches an exercise in the library, the system will automatically link it.

## Validation

The JSON upload will validate:
- Required fields (title, workout names, exercise names)
- Data types
- Basic structure

If validation fails, you'll see an error message with details.
