import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { getDatabase } from './lib/db';

async function seed() {
  try {
    const db = await getDatabase();
    
    // Clear existing data
    await db.collection('users').deleteMany({});
    await db.collection('listings').deleteMany({});

    // Create users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const users = await db.collection('users').insertMany([
      {
        email: 'sarah@example.com',
        password: hashedPassword,
        name: 'Sarah Martinez',
        subject: 'Mathematics',
        gradeLevel: 'High School',
        school: 'Barcelona International School',
        bio: 'Passionate math teacher with 8 years of experience. Love exploring new cultures!',
        createdAt: new Date(),
      },
      {
        email: 'yuki@example.com',
        password: hashedPassword,
        name: 'Yuki Tanaka',
        subject: 'English Literature',
        gradeLevel: 'Middle School',
        school: 'Tokyo International School',
        bio: 'English literature enthusiast looking to experience teaching abroad.',
        createdAt: new Date(),
      },
    ]);

    const sarahId = users.insertedIds[0].toString();
    const yukiId = users.insertedIds[1].toString();

    // Create listings
    await db.collection('listings').insertMany([
      {
        location: 'Barcelona',
        country: 'Spain',
        imageUrl: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&auto=format&fit=crop',
        images: [
          'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1562883676-8c7feb83f09b?w=800&auto=format&fit=crop',
        ],
        title: 'Cozy Apartment in Gothic Quarter',
        description: 'Beautiful 2-bedroom apartment in the heart of Barcelona Gothic Quarter. Walking distance to beaches, restaurants, and cultural sites.',
        rating: 4.9,
        reviewCount: 12,
        bedrooms: 2,
        amenities: ['WiFi', 'Kitchen', 'Washer', 'Balcony'],
        hasCar: true,
        hasPetCare: false,
        teacher: {
          name: 'Sarah Martinez',
          subject: 'Mathematics',
          gradeLevel: 'High School',
        },
        availableDates: [
          { startDate: '2025-06-01', endDate: '2025-08-31' },
          { startDate: '2025-12-15', endDate: '2026-01-05' },
        ],
        userId: sarahId,
        createdAt: new Date(),
      },
      {
        location: 'Tokyo',
        country: 'Japan',
        imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&auto=format&fit=crop',
        images: [
          'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&auto=format&fit=crop',
        ],
        title: 'Modern Studio near Shibuya',
        description: 'Modern studio apartment with amazing city views. Perfect location near Shibuya station with easy access to all Tokyo attractions.',
        rating: 5.0,
        reviewCount: 8,
        bedrooms: 1,
        amenities: ['WiFi', 'Kitchen', 'AC', 'Gym Access'],
        hasCar: false,
        hasPetCare: true,
        teacher: {
          name: 'Yuki Tanaka',
          subject: 'English Literature',
          gradeLevel: 'Middle School',
        },
        availableDates: [
          { startDate: '2025-03-15', endDate: '2025-03-30' },
          { startDate: '2025-06-01', endDate: '2025-08-31' },
        ],
        userId: yukiId,
        createdAt: new Date(),
      },
    ]);

    console.log('✅ Database seeded successfully!');
    console.log('\nTest accounts:');
    console.log('- sarah@example.com / password123');
    console.log('- yuki@example.com / password123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
