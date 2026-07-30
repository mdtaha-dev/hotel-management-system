# Hotel Booking Management System

A full-stack Hotel Booking Management System built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and **EJS** for server-rendered views.

## Features

### Guest Side
- Browse available rooms with filters (room type, price range, availability dates)
- View detailed room information (amenities, capacity, pricing)
- Register and login as a guest user
- Book a room with date selection and live bill preview
- View and cancel own bookings
- Booking confirmation page with auto-calculated bill (room price × nights + taxes)

### Admin Side
- Dedicated admin login (separate from guest login)
- Dashboard with occupancy statistics and key metrics
- Full CRUD for rooms (add, edit, view, delete)
- View and manage all bookings (update status: check-in, check-out, cancel)
- View and manage registered guests
- Revenue report with monthly breakdown

### Technical Features
- Session-based authentication for both guests and admins
- Middleware-protected routes (guest auth and admin auth)
- Server-side validation on all forms (dates, email, required fields, availability conflicts)
- Date overlap detection to prevent double-booking
- Auto-calculated billing (subtotal, 10% tax, grand total)
- MongoDB with Mongoose ODM
- Responsive CSS design

## Folder Structure

```
hotel-booking-system/
├── config/
│   └── db.js                  # MongoDB connection setup
├── models/
│   ├── User.js                # Guest user schema
│   ├── Room.js                # Room schema
│   ├── Booking.js             # Booking schema
│   └── Admin.js               # Admin account schema
├── middleware/
│   ├── authMiddleware.js      # Authentication & authorization guards
│   └── errorHandler.js        # Global error handler
├── controllers/
│   ├── authController.js      # Auth logic (register, login, logout)
│   ├── roomController.js      # Room browsing & filtering
│   ├── bookingController.js   # Booking creation, viewing, cancellation
│   └── adminController.js     # Admin dashboard, CRUD, reports
├── routes/
│   ├── authRoutes.js          # Auth route definitions
│   ├── roomRoutes.js          # Room route definitions
│   ├── bookingRoutes.js       # Booking route definitions
│   └── adminRoutes.js         # Admin route definitions
├── views/
│   ├── partials/              # Reusable EJS partials
│   ├── admin/                 # Admin-facing views
│   ├── login.ejs              # Guest login page
│   ├── register.ejs           # Guest registration page
│   ├── rooms.ejs              # Room listing with filters
│   ├── roomDetails.ejs        # Single room detail page
│   ├── bookingForm.ejs        # Booking form with bill preview
│   ├── bookingConfirmation.ejs# Booking confirmation with full bill
│   ├── myBookings.ejs         # User's booking list
│   └── error.ejs              # Error page
├── public/
│   ├── css/style.css          # Application stylesheet
│   └── js/client.js           # Client-side JavaScript
├── utils/
│   └── seedData.js            # Database seeding script
├── .env.example               # Environment variable template
├── package.json
├── app.js                     # Application entry point
└── README.md
```

## Setup Instructions

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/) (running locally or a cloud instance)

### Installation

1. **Clone or navigate to the project directory:**

   ```bash
   cd hotel-booking-system
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set up environment variables:**

   Copy the example environment file and edit it with your settings:

   ```bash
   cp .env.example .env
   ```

   Configure the following in `.env`:
   - `PORT` — Server port (default: 3000)
   - `MONGO_URI` — MongoDB connection string (default: `mongodb://127.0.0.1:27017/hotel_booking`)
   - `SESSION_SECRET` — A random string for session encryption

4. **Seed the database with sample data:**

   ```bash
   npm run seed
   ```

   This creates:
   - 10 sample rooms (Single, Double, Suite, Deluxe, Penthouse types)
   - 1 admin account:
     - Email: `admin@hotel.com`
     - Password: `admin123`

5. **Start the application:**

   ```bash
   npm start
   ```

   For development with auto-restart:

   ```bash
   npm run dev
   ```

6. **Access the application:**

   - Guest pages: `http://localhost:3000/rooms`
   - Admin panel: `http://localhost:3000/admin/login`

## Usage

### Guest Flow

1. Browse rooms at `/rooms` — use filters to narrow by type, price, or dates
2. Click "View Details" on a room to see full information
3. Register at `/register` or log in at `/login`
4. Click "Book This Room" to open the booking form
5. Select check-in and check-out dates to see the live bill preview
6. Confirm the booking — you will see a detailed confirmation page
7. View all your bookings at `/bookings/my-bookings`
8. Cancel a booking from the "My Bookings" page (if not yet checked in)

### Admin Flow

1. Log in at `/admin/login` with `admin@hotel.com` / `admin123`
2. View the dashboard at `/admin/dashboard` for stats and recent bookings
3. Manage rooms at `/admin/rooms` — add, edit, or delete rooms
4. Manage bookings at `/admin/bookings` — update status (check-in, check-out, cancel)
5. View registered guests at `/admin/guests`
6. Generate revenue reports at `/admin/reports`

## API Routes

### Public Routes
| Method | Path | Description |
|--------|------|-------------|
| GET | `/rooms` | List rooms (with optional query filters) |
| GET | `/rooms/:id` | View room details |

### Guest Auth Routes
| Method | Path | Description |
|--------|------|-------------|
| GET | `/register` | Registration form |
| POST | `/register` | Register new user |
| GET | `/login` | Login form |
| POST | `/login` | Authenticate user |
| GET | `/logout` | Logout |

### Guest Booking Routes (require auth)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/bookings/my-bookings` | List user's bookings |
| GET | `/bookings/new/:roomId` | Booking form |
| POST | `/bookings/new/:roomId` | Create booking |
| GET | `/bookings/confirmation/:id` | Booking confirmation |
| POST | `/bookings/cancel/:id` | Cancel booking |

### Admin Routes (require admin auth)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/dashboard` | Dashboard with stats |
| GET | `/admin/rooms` | Manage rooms |
| GET | `/admin/rooms/add` | Add room form |
| POST | `/admin/rooms/add` | Create room |
| GET | `/admin/rooms/edit/:id` | Edit room form |
| POST | `/admin/rooms/edit/:id` | Update room |
| POST | `/admin/rooms/delete/:id` | Delete room |
| GET | `/admin/bookings` | Manage bookings |
| POST | `/admin/bookings/update-status/:id` | Update booking status |
| GET | `/admin/guests` | Manage guests |
| GET | `/admin/reports` | Revenue report |

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Templating:** EJS
- **Authentication:** Session-based (express-session)
- **Password Hashing:** bcryptjs
- **Styling:** Custom CSS
- **Runtime:** Nodemon (development)

## License

MIT
