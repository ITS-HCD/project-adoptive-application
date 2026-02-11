// Application Type
export type ApplicationType = 'foster_only' | 'foster_and_adoption'

// Marital Status
export type MaritalStatus = 'married' | 'divorced' | 'single' | 'widow_widower' | 'couple_living_together'

// Demographics
export type Sex = 'female' | 'male'
export type GenderIdentity = 'female' | 'male' | 'transgender' | 'gender_non_conforming' | 'other' | 'decline'
export type SexualOrientation = 'straight' | 'gay_lesbian' | 'bisexual' | 'questioning' | 'other' | 'decline'

// Education Level
export type EducationLevel =
  | 'grade_school'
  | 'high_school'
  | 'ged'
  | 'associates'
  | 'bachelors'
  | 'masters'
  | 'phd'
  | 'other'

// Other Income Source
export type OtherIncomeSource = 'pa' | 'ssi' | 'ssd' | 'disability' | 'child_support' | 'other'

// Household Member
export interface HouseholdMember {
  id: string
  fullName: string
  dateOfBirth: string
  relationship: string
}

// Child Outside Household
export interface ChildOutsideHousehold {
  id: string
  fullName: string
  dateOfBirth: string
  address: string
  relationship: string
}

// Adult Child Outside Household
export interface AdultChildOutsideHousehold {
  id: string
  fullName: string
  dateOfBirth: string
  address: string
  relationship: string
}

// Boarder/Renter
export interface BoarderRenter {
  id: string
  fullName: string
  dateOfBirth: string
  relationship: string
}

// Pet/Animal
export interface PetAnimal {
  id: string
  type: string
  vaccinated: boolean | null
  licensed: boolean | null
}

// Approved Agency
export interface ApprovedAgency {
  id: string
  approvedDate: string
  agencyName: string
  contactInfo: string
}

// Reference
export interface Reference {
  id: string
  name: string
  address: string
  phoneEmail: string
}

// Employment History Entry
export interface EmploymentHistoryEntry {
  id: string
  employer: string
  startDate: string
  endDate: string
  position: string
  hoursPerWeek: string
  reasonForLeaving: string
}

// Monthly Expenses
export interface MonthlyExpenses {
  rentMortgage: string
  utilities: string
  carPayments: string
  carInsurance: string
  otherInsurance: string
  loansDebts: string
  foodClothing: string
}

// Step 1: Personal Information
export interface Step1Data {
  applicationType: ApplicationType | ''
  lastName: string
  firstName: string
  middleInitial: string
  dateOfBirth: string
  homePhone: string
  cellPhone: string
  email: string
}

// Step 2: Address & Employment
export interface Step2Data {
  currentAddress: string
  schoolDistrict: string
  city: string
  state: string
  zipCode: string
  housingStatus: 'owned' | 'rented' | ''
  housingDuration: string
  currentEmployer: string
  employerDuration: string
  employerAddress: string
  employerCity: string
  employerState: string
  employerZipCode: string
  employerPhone: string
  employerEmail: string
  position: string
  schedule: string
  maritalStatus: MaritalStatus | ''
}

// Step 3: Demographics
export interface Step3Data {
  sex: Sex | ''
  genderIdentity: GenderIdentity | ''
  sexualOrientation: SexualOrientation | ''
  race: string
  ethnicity: string
  religiousAffiliation: string
  languagesSpoken: string
  isNativeAmerican: boolean | null
  tribalAffiliation: string
}

// Step 4: Household Information
export interface Step4Data {
  householdMembers: HouseholdMember[]
  hasFosterChildrenAwaitingAdoption: boolean | null
  fosterChildrenExplanation: string
  hasPreAdoptiveChildren: boolean | null
  preAdoptiveChildrenExplanation: string
  childrenOutsideHousehold: ChildOutsideHousehold[]
  adultChildrenOutsideHousehold: AdultChildOutsideHousehold[]
  boardersRenters: BoarderRenter[]
  pets: PetAnimal[]
}

// Step 5: Foster/Adoptive Experience
export interface Step5Data {
  hasPreviouslyApplied: boolean | null
  previousAgency: string
  applicationResult: 'accepted' | 'denied' | ''
  denialReason: string
  hasCertificationRevoked: boolean | null
  revocationReason: string
  isCurrentlyApprovedAdoptive: boolean | null
  approvedAgencies: ApprovedAgency[]
  supervisionPlans: string
  operatesDayCare: boolean | null
  dayCareChildrenCount: string
  dayCareHours: string
  operatesFamilyTypeHome: boolean | null
  operatesOtherBusiness: boolean | null
  otherBusinessHours: string
  hasBusinessLicense: boolean | null
  businessLicenseHours: string
}

// Step 6: Transportation & References
export interface Step6Data {
  hasCar: boolean | null
  hasDriversLicense: boolean | null
  licenseExpiration: string
  hasValidLicenseProof: boolean | null
  hasValidInsuranceProof: boolean | null
  transportationPlans: string
  workReferences: Reference[]
  personalReferences: Reference[]
}

// Step 7: Employment, Education & Financial
export interface Step7Data {
  employmentHistory: EmploymentHistoryEntry[]
  educationLevel: EducationLevel | ''
  educationOther: string
  incomeFromEmployment: string
  otherIncomeSources: OtherIncomeSource[]
  otherIncomeSpecify: string
  totalMonthlyIncome: string
  monthlyExpenses: MonthlyExpenses
  totalMonthlyExpenses: string
  hasMedicalInsurance: boolean | null
  hasFinancialStressors: boolean | null
  financialStressorsExplanation: string
}

// Step 8: Sworn Statement
export interface Step8Data {
  swornLastName: string
  swornFirstName: string
  swornMiddleName: string
  maidenNameOrAlias: string
  mailingAddress: string
  mailingCity: string
  mailingState: string
  mailingZipCode: string
  hasBeenConvicted: boolean | null
  convictionExplanation: string
  hasHouseholdMemberConvicted: boolean | null
  householdConvictionExplanation: string
  affirmationChecked: boolean
  signatureDate: string
}

// Complete Form Data
export interface FormData
  extends Step1Data,
    Step2Data,
    Step3Data,
    Step4Data,
    Step5Data,
    Step6Data,
    Step7Data,
    Step8Data {}
