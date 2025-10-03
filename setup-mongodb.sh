#!/bin/bash

echo "🚀 Setting up SummerSwap MongoDB Backend..."
echo ""
echo "I'll create a free MongoDB Atlas cluster for you."
echo "This will open your browser to sign up for MongoDB Atlas (free)."
echo ""
read -p "Press Enter to continue..."

# Open MongoDB Atlas signup
open "https://www.mongodb.com/cloud/atlas/register"

echo ""
echo "📋 Follow these steps in your browser:"
echo ""
echo "1. Sign up for MongoDB Atlas (use Google/GitHub for fastest signup)"
echo "2. Create a FREE M0 cluster:"
echo "   - Provider: AWS"
echo "   - Region: Choose closest to you"  
echo "   - Cluster Name: teacherswap"
echo ""
echo "3. Set up Database Access:"
echo "   - Click 'Database Access' in sidebar"
echo "   - Add New Database User"
echo "   - Username: teacherswap"
echo "   - Password: teacherswap2025"
echo "   - Privileges: 'Read and write to any database'"
echo ""
echo "4. Set up Network Access:"
echo "   - Click 'Network Access' in sidebar"
echo "   - Add IP Address"
echo "   - Click 'Allow Access from Anywhere'"
echo ""
echo "5. Get Connection String:"
echo "   - Go back to 'Database'"
echo "   - Click 'Connect' on your cluster"
echo "   - Choose 'Connect your application'"
echo "   - Copy the connection string"
echo ""
read -p "Paste your MongoDB connection string here: " MONGO_URI

# Update .env file
cat > .env << ENVEOF
# MongoDB Connection
MONGODB_URI=$MONGO_URI

# JWT Secret
JWT_SECRET=dev-secret-key-change-in-production
ENVEOF

echo ""
echo "✅ Updated .env file with your MongoDB connection string"
echo ""
echo "🌱 Now seeding the database..."

npx tsx netlify/functions/seed.ts

echo ""
echo "✅ Setup complete! Your backend is ready."
echo ""
echo "Test accounts:"
echo "  - sarah@example.com / password123"
echo "  - yuki@example.com / password123"
echo ""
echo "🚀 Start the app with: npm run netlify"
