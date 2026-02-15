[PRD]
# Phase 3: Integrations
## AutoApply - AI-Powered Resume Apply Platform

### Overview
External services, job boards, AI, payments, and notifications.

---

## Quality Gates

These commands must pass for every user story:
- `npm run typecheck` - Type checking
- `npm run lint` - Linting

---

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

## Functional Requirements

- FR-1: Job board APIs: Indeed, LinkedIn, Glassdoor
- FR-2: ATS APIs: Workday, Greenhouse
- FR-3: Payment: Stripe + UPI (Razorpay)
- FR-4: Email: SendGrid/Resend
- FR-5: AI: OpenAI API for parsing and messaging

---

## Technical Stack

- **AI:** OpenAI GPT-4o mini
- **Payments:** Stripe + Razorpay (UPI)
- **Email:** Resend or SendGrid
- **Jobs:** Indeed API, LinkedIn API
- **ATS:** Workday, Greenhouse APIs

---

## Success Metrics

- Job board integrations: 100+ jobs fetched daily
- Payment success rate: > 95%
- Email deliverability: > 90%
[/PRD]
