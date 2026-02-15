[PRD]
# PRD: AutoApply - AI-Powered Resume Apply Platform

## Overview
AutoApply is a platform that helps job candidates automate their job search by parsing their resume, finding matching jobs, and auto-applying with personalized AI-generated cold messages to HR. Candidates can track their application status in a dashboard. The platform operates on a paid plan basis with tiered pricing.

## Goals
- Reduce time spent on manual job applications by 80%+
- Increase interview callback rates through personalized AI messaging
- Provide transparent application tracking for candidates
- Enable affordable job search automation with fair pricing
- Support Indian market with UPI payments alongside Stripe

## Quality Gates

These commands must pass for every user story:
- `npm run typecheck` - Type checking
- `npm run lint` - Linting

For UI stories, also include:
- Verify in browser using dev-browser skill

---

# PHASE 1: Backend & Database
**Focus:** Core infrastructure, APIs, data models, authentication

## User Stories

### P1-US-001: Database Schema Design
**Description:** As a developer, I need a well-designed database schema so all data can be stored and retrieved efficiently.

**Acceptance Criteria:**
- [ ] Users table with: id, email, password_hash, name, phone, linkedin_url, email_verified, created_at
- [ ] Plans table with: id, name, applications_allowed, price, duration_days
- [ ] UserPlans table with: user_id, plan_id, applications_remaining, start_date, end_date
- [ ] Profiles table with: user_id, parsed_data (JSON), resume_url, skills, experience, education
- [ ] Jobs table with: id, title, company, description, location, salary, job_type, source, apply_url, raw_data
- [ ] Applications table with: id, user_id, job_id, status, applied_at, message_sent, ats_id
- [ ] Payments table with: id, user_id, amount, currency, payment_method, stripe_payment_id, status

### P1-US-002: User Authentication API
**Description:** As a new candidate, I want to create an account so that I can access the platform.

**Acceptance Criteria:**
- [ ] POST /api/auth/register - Register with email, password
- [ ] POST /api/auth/login - Login and return JWT
- [ ] POST /api/auth/verify-email - Verify email with token
- [ ] POST /api/auth/forgot-password - Send password reset email
- [ ] POST /api/auth/reset-password - Reset password with token
- [ ] POST /api/auth/logout - Invalidate token
- [ ] JWT tokens expire in 7 days, refresh token in 30 days

### P1-US-003: User Profile API
**Description:** As a candidate, I want to manage my profile data.

**Acceptance Criteria:**
- [ ] GET /api/profile - Get current user's profile
- [ ] PUT /api/profile - Update profile (name, phone, linkedin)
- [ ] DELETE /api/profile - Delete account and all data
- [ ] GET /api/profile/preferences - Get job preferences
- [ ] PUT /api/profile/preferences - Set job preferences (locations, salary, roles)

### P1-US-004: Resume Parsing API
**Description:** As a candidate, I want to upload my resume and have it parsed.

**Acceptance Criteria:**
- [ ] POST /api/resume/upload - Upload PDF/DOCX/RTF/TXT file
- [ ] AI extracts: name, email, phone, LinkedIn, skills, work experience, education
- [ ] Return parsed data for candidate review
- [ ] PUT /api/resume - Save corrected parsed data
- [ ] GET /api/resume - Get uploaded resume and parsed data

### P1-US-005: Job Management API
**Description:** As a system, I need APIs to store and retrieve job listings.

**Acceptance Criteria:**
- [ ] POST /api/jobs - Create job listing (internal/admin)
- [ ] GET /api/jobs - List jobs with pagination, filters
- [ ] GET /api/jobs/:id - Get single job details
- [ ] GET /api/jobs/match - Get jobs matching user profile
- [ ] Query params: location, salary_min, salary_max, job_type, min_match_score

### P1-US-006: Application API
**Description:** As a candidate, I want to apply to jobs through the API.

