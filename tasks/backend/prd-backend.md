[PRD]
# Phase 1: Backend & Database
## AutoApply - AI-Powered Resume Apply Platform

### Overview
Core infrastructure, APIs, data models, and authentication system.

---

## Quality Gates

These commands must pass for every user story:
- `npm run typecheck` - Type checking
- `npm run lint` - Linting

---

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

## Functional Requirements

- FR-1: User registration with email verification required
- FR-2: JWT-based authentication with refresh tokens
- FR-3: Resume parsing must extract: name, email, phone, LinkedIn, skills, experience, education
- FR-4: Job matching algorithm: skills overlap, experience level, title relevance
- FR-5: Application limit enforcement per plan
- FR-6: Duplicate application detection
- FR-7: Database: PostgreSQL recommended
- FR-8: Cache: Redis for sessions and rate limiting

---

## Technical Stack

- **Language:** Node.js (TypeScript) or Python
- **Framework:** Express.js or FastAPI
- **Database:** PostgreSQL
- **Cache:** Redis
- **Queue:** Bull/Redis for background jobs

---

## Success Metrics

- All API endpoints responding < 200ms
- Database queries optimized (indexes on frequently queried fields)
- Authentication secure (hashed passwords, JWT)
[/PRD]
