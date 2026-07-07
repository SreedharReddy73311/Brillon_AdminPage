# LMS Backend API

A complete Learning Management System backend built using Node.js, Express, and MongoDB.

## Features

- **Authentication & Authorization**: JWT-based auth, Role-Based Access Control (Admin vs Employee).
- **Course Hierarchy**: Category -> Domain -> Course.
- **Course Content**: Module -> SubModule -> Video & Assignments -> Final Assignment.
- **Enrollment**: Users can enroll in courses, view active and completed courses.
- **Certificates**: Generate mock PDF URLs for certificates upon completion.
- **Error Handling**: Centralized error middleware catching validation and DB errors gracefully.

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Installation

1. Clone the repository and install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Copy the example `.env` file:
\`\`\`bash
cp .env.example .env
\`\`\`
Edit the `.env` file to match your MongoDB credentials and provide a JWT secret.

### Running the App

\`\`\`bash
# Run in dev mode (nodemon)
npm run dev

# Run in production mode
npm start
\`\`\`

## Deployment

A `render.yaml` file is provided for easy deployment to [Render](https://render.com). 
Make sure to configure the `MONGODB_URI` and `JWT_SECRET` environment variables in your Render dashboard since they are set to `sync: false`.

## Postman Collection

Import the included `postman_collection.json` to explore and test the APIs locally.

## Architecture

This project strictly follows the MVC (Model-View-Controller) structure augmented with a Service layer for business logic isolation. Request validation is handled explicitly via `express-validator` middleware.