**Acceptance Criteria:**
- [ ] POST /api/applications - Apply to a job
- [ ] GET /api/applications - List user's applications
- [ ] GET /api/applications/:id - Get application details
- [ ] PUT /api/applications/:id/status - Update application status
- [ ] Check application limits before applying
- [ ] Check for duplicate applications
- [ ] Decrement application count on apply

### P1-US-007: Plan & Payment API
**Description:** As a candidate, I want to purchase plans and track my usage.

**Acceptance Criteria:**
- [ ] GET /api/plans - List available plans
- [ ] GET /api/plans/current - Get current active plan
- [ ] GET /api/plans/remaining - Get remaining applications
- [ ] POST /api/payments/create-intent - Create Stripe payment intent
- [ ] POST /api/payments/create-upi - Create UPI payment
- [ ] POST /api/payments/webhook - Handle payment webhooks
- [ ] POST /api/plans/upgrade - Upgrade to higher plan
- [ ] POST /api/plans/pay-per-use - Purchase pay-per-use credits

### P1-US-008: AI Message Generation API
**Description:** As a system, I need to generate personalized messages for applications.

**Acceptance Criteria:**
- [ ] POST /api/ai/generate-message - Generate cold message to HR
- [ ] Input: job description, candidate profile
- [ ] Output: personalized message with name, skills, value proposition
- [ ] Rate limiting: max 100 requests per hour per user

---

# PHASE 2: Frontend
**Focus:** User interface, dashboard, forms, real-time features

## User Stories

### P2-US-001: Landing Page
**Description:** As a visitor, I want to see the platform's value proposition and sign up.

**Acceptance Criteria:**
- [ ] Hero section with tagline and CTA
- [ ] Features section highlighting key benefits
- [ ] Pricing section with 3 tiers
- [ ] Testimonials/social proof
- [ ] Login/Register buttons
- [ ] Mobile responsive

### P2-US-002: Authentication Pages
**Description:** As a user, I want to register, login, and manage my account.

**Acceptance Criteria:**
- [ ] Registration form (email, password, confirm password)
- [ ] Login form (email, password)
- [ ] Email verification page
- [ ] Forgot password flow
- [ ] Password reset page
- [ ] Form validation with error messages

### P2-US-003: Onboarding Flow
**Description:** As a new user, I want to complete my profile setup.

**Acceptance Criteria:**
- [ ] Step 1: Upload resume
- [ ] Step 2: Review parsed data, edit if needed
- [ ] Step 3: Add LinkedIn URL and phone number
- [ ] Step 4: Set job preferences (location, salary, roles)
- [ ] Progress indicator
- [ ] Skip option (can complete later)

### P2-US-004: Dashboard
**Description:** As a candidate, I want to see my application overview.

**Acceptance Criteria:**
- [ ] Show remaining applications
- [ ] Current plan tier displayed
- [ ] Quick stats: total applied, interviews, hired
- [ ] Recent applications list (last 5)
- [ ] Quick action: Find Jobs button
- [ ] Upgrade prompt when low on credits

### P2-US-005: Resume Upload & Editor
**Description:** As a candidate, I want to upload and manage my resume.

**Acceptance Criteria:**
- [ ] Drag & drop file upload
- [ ] File type validation (PDF, DOCX, RTF, TXT)
- [ ] File size limit: 5MB max
- [ ] Show parsed data in editable form
- [ ] Save/Cancel buttons
- [ ] Upload new version option
- [ ] Loading state during parsing

### P2-US-006: Job Search & Match
**Description:** As a candidate, I want to find matching jobs.

**Acceptance Criteria:**
- [ ] Search bar with keyword input
- [ ] Filters: location, salary range, job type
- [ ] Match score percentage shown per job
- [ ] Job cards with: title, company, location, salary, match %
- [ ] Pagination or infinite scroll
- [ ] Save job for later

### P2-US-007: Job Details & Apply
**Description:** As a candidate, I want to view a job and apply.

**Acceptance Criteria:**
- [ ] Full job description view
- [ ] Company info
- [ ] Match details (why this job matches)
- [ ] Generated AI message preview
- [ ] Edit message option
- [ ] Apply button (single or batch)
- [ ] Application confirmation dialog

