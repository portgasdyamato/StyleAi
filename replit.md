# StyleAI - AI-Powered Wardrobe Assistant

## Overview

StyleAI is an intelligent wardrobe management system that helps users digitize their clothing inventory and receive AI-powered outfit suggestions. Users can upload photos of their clothing items, which are automatically analyzed and categorized using Google's Gemini AI. The system then generates personalized outfit combinations based on the user's wardrobe, occasion, and style preferences.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and data fetching

**UI Component Strategy**
- Radix UI primitives for accessible, unstyled components
- shadcn/ui component library (New York style variant) for pre-built, customizable components
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theme management supporting light/dark modes

**Design System**
- Typography: Inter (primary UI) and Playfair Display (headings) via Google Fonts
- Responsive grid layouts: 2-5 columns for wardrobe items, adapting to screen size
- Consistent spacing scale using Tailwind units (2, 4, 6, 8, 12)
- Image-first interface inspired by Pinterest and Instagram aesthetics
- Custom color system with HSL-based theme variables for seamless light/dark mode switching

**State Management Approach**
- Server state: TanStack Query for API data, caching, and synchronization
- Client state: React hooks (useState, useContext) for local component state
- Theme state: Context API for light/dark mode persistence in localStorage
- Form state: React Hook Form with Zod validation schemas

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for the REST API
- Session-based architecture (though authentication not yet fully implemented)
- Multer middleware for handling multipart/form-data file uploads
- In-memory storage with interface-based design allowing easy database migration

**API Design Pattern**
- RESTful endpoints organized by resource (garments, outfits, stats)
- Standard HTTP methods: GET for retrieval, POST for creation, DELETE for removal
- Consistent JSON response format with error handling
- File uploads converted to base64 data URLs for storage

**Storage Layer**
- Interface-based storage abstraction (`IStorage`) for flexibility
- Current implementation: In-memory storage using Maps
- Designed for migration to PostgreSQL with Drizzle ORM (schema already defined)
- UUID-based primary keys for all entities

### Data Schema

**Core Entities**

*Users*
- Basic authentication structure (username, hashed password)
- UUID primary key for user identification

*Garments*
- Image storage (currently base64 data URLs, designed for future blob storage)
- AI-analyzed attributes: type, color, pattern, formality, season
- Optional metadata: brand, notes, last worn date
- User relationship and favorite flag for personalization

*Outfits*
- Collection of garment IDs representing a complete outfit
- Metadata: title, occasion, AI-generated reasoning
- User relationship and favorite flag
- Timestamps for tracking creation

### AI Integration

**Google Gemini API**
- Model: gemini-2.0-flash-exp for vision analysis
- Structured JSON output using response schemas

**Garment Analysis**
- Single image input converted to base64
- Extracts: type (Top/Bottom/Dress/etc), color, pattern, formality, season
- Confidence scoring for analysis quality

**Outfit Generation**
- Multi-garment analysis considering user's full wardrobe
- Occasion-based matching (Casual, Business Casual, Formal)
- AI-generated reasoning explaining outfit choices
- Outputs structured outfit data with garment combinations

## External Dependencies

### Third-Party Services

**Google Gemini AI**
- Purpose: Computer vision for clothing analysis and outfit generation
- API Key: Required via `GEMINI_API_KEY` environment variable
- Models used: gemini-2.0-flash-exp
- Data flow: Images sent as base64, receives structured JSON responses

**Neon Database** (Configured but not yet connected)
- Purpose: PostgreSQL database hosting
- Connection: Via `@neondatabase/serverless` driver
- Configuration: `DATABASE_URL` environment variable required
- Migration tool: Drizzle Kit for schema management

### Database & ORM

**Drizzle ORM**
- Schema definition in TypeScript with `drizzle-orm/pg-core`
- Migration system via Drizzle Kit (migrations stored in `/migrations`)
- Zod integration for runtime validation
- PostgreSQL dialect configured (waiting for database provisioning)

### UI Component Libraries

**Core Libraries**
- @radix-ui/* components: 20+ primitive components for accessibility
- class-variance-authority: Type-safe variant management
- cmdk: Command palette component
- lucide-react: Icon system
- react-day-picker: Calendar/date selection

### Styling & Theming

**Tailwind CSS**
- Custom configuration extending default theme
- CSS variables for dynamic theming
- PostCSS with autoprefixer for browser compatibility
- Custom border radius, color palette, and shadow system

### Session Management

**connect-pg-simple** (Configured)
- PostgreSQL session store for Express
- Requires database connection to activate
- Designed for production session persistence

### Development Tools

**Replit-specific Plugins**
- @replit/vite-plugin-runtime-error-modal: Enhanced error overlay
- @replit/vite-plugin-cartographer: Development tooling
- @replit/vite-plugin-dev-banner: Development environment indicator

### File Upload

**Multer**
- Handles multipart/form-data for image uploads
- In-memory storage configuration (10MB limit)
- File validation and processing middleware