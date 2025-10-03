# TeacherSwap

A home exchange platform specifically designed for educators to swap homes during school breaks and travel opportunities.

## Features

- **Browse Listings**: View teacher homes available for swap around the world
- **Detailed Profiles**: See property details, teacher information, and available dates
- **Smart Matching**: Algorithm-based matching system to find compatible swap partners
- **Messaging System**: Built-in messaging to communicate with potential swap partners
- **Swap Requests**: Send and manage home swap requests
- **User Authentication**: Secure sign-in and sign-up system

## Tech Stack

### Frontend
- **React 19** with TypeScript
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Vite** for fast development and building

### Backend
- **Netlify Functions** (serverless)
- **TypeScript** for type-safe API development
- In-memory data storage (easily replaceable with a database)

## Project Structure

```
teacherswap/
├── src/
│   ├── components/       # React components
│   │   ├── Header.tsx
│   │   └── ListingCard.tsx
│   ├── pages/           # Page components
│   │   ├── HomePage.tsx
│   │   ├── BrowsePage.tsx
│   │   ├── ListingDetailPage.tsx
│   │   ├── MatchesPage.tsx
│   │   ├── MessagesPage.tsx
│   │   └── SignInPage.tsx
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions and mock data
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # App entry point
│   └── index.css        # Global styles
├── netlify/
│   └── functions/       # Serverless API functions
│       ├── auth.ts      # Authentication endpoints
│       ├── listings.ts  # Listing CRUD operations
│       ├── messages.ts  # Messaging functionality
│       ├── swaps.ts     # Swap request management
│       └── matches.ts   # Matching algorithm
├── public/              # Static assets
├── netlify.toml         # Netlify configuration
├── vite.config.ts       # Vite configuration
├── tailwind.config.js   # Tailwind CSS configuration
└── package.json

```

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd teacherswap
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file (optional):
```bash
cp .env.example .env
```

### Development

Run the development server with Netlify Functions:
```bash
npm run netlify
```

Or run just the Vite dev server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000` (Vite) or `http://localhost:8888` (Netlify Dev).

### Building for Production

Build the application:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## API Endpoints

### Authentication
- `POST /.netlify/functions/auth/signup` - Create new user account
- `POST /.netlify/functions/auth/signin` - Sign in existing user
- `GET /.netlify/functions/auth/me` - Get current user (requires auth)
- `POST /.netlify/functions/auth/signout` - Sign out user

### Listings
- `GET /.netlify/functions/listings` - Get all listings (supports filtering)
- `GET /.netlify/functions/listings/:id` - Get single listing
- `POST /.netlify/functions/listings` - Create new listing (requires auth)
- `PUT /.netlify/functions/listings/:id` - Update listing (requires auth)
- `DELETE /.netlify/functions/listings/:id` - Delete listing (requires auth)

### Messages
- `GET /.netlify/functions/messages` - Get user messages
- `GET /.netlify/functions/messages/threads` - Get conversation threads
- `POST /.netlify/functions/messages` - Send a message
- `PUT /.netlify/functions/messages/:id/read` - Mark message as read
- `DELETE /.netlify/functions/messages/:id` - Delete message

### Swap Requests
- `GET /.netlify/functions/swaps` - Get swap requests
- `GET /.netlify/functions/swaps/:id` - Get single swap request
- `POST /.netlify/functions/swaps` - Create swap request
- `PUT /.netlify/functions/swaps/:id` - Update swap request status
- `DELETE /.netlify/functions/swaps/:id` - Delete swap request

### Matches
- `GET /.netlify/functions/matches` - Get user matches
- `POST /.netlify/functions/matches/generate` - Generate new matches
- `DELETE /.netlify/functions/matches/:id` - Delete match

## Deployment to Netlify

### Quick Deploy

1. Push your code to GitHub

2. Connect to Netlify:
   - Go to [Netlify](https://app.netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect your GitHub repository
   - Netlify will auto-detect the build settings from `netlify.toml`

3. Deploy!
   - Netlify will automatically build and deploy your site
   - Your site will be live at a Netlify URL (e.g., `your-app.netlify.app`)

### Manual Deploy via CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize Netlify site
netlify init

# Deploy
netlify deploy --prod
```

## Database Integration

The current implementation uses in-memory storage for data. For production, you should integrate a real database:

### Recommended Options:
1. **Supabase** (PostgreSQL with built-in auth)
2. **MongoDB Atlas** (Document database)
3. **PlanetScale** (MySQL)
4. **Neon** (Serverless PostgreSQL)

### Migration Steps:
1. Choose and set up your database
2. Add database URL to environment variables
3. Update Netlify Functions to use database client
4. Create database schema/tables
5. Replace in-memory arrays with database queries

## Environment Variables

For production deployment, set these environment variables in Netlify:

1. Go to Site Settings → Environment Variables
2. Add your production variables (database URL, API keys, etc.)
3. Redeploy the site

## Security Considerations

⚠️ **Important**: The current implementation is a demo and includes several simplifications:

1. **Passwords**: Currently stored as plain text. Use bcrypt or similar hashing in production
2. **Authentication**: Use JWT tokens with proper expiration and refresh logic
3. **Authorization**: Add proper authorization checks to all API endpoints
4. **Input Validation**: Add comprehensive input validation and sanitization
5. **CORS**: Configure CORS properly for production domains
6. **Rate Limiting**: Implement rate limiting on API endpoints

## Future Enhancements

- [ ] Image upload functionality for listings
- [ ] Calendar integration for availability
- [ ] Review and rating system
- [ ] Email notifications
- [ ] Advanced search and filters
- [ ] User profiles with verification
- [ ] Real-time chat with WebSockets
- [ ] Payment/escrow integration for security deposits
- [ ] Mobile app (React Native)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

ISC License - feel free to use this project for your own purposes.

## Support

For questions or issues, please open an issue on GitHub.

---

Built with ❤️ for educators worldwide
