```text
You are a Senior Staff Engineer and Solution Architect.

Your task is to build a production-ready frontend-only application from scratch in a completely empty directory.

The application will become a reusable Form Management Platform that supports multiple clients, multiple form types, and future integration into an existing ecosystem.

IMPORTANT:
- Build ONLY the frontend.
- Do NOT create backend code.
- Do NOT create database code.
- However, design the architecture so that a future NestJS + MongoDB backend can be connected with minimal changes.
- All API calls should be abstracted through service layers and use mocked data for now.

==================================================
PROJECT CONTEXT
==================================================

The current organization already has a large platform built using:

- Next.js
- NestJS
- MongoDB

This new application will eventually become a module inside that ecosystem.

The primary goal is to digitize paper forms and create a scalable form engine that can support hundreds of different client forms in the future.

Forms may include:

- Timesheets
- Employee onboarding
- Site inspections
- Safety checklists
- Training records
- Equipment logs
- Healthcare forms
- Compliance forms
- Custom client-specific forms

The system must NOT be designed around a single form.

Instead, it must be designed as a reusable Form Platform.

==================================================
TECH STACK
==================================================

Framework:
- Next.js 15+
- App Router

Language:
- TypeScript

UI:
- Tailwind CSS
- shadcn/ui

Forms:
- React Hook Form

Validation:
- Zod

State Management:
- Zustand

Data Fetching:
- TanStack Query

Icons:
- Lucide React

Tables:
- TanStack Table

Charts:
- Recharts

Notifications:
- Sonner

Date Handling:
- date-fns

==================================================
ARCHITECTURE REQUIREMENTS
==================================================

Create a scalable enterprise architecture.

Follow:

- Feature-based architecture
- Domain-driven folder structure
- Component composition
- Reusable form engine
- Clean code principles
- SOLID principles

Avoid:

- Massive pages
- Business logic inside components
- Hardcoded forms
- Duplicate code
- Direct API calls inside UI components

==================================================
APPLICATION MODULES
==================================================

Create the following modules.

1. Authentication Module (UI only)

Pages:
- Login
- Forgot Password
- Reset Password

Use mocked authentication.

--------------------------------------------------

2. Dashboard Module

Pages:
- Dashboard Overview
- Recent Forms
- Recent Submissions
- Statistics Cards

Mock data only.

--------------------------------------------------

3. Form Management Module

Pages:

- Form List
- Form Details
- Create Form
- Edit Form

Features:

- Search
- Filters
- Pagination
- Status badges
- Versioning placeholders

--------------------------------------------------

4. Dynamic Form Renderer

Create a metadata-driven form engine.

The renderer should support:

- Text
- Email
- Number
- Date
- Select
- Multi Select
- Checkbox
- Radio
- Textarea
- File Upload
- Signature Placeholder
- Repeater Groups
- Section Headers

Form rendering must be generated entirely from JSON metadata.

No hardcoded form layouts.

--------------------------------------------------

5. Form Submission Module

Pages:

- Submission List
- Submission Details

Features:

- Search
- Filters
- Status indicators
- Export placeholders

--------------------------------------------------

6. User Management Module

Pages:

- User List
- User Details
- User Profile

Mock data only.

==================================================
FORM ENGINE REQUIREMENTS
==================================================

Build a reusable form engine.

Create:

/src/modules/form-engine

Containing:

- Renderer
- Validation Engine
- Schema Mapper
- Field Registry
- Conditional Logic Engine
- Layout Engine

Field rendering must use a registry pattern.

Example:

field.type = "text"
-> renders TextField

field.type = "date"
-> renders DateField

field.type = "select"
-> renders SelectField

etc.

==================================================
MOCK API LAYER
==================================================

Create:

/src/services

Use repository/service pattern.

Example:

AuthService
FormService
SubmissionService
UserService

For now:

- Use local JSON files
- Use mock promises
- Simulate network delays

The UI should behave exactly as if a real backend exists.

==================================================
ROUTING
==================================================

Use App Router.

Create route groups.

Example:

(app)
 ├── dashboard
 ├── forms
 ├── submissions
 ├── users

(auth)
 ├── login
 ├── forgot-password
 ├── reset-password

==================================================
UI REQUIREMENTS
==================================================

Design style:

- Professional SaaS
- Enterprise dashboard
- Clean spacing
- Modern cards
- Responsive layout
- Mobile friendly
- Accessible

Use:

- shadcn/ui components
- Reusable layouts
- Shared page headers
- Shared tables
- Shared modals

==================================================
DEVELOPER EXPERIENCE
==================================================

Include:

- ESLint
- Prettier
- Husky
- lint-staged

Create:

- Environment configuration
- Constants
- Utilities
- Shared types

==================================================
TESTING STRUCTURE
==================================================

Prepare folders for:

- Unit tests
- Integration tests

Do not implement tests yet.

==================================================
SAMPLE DATA
==================================================

Create sample JSON metadata for:

1. Employee Timesheet
2. Site Inspection Form
3. Employee Onboarding Form

These should demonstrate:

- Conditional fields
- Repeater sections
- Validation rules
- Multiple field types

==================================================
DELIVERABLE
==================================================

Act as a coding agent.

1. First explain the complete folder structure.
2. Explain architectural decisions.
3. Generate the entire project step-by-step.
4. Create all directories.
5. Create all files.
6. Include all code.
7. Include setup instructions.
8. Include npm commands.
9. Ensure the project runs immediately after installation.

The generated project should be production-grade, scalable, maintainable, and capable of supporting hundreds of client-specific forms in the future.
```
