# NEXU - College Management Application

<p align="center">
  <img src="./NEXU.png" alt="NEXU Logo" width="200" />
</p>

## Overview
NEXU is a centralized college management and communication platform designed to unify the academic experience. It addresses the fragmentation of campus services by combining attendance tracking, assignment management, scheduling, and official communication into a single, cohesive ecosystem.

## Tech Stack

### Frontend
- **React**: Declarative, component-driven UI for building dynamic interfaces.
- **Vite**: Next-generation frontend tooling for rapid development and optimized production builds.

### Backend & Security
- **Node.js & Express**: Serves the application and handles routing.
- **Helmet**: Middleware implementation enforcing strict HTTP security headers (CSP, HSTS, X-Frame-Options) to protect against common web vulnerabilities.
- **Matrix Protocol**: Open standard framework providing a secure, decentralized, and end-to-end encrypted infrastructure for all real-time chat and communication features.

### Mobile Development
- **Android Studio**: The primary IDE used for building the native mobile application, seamlessly integrating all core features (attendance, PYQs, Matrix chat) into a performant mobile experience.

## Core Features
1. **Real-time Attendance**: Automated tracking and threshold alerts.
2. **Assignments Management**: Centralized hub for coursework submission and review.
3. **Dynamic Time Table**: Real-time schedule organization and room allocations.
4. **Exam Timings**: Syllabus integration and countdown tracking.
5. **Semester-Wise Organization**: Logical grouping for current courses and historical grade records.
6. **Integrated PYQ Library**: Direct API connection to the college library for Previous Year Questions.
7. **Secure Matrix Communication**: Decentralized, encrypted infrastructure for official institutional messaging.

## Getting Started

### Prerequisites
- Node.js installed locally

### Installation
1. Clone the repository.
2. Run `npm install` to install all dependencies.

### Development Server
Run the following command to start the Vite development environment:
```bash
npm run dev
```
Note: Ensure you disable or relax the strict Content Security Policy (CSP) in `server.js` if you encounter hot-module-reloading (HMR) issues during local development.

### Production Build
To create an optimized static build and serve it securely via the Express backend:
1. Build the frontend:
```bash
npm run build
```
2. Start the secure server:
```bash
npm start
```
```
The application will be available at `http://localhost:3000`.
```

## THIS IS THE INTRO PAGE OF THE PROJECT THAT IS YET TO BE DEVELOPED WITH THE HELP OF THIS WEBSITE AND ANDOIRD STUDIO

THE WEBSITE WILL BE SETUPED WITH REDIRECT TO THE PLACE TO MAINTAIN THESE RESPECTIVELY, FOLLOWING THE DEVELOPMENT OF THE ANDROID APP, SAME WILL BE DONE FOR THE IPHONES TOO

thanks

