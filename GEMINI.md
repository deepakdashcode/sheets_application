# Developer Problem Tracking & Custom Test Platform

## Project Overview

Build a full-stack web application for developers to upload coding question sheets (CSV format), track progress, organize problems using tags and difficulty levels, write markdown notes, and generate custom practice tests dynamically from uploaded sheets.

The application should focus on productivity, clean UI/UX, scalability, and fast workflows for competitive programmers, interview prep users, and developers practicing DSA.

---

# Core Features

## 1. Authentication

### Requirements
- OAuth login support
- Providers:
  - Google
  - GitHub
  - Optional future providers

### User Features
- Secure login/logout
- Session persistence
- User-specific sheets, notes, tags, and tests
- Protected dashboard routes

---

# 2. Sheet Upload System

## CSV Upload

### CSV Format
The uploaded CSV will contain:

| question_name | question_link |
|---|---|
| Two Sum | https://leetcode.com/problems/two-sum |
| ... | ... |

### Requirements
- Upload CSV files
- Name the sheet during upload
- Parse CSV automatically
- Validate CSV structure
- Store all questions linked to the sheet
- Prevent malformed uploads

### After Upload
The uploaded sheet should appear inside:
- "My Sheets"

---

# 3. Question Management System

Each question should support the following states and metadata.

## Question Status
User can mark questions as:
- Completed
- Later
- Mark for Review

## Difficulty Levels
User can assign:
- Easy
- Medium
- Hard
- Unique

## Notes System
- Notes should support Markdown
- Rich markdown preview
- Live preview while editing
- Edit existing notes
- Notes displayed beside question
- Expand/collapse notes UI

## Tags System

### Requirements
- Custom tags
- Reusable tags
- Existing tag suggestions/autocomplete
- Multiple tags per question

### Example Tags
- two-pointer
- sliding-window
- dp
- graphs

---

# 4. Sheet Interface

## Sheet Page UI

When user opens a sheet:
- Show all questions in table/list format

Each row should contain:
- Question name
- Link button
- Status selector
- Difficulty selector
- Tags
- Notes preview
- Edit note button

### UX Requirements
- Fast filtering
- Search questions
- Filter by:
  - Status
  - Difficulty
  - Tags
- Pagination or virtualized list for scalability
- Responsive design

---

# 5. Custom Test Generator

## Create Test Section

Users should be able to generate a custom practice test dynamically.

### Test Creation Inputs
- Test name
- Include tags
- Exclude tags
- Difficulty distribution
- Number of questions

### Question Selection Logic
Questions should be selected from:
- All uploaded sheets

Selection should support:
- Tag filtering
- Difficulty balancing
- Randomization
- Avoid duplicates

### Example
Generate:
- 2 easy
- 3 medium
- 1 hard

With:
- Include tags:
  - arrays
  - sliding-window
- Exclude tags:
  - graphs

---

# 6. Test Taking Interface

## Test UI Requirements

The generated test should:
- Look similar to sheet UI
- Show questions and links
- Allow progress tracking

### Per Question States
User can mark:
- Done
- Failed
- Partially Done

### Additional Features
- Timer (optional)
- Progress tracking
- Test completion summary

---

# 7. Test Results & Analytics

## Results Page

After completing a test:
- Show score summary
- Completion statistics
- Difficulty breakdown
- Performance by tag
- Weak topics identification

### Example Analytics
- Sliding Window: 80%
- DP: 20%

### Optional Future Features
- Charts
- Streak tracking
- Heatmaps

---

# Technical Requirements

# Suggested Tech Stack

## Frontend
- Next.js
- React
- TypeScript
- TailwindCSS
- ShadCN UI

## Backend
- Next.js API routes OR FastAPI/NestJS

## Database
- PostgreSQL

## ORM
- Prisma

## Authentication
- NextAuth/Auth.js

## File Parsing
- PapaParse or CSV parser library

## Markdown Editor
- React Markdown
- TipTap or Milkdown (optional advanced editor)

---

# Database Design

## Tables

### users
- id
- name
- email
- provider
- created_at

### sheets
- id
- user_id
- name
- created_at

### questions
- id
- sheet_id
- name
- link

### user_question_metadata
Stores user-specific progress

Fields:
- id
- user_id
- question_id
- status
- difficulty
- notes_md
- created_at
- updated_at

### tags
- id
- user_id
- name

### question_tags
- question_id
- tag_id

### tests
- id
- user_id
- name
- created_at

### test_questions
- id
- test_id
- question_id
- result_status

---

# Suggested Pages

## Public
- Landing page
- Login page

## Authenticated
- Dashboard
- My Sheets
- Upload Sheet
- Sheet Details
- Create Test
- Test Interface
- Test Results
- Profile/Settings

---

# API Requirements

## Authentication APIs
- OAuth login
- Session management

## Sheet APIs
- Upload CSV
- Get sheets
- Get sheet details
- Delete sheet

## Question APIs
- Update status
- Update difficulty
- Update notes
- Assign/remove tags

## Test APIs
- Create test
- Submit results
- Get analytics

---

# UI/UX Requirements

## Design Goals
- Minimal
- Fast
- Developer-friendly
- Keyboard shortcuts preferred
- Dark mode support

## Responsive Design
- Mobile support
- Tablet support
- Desktop optimized

---

# Important Functional Requirements

## Data Persistence
All progress should persist automatically.

## Autosave
Notes and status changes should autosave.

## Performance
Must support:
- Thousands of questions
- Large sheets

## Security
- Validate uploads
- Prevent XSS in markdown
- Secure authentication

---

# Workflow Examples

# Flow 1

1. Open site
2. Login with Google/GitHub
3. Click "Add Sheet"
4. Upload CSV and name the sheet
5. Sheet appears in "My Sheets"
6. Open sheet
7. Solve problems
8. Mark question as Medium difficulty
9. Add markdown notes
10. Assign tags:
   - two-pointer
   - sliding-window

---

# Flow 2

1. Open site
2. Login
3. Click "Create Test"
4. Include/exclude tags
5. Generate custom test from uploaded sheets
6. Solve questions
7. Mark:
   - Done
   - Failed
   - Partially Done
8. Submit test
9. View analytics and results

---

# Future Enhancements

## Optional Features
- Spaced repetition
- AI-generated hints
- Contest mode
- Friend sharing
- Collaborative sheets
- Public sheets marketplace
- Import from LeetCode APIs
- Browser extension
- Offline support
- PWA support

---

# Implementation Plan

# Phase 1 — MVP
- Authentication
- CSV upload
- Sheets dashboard
- Question tracking
- Notes
- Tags

# Phase 2
- Test generator
- Test analytics
- Advanced filtering

# Phase 3
- Performance optimization
- Rich markdown editor
- Keyboard shortcuts

# Phase 4
- AI features
- Gamification
- Public sharing

---

# Deliverables Expected

The generated project should include:
- Full architecture planning
- Folder structure
- Database schema
- API design
- Frontend component structure
- State management plan
- Deployment strategy
- Step-by-step implementation plan
- Suggested libraries
- Security best practices
- Scalability considerations
- Future extensibility

---

# Final Goal

Create a modern, scalable developer practice management platform that helps users:
- Organize coding questions
- Track learning progress
- Store algorithm notes
- Generate custom practice tests
- Analyze weak areas efficiently