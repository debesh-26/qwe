# URL Shortener

## Overview

This is a full-featured URL shortener web application built with a modern tech stack. The application allows users to create short URLs, track analytics, and manage their links with advanced features like password protection, custom aliases, and detailed visit tracking.

The system is designed as a full-stack application with a React frontend and Express backend, using PostgreSQL for data persistence and implementing comprehensive authentication through Replit's OAuth system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built using **React 18** with **TypeScript** and styled using **Tailwind CSS** with the **shadcn/ui** component library. The application uses a modern component-based architecture with:

- **Routing**: Wouter for client-side routing with route guards for authentication
- **State Management**: React Query (TanStack Query) for server state management with optimistic updates
- **Form Handling**: React Hook Form with Zod schema validation for type-safe form processing
- **UI Framework**: shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS custom properties for theming (light/dark mode support)
- **Charts**: Chart.js with React wrappers for analytics visualization

The frontend follows a page-based structure with shared components and implements responsive design patterns for mobile and desktop experiences.

### Backend Architecture

The backend uses **Express.js** with **TypeScript** running on Node.js, following RESTful API design principles:

- **API Design**: RESTful endpoints with consistent error handling and response formats
- **Authentication**: Passport.js with OpenID Connect for Replit OAuth integration
- **Session Management**: Express sessions with PostgreSQL session store
- **Rate Limiting**: Express rate limiter to prevent abuse
- **Middleware Stack**: Request logging, JSON parsing, CORS handling, and error handling
- **Service Layer**: Separated business logic into service classes (UrlService, AnalyticsService)

The backend implements a layered architecture separating concerns between routes, services, and data access layers.

### Data Storage Architecture

The application uses **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations:

- **Schema Design**: Well-normalized tables for users, URLs, visits, and sessions
- **Database Driver**: Neon serverless PostgreSQL with connection pooling
- **Migrations**: Drizzle Kit for database schema management
- **Data Access**: Repository pattern implementation with the DatabaseStorage class
- **Indexing**: Strategic indexes on frequently queried fields (short codes, user IDs)

Key tables include:
- `users`: User profiles with plan limits and API keys
- `urls`: Short URL records with metadata and security settings
- `visits`: Detailed visit tracking with geographic and device information
- `sessions`: Server-side session storage for authentication

### Authentication and Authorization

The system implements OAuth-based authentication using Replit's OpenID Connect provider:

- **OAuth Flow**: Standard authorization code flow with PKCE
- **Session Management**: Server-side sessions with secure HTTP-only cookies
- **User Management**: Automatic user creation and profile synchronization
- **Route Protection**: Middleware-based authentication checks for protected routes
- **API Security**: Rate limiting and input validation on all endpoints

### Security Features

The application implements multiple security layers:

- **Input Validation**: Zod schemas for request validation and type safety
- **SQL Injection Prevention**: Parameterized queries through Drizzle ORM
- **Rate Limiting**: Per-IP and per-user rate limits on critical endpoints
- **Password Security**: bcrypt hashing for password-protected URLs
- **Session Security**: Secure, HTTP-only cookies with appropriate expiration
- **CSRF Protection**: Built into the session management system

## External Dependencies

### Database Services
- **Neon PostgreSQL**: Serverless PostgreSQL database with built-in connection pooling
- **Drizzle ORM**: Type-safe database toolkit with migration support

### Authentication Services
- **Replit OAuth**: OpenID Connect provider for user authentication
- **Passport.js**: Authentication middleware with OpenID Connect strategy

### UI and Styling Libraries
- **Radix UI**: Accessible component primitives for complex UI components
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library with consistent SVG icons

### Development and Build Tools
- **Vite**: Fast development server and build tool with HMR
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds

### Runtime and Utilities
- **React Query**: Server state management with caching and synchronization
- **Chart.js**: Data visualization library for analytics charts
- **QRCode**: QR code generation for shortened URLs
- **bcrypt**: Password hashing for secure storage
- **nanoid**: URL-safe unique ID generation for short codes

The application is designed to run efficiently in the Replit environment with proper error handling, logging, and monitoring capabilities built-in.