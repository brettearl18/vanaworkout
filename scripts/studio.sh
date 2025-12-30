#!/bin/bash
# Load .env.local and run Prisma Studio

cd "$(dirname "$0")/.."

# Load DATABASE_URL from .env.local
if [ -f .env.local ]; then
  export $(grep DATABASE_URL .env.local | xargs)
fi

# Run Prisma Studio
npx prisma studio