### P2-US-008: Applications List
**Description:** As a candidate, I want to track all my applications.

**Acceptance Criteria:**
- [ ] Table/list view of all applications
- [ ] Columns: company, position, status, date applied
- [ ] Status badges with colors
- [ ] Filter by status
- [ ] Sort by date, company, status
- [ ] Search by company name
- [ ] Click to view details

### P2-US-009: Application Details
**Description:** As a candidate, I want to view and update application status.

**Acceptance Criteria:**
- [ ] Job details summary
- [ ] Message that was sent
- [ ] Current status with timeline
- [ ] Update status dropdown
- [ ] Notes field for personal notes
- [ ] ATS integration info if available

### P2-US-010: Profile Settings
**Description:** As a candidate, I want to manage my account settings.

**Acceptance Criteria:**
- [ ] Edit personal info (name, phone, LinkedIn)
- [ ] Edit job preferences
- [ ] Change password
- [ ] Download my data (GDPR)
- [ ] Delete account option
- [ ] Email preferences

### P2-US-011: Pricing & Payments
**Description:** As a candidate, I want to purchase a plan.

**Acceptance Criteria:**
- [ ] Display 3 pricing tiers clearly
- [ ] Select plan and pay (Stripe card form)
- [ ] UPI QR code display for Indian users
- [ ] Payment success/failure handling
- [ ] Show payment history
- [ ] Invoice/receipt download

### P2-US-012: Agency Dashboard
**Description:** As an agency, I want to manage multiple candidates.

**Acceptance Criteria:**
- [ ] Agency registration
- [ ] Create candidate accounts
- [ ] Bulk application purchase
- [ ] View all candidate applications
- [ ] Analytics: total applications, success rate
- [ ] Export data

---

# PHASE 3: Integrations
**Focus:** External services, job boards, AI, payments, notifications

## User Stories

### P3-US-001: Job Board Integrations
**Description:** As a system, I need to fetch jobs from external sources.

**Acceptance Criteria:**
- [ ] Indeed API integration
- [ ] LinkedIn Jobs integration
- [ ] Glassdoor integration
- [ ] Job aggregation pipeline (daily refresh)
- [ ] Deduplicate jobs across sources
- [ ] Store raw job data for matching

### P3-US-002: LinkedIn Easy Apply
**Description:** As a candidate, I want to apply via LinkedIn Easy Apply when available.

**Acceptance Criteria:**
- [ ] Detect Easy Apply jobs
- [ ] Submit application via LinkedIn API
- [ ] Handle auth token refresh
- [ ] Track Easy Apply status

### P3-US-003: ATS Integration
**Description:** As a candidate, I want my applications tracked in company ATS.

**Acceptance Criteria:**
- [ ] Workday API integration
- [ ] Greenhouse API integration
- [ ] Fetch application status
- [ ] Display ATS status in dashboard
- [ ] Handle auth (OAuth)

### P3-US-004: Stripe Payment Integration
**Description:** As a user, I want to pay with credit/debit cards.

**Acceptance Criteria:**
- [ ] Stripe Checkout integration
- [ ] Support USD currency
- [ ] Handle payment success webhook
- [ ] Handle payment failure
- [ ] Refund capability (admin)
- [ ] Save payment method for future

### P3-US-005: UPI Payment Integration
**Description:** As an Indian user, I want to pay with UPI.

**Acceptance Criteria:**
- [ ] Generate UPI payment link
- [ ] Display QR code for scanning
- [ ] Webhook for payment status
- [ ] Support INR currency
- [ ] Timeout handling (15 min)

### P3-US-006: Email Service Integration
**Description:** As a system, I need to send emails to users.

**Acceptance Criteria:**
- [ ] SendGrid/Resend integration
- [ ] Welcome email on registration
- [ ] Email verification
- [ ] Password reset
- [ ] Payment confirmation
- [ ] Application submitted confirmation

### P3-US-007: AI/LLM Integration for Resume Parsing
**Description:** As a system, I need to parse resumes using AI.

