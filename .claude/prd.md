# Product Requirements Document: NYS Foster-Adoptive Parent Application

## Overview

A multi-step web application that digitizes the NYS Office of Children and Family Services (OCFS) Foster-Adoptive Parent Application form (OCFS-5183B). The application guides users through completing the form with validation, stores data in session storage, and displays a confirmation/review screen upon completion.

## Technology Stack

- **Framework**: Vite + TypeScript
- **UI Components**: NYS Design System (NYSDS) web components
- **State Management**: Session storage for form data persistence during session
- **Styling**: NYSDS tokens and utility classes

## User Requirements

### Target Users
- Individuals applying to become foster or adoptive parents in New York State
- Single applicant per session (couples complete separate forms)

### User Goals
- Complete the foster/adoptive parent application digitally
- Understand progress through the multi-step form
- Receive immediate validation feedback on required fields
- Review all entered information before final submission

## Functional Requirements

### Form Steps (8 Steps)

#### Step 1: Application Type & Personal Information
- Application type selection (Foster Care Only / Foster Care and Adoption)
- Full name (Last, First, Middle Initial)
- Date of birth
- Home phone, cell phone
- Email address

#### Step 2: Address & Employment
- Current address (street, city, state, zip)
- School district
- Housing status (Owned/Rented) and duration
- Current employer information:
  - Employer name and duration
  - Employer address (street, city, state, zip)
  - Phone and email
  - Position and schedule
- Marital status

#### Step 3: Demographics (Optional)
- Note: Applicant has right to decline without impact to application
- Sex (biological)
- Gender identity
- Sexual orientation
- Race
- Ethnicity
- Religious affiliation
- Languages spoken
- Native American status and tribal affiliation

#### Step 4: Household Information
- Household members table (name, DOB, relationship) - repeatable
- Foster care children awaiting adoption question
- Pre-adoptive children waiting for finalization question
- Other children (under 18) outside household - repeatable
- Adult children outside household - repeatable
- Boarders/renters - repeatable
- Pets/animals (type, vaccinated, licensed) - repeatable

#### Step 5: Foster/Adoptive Experience
- Previous foster/adoptive parent application history
- Application acceptance/denial status and reason
- Certification revocation/suspension history
- Current approved adoptive parent status with agency details
- Child supervision plans (work hours, after school, summer)
- Day care program operation in home
- Family-Type Home for Adults operation
- Other business operation and licensing

#### Step 6: Transportation & References
- Vehicle ownership
- Driver's license status and expiration
- Valid license proof provided
- Valid car insurance proof provided
- Transportation plans for foster child
- Work reference (name, address, phone/email)
- Three personal references (name, address, phone/email) - non-relatives

#### Step 7: Employment, Education & Financial
- Employment history (up to 3 previous employers):
  - Employer name
  - Dates of employment
  - Position
  - Hours per week
  - Reason for leaving
- Education level
- Financial information:
  - Income from employment
  - Other income sources (PA, SSI, SSD, Disability, Child Support, Other)
  - Total monthly income
  - Monthly expenses breakdown
- Adoption-only questions:
  - Medical insurance coverage
  - Financial stressors

#### Step 8: Sworn Statement & Review
- Applicant name confirmation (Last, First, Middle)
- Maiden name or other aliases
- Current mailing address
- Criminal conviction history (self)
- Criminal conviction history (household members 18+)
- Affirmation checkbox
- Digital signature field
- Date

### Form Features

#### Navigation
- Stepper component showing all 8 steps with current step highlighted
- Previous/Next buttons on each step
- Ability to navigate to completed steps via stepper
- "Save and Exit" functionality not required (single session)

#### Validation
- Real-time inline validation on field blur
- Step-level validation on "Next" button click
- Error summary at top of step when validation fails
- Required field indicators
- Format validation for:
  - Phone numbers
  - Email addresses
  - Dates
  - Zip codes

#### Data Persistence
- Form data stored in session storage
- Data persists across step navigation within session
- Data cleared on browser/tab close
- Data cleared after viewing confirmation

#### Confirmation Screen
- Display all entered information organized by section
- Print-friendly layout
- "Start New Application" button to clear data and restart

### Repeatable Sections
The following sections allow adding/removing multiple entries:
- Household members
- Other children outside household
- Adult children outside household
- Boarders/renters
- Pets/animals
- Previous approved agencies (up to 3)
- Employment history (up to 3)
- Work references (at least 1)
- Personal references (exactly 3)

## Non-Functional Requirements

### Accessibility
- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader compatibility (via NYSDS components)
- Focus management on step transitions
- Error announcements for screen readers

### Responsive Design
- Mobile-first approach
- Stepper collapses to compact view on mobile
- Form fields stack vertically on mobile
- Touch-friendly input sizes

### Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge - latest 2 versions)
- No IE11 support required

### Performance
- Fast initial load (code splitting by step if needed)
- Smooth step transitions
- No perceptible lag on form interactions

## UI/UX Requirements

### Page Structure (per NYSDS guidelines)
1. `nys-skipnav` - Skip navigation link
2. `nys-unavheader` - NYS Universal header
3. `nys-globalheader` - Agency header (OCFS)
4. `<main id="main-content">` - Form content with stepper
5. `nys-backtotop` - Back to top button
6. `nys-globalfooter` - Agency footer
7. `nys-unavfooter` - NYS Universal footer

### Layout
- Grid layout with stepper as sidebar (3 columns) and form content (9 columns)
- On mobile: stepper stacks above form content

### NYSDS Components to Use
- `nys-stepper` / `nys-step` - Multi-step navigation
- `nys-textinput` - Text fields
- `nys-textarea` - Long text fields
- `nys-select` / `nys-option` - Dropdowns
- `nys-radiogroup` / `nys-radiobutton` - Single selection
- `nys-checkboxgroup` / `nys-checkbox` - Multiple selection
- `nys-datepicker` - Date fields
- `nys-button` - Navigation and actions
- `nys-alert` - Error summaries and notifications
- `nys-divider` - Section separation

## Out of Scope
- Backend API integration
- User authentication
- PDF generation
- Save and resume later functionality
- Multiple applicants in single session
- OCFS-5183D (Medical Report) form
- OCFS-5183E (Safety Review) form
- Form submission to server

## Success Criteria
- All form fields from OCFS-5183B are captured
- Form validates required fields before allowing step progression
- Session storage correctly persists data during form completion
- Confirmation screen displays all entered data accurately
- Application is fully accessible and responsive
