# Navigation Structure - Vana Workout App

## Current Pages

### Admin Pages (✅ Implemented)
- ✅ **Dashboard** (`/admin/dashboard`) - Overview, stats, recent activity
- ✅ **Clients** (`/admin/clients`) - List all clients
- ✅ **Client Detail** (`/admin/clients/[id]`) - Individual client view
- ✅ **Programs** (`/admin/programs`) - List all programs
- ✅ **Program Builder** (`/admin/programs/new`) - Create new program
- ✅ **Program Edit** (`/admin/programs/[id]`) - Edit existing program

### Client Pages (✅ Implemented)
- ✅ **Home** (`/client/home`) - Dashboard, today's workout
- ✅ **Program View** (`/client/program/[id]`) - View assigned program
- ✅ **Workout Session** (`/client/workout/[id]`) - Log workout
- ✅ **Progress** (`/client/progress`) - View progress, charts, PRs
- ✅ **Check-In** (`/client/checkin`) - Daily check-ins (weight, steps, notes)

---

## Recommended Admin Pages to Develop

### 1. **Exercise Library** 🔴 High Priority
**Route:** `/admin/exercises`

**Purpose:** Central repository of all exercises that can be used in programs

**Features:**
- Browse/search exercises
- Create/edit/delete exercises
- Exercise details (name, muscle groups, equipment, instructions)
- YouTube video links (already supported in schema)
- Exercise categories/tags
- Exercise templates for quick program building
- Import/export exercises

**Why it's needed:**
- Reusability - don't recreate exercises for each program
- Consistency - standardize exercise names and details
- Efficiency - faster program building
- Quality - maintain exercise database with proper instructions

---

### 2. **Analytics & Reports** 🟡 Medium Priority
**Route:** `/admin/analytics`

**Purpose:** Deep insights into client engagement and program performance

**Features:**
- Client engagement metrics
- Program completion rates
- Most/least effective programs
- Client retention rates
- Workout frequency trends
- Volume progression charts
- Client progress comparisons
- Export reports (PDF/CSV)

**Why it's needed:**
- Data-driven decisions
- Identify successful programs
- Track business metrics
- Client retention insights

---

### 3. **Settings** 🟡 Medium Priority
**Route:** `/admin/settings`

**Purpose:** Configure app settings and account management

**Features:**
- **Account Settings:**
  - Profile information
  - Change password
  - Email preferences
  - Notification settings
- **App Settings:**
  - Default program duration
  - Exercise library preferences
  - Units (kg/lbs, metric/imperial)
  - Date/time formats
- **Business Settings:**
  - Company/branding info
  - Client onboarding flow
  - Default program templates

**Why it's needed:**
- Personalization
- Branding customization
- User preferences
- System configuration

---

### 4. **Templates** 🟢 Low Priority
**Route:** `/admin/templates`

**Purpose:** Pre-built program templates for quick client onboarding

**Features:**
- Browse program templates
- Create template from existing program
- Template categories (Strength, Cardio, Hypertrophy, etc.)
- Template marketplace (future)
- Quick assign template to client

**Why it's needed:**
- Faster client onboarding
- Consistency across clients
- Best practices sharing
- Time-saving

---

### 5. **Messages/Communication** 🟢 Low Priority
**Route:** `/admin/messages` or `/admin/communication`

**Purpose:** Communicate with clients directly through the app

**Features:**
- In-app messaging
- Client notifications
- Check-in reminders
- Program milestone messages
- Bulk messaging

**Why it's needed:**
- Better client engagement
- Centralized communication
- Automated reminders
- Relationship building

---

### 6. **Calendar/Schedule** 🟢 Low Priority
**Route:** `/admin/calendar`

**Purpose:** View and manage client workout schedules

**Features:**
- Calendar view of all client workouts
- Upcoming sessions
- Client availability
- Schedule adjustments
- Reminders and notifications

**Why it's needed:**
- Visual schedule overview
- Better time management
- Client coordination

---

## Recommended Client Pages to Develop

### 1. **Programs** (Already exists as `/client/program/[id]`)
- ✅ View assigned program
- ✅ See workout schedule
- ✅ Access exercise videos

### 2. **Settings** 🟡 Medium Priority
**Route:** `/client/settings`

**Features:**
- Profile information
- Goals and preferences
- Notification settings
- Units preferences
- Privacy settings

---

## Suggested Navigation Structure

### Admin Navbar
```
[Logo] Dashboard | Clients | Programs | Exercise Library | Analytics | Settings
```

### Client Navbar
```
[Logo] Home | Programs | Progress | Check-In | Settings
```

---

## Implementation Priority

### Phase 1: Essential (Do First)
1. **Exercise Library** - Critical for program building efficiency
2. **Settings** - Basic account management needed

### Phase 2: Important (Do Next)
3. **Analytics & Reports** - Business insights and client tracking

### Phase 3: Nice to Have (Future)
4. **Templates** - Efficiency feature
5. **Messages** - Communication feature
6. **Calendar** - Scheduling feature

---

## Database Considerations

### Exercise Library Schema
```prisma
model Exercise {
  id          String   @id @default(uuid())
  name        String
  description String?
  muscleGroups String[] // ["chest", "shoulders", "triceps"]
  equipment   String?  // "barbell", "dumbbell", "bodyweight"
  instructions Json?   // Step-by-step instructions
  youtubeUrl  String?
  imageUrl    String?
  tags        String[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  exerciseTemplates ExerciseTemplate[] // Used in programs
  
  @@map("exercises")
}
```

### Settings Schema
```prisma
model AppSettings {
  id        String   @id @default(uuid())
  userId    String   @unique
  preferences Json   // User preferences
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  user User @relation(fields: [userId], references: [id])
  
  @@map("app_settings")
}
```

---

## Next Steps

1. **Update Navbar** - Add new navigation links
2. **Create Exercise Library** - Start with basic CRUD
3. **Create Settings Page** - Basic account settings
4. **Add Analytics** - Start with basic metrics
5. **Enhance existing pages** - Add features as needed


