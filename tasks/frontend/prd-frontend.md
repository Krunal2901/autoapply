[PRD]
# Phase 2: Frontend
## AutoApply - AI-Powered Resume Apply Platform

### Overview
User interface, dashboard, forms, and real-time features.

---

## Quality Gates

These commands must pass for every user story:
- `npm run typecheck` - Type checking
- `npm run lint` - Linting

For UI stories, also include:
- Verify in browser using dev-browser skill

---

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

## Functional Requirements

- FR-1: React/Next.js recommended
- FR-2: Mobile-responsive design
- FR-3: Real-time application status updates
- FR-4: File upload with progress indicator
- FR-5: Form validation on client and server

---

## Technical Stack

- **Framework:** React with Next.js
- **Styling:** Tailwind CSS
- **State:** React Query + Zustand
- **Forms:** React Hook Form + Zod

---

## Success Metrics

- Page load < 2 seconds
- Mobile-friendly (works on 375px width)
- Zero critical accessibility issues
[/PRD]
