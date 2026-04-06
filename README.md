Finance Backend API

A Production-ready backend system built using Node.js, Express, and Prisma with Role-Based Access Control

Features: 
  Authentication & Authorisation:
  * JWT-based authentication
  * Secure password hashing using bcrypt
  * Role-based Access Control

User Roles:
 * Admin
    * Full system control
    * Manage users (update, delete, assign roles)
* Analyst
    * Create, update, and delete financial records
* Viewer
    * Read-only access(dashboard & summaries)

Tech Stack:
* Bacend: Node.js, Express.js
* Database: PostgreSQL
* ORM: Prisma
* Validation: Zod
* Authentication: JWT
* Language: TypeScript

Seed amin user: npx prisma db seed
