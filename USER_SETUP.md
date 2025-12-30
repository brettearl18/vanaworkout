# User Setup Guide

## Step 1: Create Users in Supabase Auth

1. Go to your Supabase Dashboard
2. Navigate to **Authentication > Users**
3. Click **"Add user"** or **"Invite user"**
4. Create these test users:

### Admin User
- **Email**: `admin@example.com`
- **Password**: (choose a secure password, e.g., `Admin123!`)
- **Auto Confirm User**: ✅ (check this box)

### Client Users
- **Email**: `client1@example.com`
- **Password**: (choose a secure password, e.g., `Client123!`)
- **Auto Confirm User**: ✅

- **Email**: `client2@example.com` (optional)
- **Password**: (choose a secure password)
- **Auto Confirm User**: ✅

## Step 2: Get Supabase User UIDs

After creating each user:
1. Click on the user in the list
2. Copy the **User UID** (it's a long string like `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)
3. Keep these UIDs handy for the next step

## Step 3: Link Users to Database

Run the setup script:

```bash
npm run setup-users
```

The script will:
- Ask you for each user's Supabase UID
- Create/update users in your database
- Set the correct roles (ADMIN or CLIENT)
- Create client profiles for client users

## Step 4: Verify Setup

You can verify users were created correctly:

```bash
npm run db:studio
```

This opens Prisma Studio where you can browse your database and see the users table.

## Step 5: (Optional) Seed Sample Data

To add sample programs and workouts:

```bash
npm run seed
```

This creates:
- A sample 4-week strength program
- Program assignments
- Workout sessions

## Step 6: Test Login

1. Start the dev server:
   ```bash
   npm run dev
   ```

2. Go to http://localhost:3000/login

3. Log in with:
   - **Admin**: `admin@example.com` / your password
   - **Client**: `client1@example.com` / your password

## Troubleshooting

### "Unauthorized" error when logging in
- Make sure you've run `npm run setup-users` and linked the Supabase UID
- Verify the `supabaseId` field in the database matches the User UID from Supabase

### Can't find User UID
- In Supabase Dashboard > Authentication > Users
- Click on the user
- The UID is shown at the top of the user details page

### User created but wrong role
- You can manually update the role in Prisma Studio or run the setup script again

