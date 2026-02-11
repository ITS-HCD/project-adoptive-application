# Task List: NYS Foster-Adoptive Parent Application

## Phase 1: Project Setup

- [x] **1.1** Initialize Vite project with TypeScript template
- [x] **1.2** Install and configure NYSDS packages (@nysds/components, @nysds/styles)
- [x] **1.3** Set up NYSDS fonts and theme
- [x] **1.4** Create base page structure with NYSDS headers/footers
- [x] **1.5** Set up TypeScript types for form data model

## Phase 2: Core Infrastructure

- [x] **2.1** Create form state management utilities (session storage read/write)
- [x] **2.2** Create form validation utilities (required, email, phone, date, zip)
- [x] **2.3** Build stepper/step navigation component wrapper
- [x] **2.4** Create reusable form field wrapper components with validation display
- [x] **2.5** Create repeatable section component (add/remove rows)

## Phase 3: Form Steps Implementation

### Step 1: Application Type & Personal Information
- [x] **3.1** Build Step 1 layout and fields
- [x] **3.2** Implement application type radio selection
- [x] **3.3** Add validation for Step 1 required fields

### Step 2: Address & Employment
- [x] **3.4** Build Step 2 layout and fields
- [x] **3.5** Implement marital status radio group
- [x] **3.6** Add validation for Step 2 required fields

### Step 3: Demographics (Optional)
- [x] **3.7** Build Step 3 layout with optional notice
- [x] **3.8** Implement all demographic field groups
- [x] **3.9** Handle "Decline to answer" options

### Step 4: Household Information
- [x] **3.10** Build Step 4 layout
- [x] **3.11** Implement household members repeatable table
- [x] **3.12** Implement children outside household repeatable sections
- [x] **3.13** Implement boarders/renters repeatable section
- [x] **3.14** Implement pets/animals repeatable section with vaccination/license fields
- [x] **3.15** Add conditional questions for foster/pre-adoptive children

### Step 5: Foster/Adoptive Experience
- [x] **3.16** Build Step 5 layout
- [x] **3.17** Implement conditional fields (show/hide based on Yes/No answers)
- [x] **3.18** Implement approved agencies repeatable section
- [x] **3.19** Implement home business questions with conditional fields
- [x] **3.20** Add validation for Step 5

### Step 6: Transportation & References
- [x] **3.21** Build Step 6 layout
- [x] **3.22** Implement transportation section with conditional fields
- [x] **3.23** Implement work reference section (minimum 1)
- [x] **3.24** Implement personal references section (exactly 3)
- [x] **3.25** Add validation for Step 6

### Step 7: Employment, Education & Financial
- [x] **3.26** Build Step 7 layout
- [x] **3.27** Implement employment history repeatable section (up to 3)
- [x] **3.28** Implement education level selection
- [x] **3.29** Implement financial information fields
- [x] **3.30** Implement adoption-only conditional questions
- [x] **3.31** Add validation for Step 7

### Step 8: Sworn Statement & Review
- [x] **3.32** Build Step 8 layout
- [x] **3.33** Implement sworn statement fields
- [x] **3.34** Implement criminal history questions with conditional text areas
- [x] **3.35** Implement affirmation checkbox
- [x] **3.36** Implement signature and date fields
- [x] **3.37** Add validation for Step 8

## Phase 4: Confirmation & Finishing

- [x] **4.1** Build confirmation/review screen layout
- [x] **4.2** Display all form data organized by section
- [x] **4.3** Add print-friendly styles for confirmation
- [x] **4.4** Implement "Start New Application" functionality

## Phase 5: Polish & Testing

- [x] **5.1** Implement error summary component with field links
- [x] **5.2** Add focus management on step transitions
- [ ] **5.3** Test keyboard navigation throughout form
- [ ] **5.4** Test screen reader compatibility
- [ ] **5.5** Test responsive behavior on mobile devices
- [ ] **5.6** Cross-browser testing
- [ ] **5.7** Fix any accessibility issues found

## Project Structure

```
src/
├── main.ts              # Entry point, imports NYSDS
├── app.ts               # App initialization
├── style.css            # Custom app styles
├── components/
│   ├── AppShell.ts      # Page structure with headers/footers
│   ├── FormWizard.ts    # Multi-step form controller
│   └── RepeatableSection.ts  # Reusable add/remove component
├── steps/
│   ├── index.ts         # Step registry and types
│   ├── step1-personal.ts
│   ├── step2-address.ts
│   ├── step3-demographics.ts
│   ├── step4-household.ts
│   ├── step5-experience.ts
│   ├── step6-transportation.ts
│   ├── step7-financial.ts
│   └── step8-sworn.ts
├── types/
│   └── form.ts          # TypeScript interfaces
└── utils/
    ├── formState.ts     # Session storage management
    └── validation.ts    # Validation utilities
```

## Commands

```bash
# Development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Notes

- All 8 form steps implemented with full validation
- Session storage persists form data during the session
- NYSDS components handle most accessibility requirements automatically
- Confirmation page includes Print and Start New Application buttons
- Build warning about chunk size can be addressed with code splitting if needed