**Acceptance Criteria:**
- [ ] OpenAI/GPT integration
- [ ] Extract: name, email, phone, LinkedIn, skills, experience, education
- [ ] Confidence scores for extracted fields
- [ ] Handle parsing failures
- [ ] Cost optimization (use cheapest model)

### P3-US-008: AI/LLM Integration for Message Generation
**Description:** As a system, I need to generate personalized messages.

**Acceptance Criteria:**
- [ ] OpenAI/GPT integration
- [ ] Generate cold message template
- [ ] Include: candidate name, skills, value proposition
- [ ] Professional tone
- [ ] Character limit (500 chars)
- [ ] Caching for similar jobs

### P3-US-009: Rate Limiting & Anti-Ban
**Description:** As a system, I need to avoid getting banned by job boards.

**Acceptance Criteria:**
- [ ] Implement per-user rate limits
- [ ] Implement global rate limits per job board
- [ ] Queue applications
- [ ] Retry failed applications
- [ ] Backoff on 429 errors
- [ ] Logging and alerting

### P3-US-010: Webhooks & Notifications
**Description:** As a user, I want to receive notifications.

**Acceptance Criteria:**
- [ ] In-app notifications
- [ ] Email notifications for key events
- [ ] Webhook for payment events
- [ ] Webhook for application status changes
- [ ] Unsubscribe option

---

# Functional Requirements

## Phase 1 - Backend & Database
- FR-1: User registration with email verification required
- FR-2: JWT-based authentication with refresh tokens
- FR-3: Resume parsing must extract: name, email, phone, LinkedIn, skills, experience, education
- FR-4: Job matching algorithm: skills overlap, experience level, title relevance
- FR-5: Application limit enforcement per plan
- FR-6: Duplicate application detection
- FR-7: Database: PostgreSQL recommended
- FR-8: Cache: Redis for sessions and rate limiting

## Phase 2 - Frontend
- FR-9: React/Next.js recommended
- FR-10: Mobile-responsive design
- FR-11: Real-time application status updates
- FR-12: File upload with progress indicator
- FR-13: Form validation on client and server

## Phase 3 - Integrations
- FR-14: Job board APIs: Indeed, LinkedIn, Glassdoor
- FR-15: ATS APIs: Workday, Greenhouse
- FR-16: Payment: Stripe + UPI (Razorpay)
- FR-17: Email: SendGrid/Resend
- FR-18: AI: OpenAI API for parsing and messaging

---

# Technical Stack Recommendation

## Backend
- **Language:** Node.js (TypeScript) or Python
- **Framework:** Express.js or FastAPI
- **Database:** PostgreSQL
- **Cache:** Redis
- **Queue:** Bull/Redis for background jobs

## Frontend
- **Framework:** React with Next.js
- **Styling:** Tailwind CSS
- **State:** React Query + Zustand
- **Forms:** React Hook Form + Zod

## Integrations
- **AI:** OpenAI GPT-4o mini
- **Payments:** Stripe + Razorpay (UPI)
- **Email:** Resend or SendGrid
- **Jobs:** Indeed API, LinkedIn API
- **ATS:** Workday, Greenhouse APIs

---

# Non-Goals
- Resume writing/optimization service
- Interview preparation features
- Company reviews/ratings
- Salary negotiation assistance
- Background check services

---

# Success Metrics

## Phase 1 (Backend)
- All API endpoints responding < 200ms
- Database queries optimized (indexes on frequently queried fields)
- Authentication secure (hashed passwords, JWT)

## Phase 2 (Frontend)
- Page load < 2 seconds
- Mobile-friendly (works on 375px width)
- Zero critical accessibility issues

## Phase 3 (Integrations)
- Job board integrations: 100+ jobs fetched daily
- Payment success rate: > 95%
- Email deliverability: > 90%

## Overall
- Number of applications sent per day
- Interview callback rate
- User retention rate (30-day, 90-day)
- Payment conversion rate (trial → paid)
[/PRD]
