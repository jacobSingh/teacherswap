# Backend Setup Guide

## Quick Start with MongoDB Atlas (5 minutes)

I've set up the backend to use **MongoDB Atlas** (free cloud database). Here's how to get it working:

### Step 1: Create MongoDB Atlas Account (2 minutes)

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for free (use Google/GitHub for fastest signup)
3. Create a new **FREE** M0 cluster:
   - Provider: AWS
   - Region: Choose closest to you
   - Cluster Name: Keep default or name it "teacherswap"

### Step 2: Set Up Database Access (1 minute)

1. In Atlas, go to **Database Access** (left sidebar)
2. Click **"Add New Database User"**:
   - Username: `teacherswap`
   - Password: `teacherswap2025` (or generate your own)
   - Database User Privileges: "Read and write to any database"
   - Click **"Add User"**

### Step 3: Set Up Network Access (1 minute)

1. In Atlas, go to **Network Access** (left sidebar)
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (for development)
4. Click **"Confirm"**

### Step 4: Get Connection String (1 minute)

1. Go back to **Database** (left sidebar)
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"**
4. Copy the connection string
5. Update `.env` file with your connection string:
   ```
   MONGODB_URI=mongodb+srv://teacherswap:teacherswap2025@cluster0.xxxxx.mongodb.net/teacherswap?retryWrites=true&w=majority
   ```
   Replace the `xxxxx` with your actual cluster ID from the connection string

### Step 5: Seed the Database

```bash
npx tsx netlify/functions/seed.ts
```

You should see:
```
✅ Database seeded successfully!

Test accounts:
- sarah@example.com / password123
- yuki@example.com / password123
```

### Step 6: Run the App

```bash
npm run netlify
```

Visit http://localhost:8888 and sign in with:
- **Email:** sarah@example.com
- **Password:** password123

## Alternative: Local MongoDB Setup

If you prefer running MongoDB locally:

```bash
# macOS (using Homebrew)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Update .env
MONGODB_URI=mongodb://localhost:27017/teacherswap

# Seed database
npx tsx netlify/functions/seed.ts
```

## Deployment to Netlify

1. **Push to GitHub/GitLab**
2. **Connect to Netlify**
3. **Add Environment Variables:**
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Generate a secure random string

4. **Deploy!**

## API Endpoints

### Authentication
- `POST /.netlify/functions/auth/signup` - Create account
- `POST /.netlify/functions/auth/signin` - Sign in
- `GET /.netlify/functions/auth/me` - Get current user
- `PUT /.netlify/functions/auth` - Update profile

### Listings
- `GET /.netlify/functions/listings` - Get all listings
- `GET /.netlify/functions/listings/:id` - Get single listing
- `POST /.netlify/functions/listings` - Create listing (auth required)
- `PUT /.netlify/functions/listings/:id` - Update listing (auth required)
- `DELETE /.netlify/functions/listings/:id` - Delete listing (auth required)

## Troubleshooting

### "MongooseServerSelectionError: Could not connect to any servers"
- Verify your IP is whitelisted in MongoDB Atlas Network Access
- Check your connection string in `.env` is correct
- Ensure you replaced the password placeholder in the connection string

### "Authentication failed"
- Verify database username and password in MongoDB Atlas Database Access
- Make sure the user has "Read and write to any database" privileges

### Seed script fails
- Run `npx tsx netlify/functions/seed.ts` to see detailed error
- Check MongoDB Atlas cluster is active (not paused)
- Verify `.env` has correct `MONGODB_URI`
