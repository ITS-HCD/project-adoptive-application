import type { FormData } from '../types/form'

const STORAGE_KEY = 'nys_foster_adoptive_application'

// Form state includes form data plus metadata
export interface FormState extends Partial<FormData> {
  _currentStep?: number
  _highestStep?: number
  _lastUpdated?: string
}

// Default empty state
const defaultState: FormState = {
  _currentStep: 0,
  _highestStep: 0,
  _lastUpdated: new Date().toISOString(),

  // Step 1: Personal Information
  applicationType: '',
  lastName: '',
  firstName: '',
  middleInitial: '',
  dateOfBirth: '',
  homePhone: '',
  cellPhone: '',
  email: '',

  // Step 2: Address & Employment
  currentAddress: '',
  schoolDistrict: '',
  city: '',
  state: 'NY',
  zipCode: '',
  housingStatus: '',
  housingDuration: '',
  currentEmployer: '',
  employerDuration: '',
  employerAddress: '',
  employerCity: '',
  employerState: 'NY',
  employerZipCode: '',
  employerPhone: '',
  employerEmail: '',
  position: '',
  schedule: '',
  maritalStatus: '',

  // Step 3: Demographics
  sex: '',
  genderIdentity: '',
  sexualOrientation: '',
  race: '',
  ethnicity: '',
  religiousAffiliation: '',
  languagesSpoken: '',
  isNativeAmerican: null,
  tribalAffiliation: '',

  // Step 4: Household Information
  householdMembers: [],
  hasFosterChildrenAwaitingAdoption: null,
  fosterChildrenExplanation: '',
  hasPreAdoptiveChildren: null,
  preAdoptiveChildrenExplanation: '',
  childrenOutsideHousehold: [],
  adultChildrenOutsideHousehold: [],
  boardersRenters: [],
  pets: [],

  // Step 5: Foster/Adoptive Experience
  hasPreviouslyApplied: null,
  previousAgency: '',
  applicationResult: '',
  denialReason: '',
  hasCertificationRevoked: null,
  revocationReason: '',
  isCurrentlyApprovedAdoptive: null,
  approvedAgencies: [],
  supervisionPlans: '',
  operatesDayCare: null,
  dayCareChildrenCount: '',
  dayCareHours: '',
  operatesFamilyTypeHome: null,
  operatesOtherBusiness: null,
  otherBusinessHours: '',
  hasBusinessLicense: null,
  businessLicenseHours: '',

  // Step 6: Transportation & References
  hasCar: null,
  hasDriversLicense: null,
  licenseExpiration: '',
  hasValidLicenseProof: null,
  hasValidInsuranceProof: null,
  transportationPlans: '',
  workReferences: [],
  personalReferences: [],

  // Step 7: Employment, Education & Financial
  employmentHistory: [],
  educationLevel: '',
  educationOther: '',
  incomeFromEmployment: '',
  otherIncomeSources: [],
  otherIncomeSpecify: '',
  totalMonthlyIncome: '',
  monthlyExpenses: {
    rentMortgage: '',
    utilities: '',
    carPayments: '',
    carInsurance: '',
    otherInsurance: '',
    loansDebts: '',
    foodClothing: '',
  },
  totalMonthlyExpenses: '',
  hasMedicalInsurance: null,
  hasFinancialStressors: null,
  financialStressorsExplanation: '',

  // Step 8: Sworn Statement
  swornLastName: '',
  swornFirstName: '',
  swornMiddleName: '',
  maidenNameOrAlias: '',
  mailingAddress: '',
  mailingCity: '',
  mailingState: 'NY',
  mailingZipCode: '',
  hasBeenConvicted: null,
  convictionExplanation: '',
  hasHouseholdMemberConvicted: null,
  householdConvictionExplanation: '',
  affirmationChecked: false,
  signatureDate: '',
}

/**
 * Get form state from session storage
 */
export function getFormState(): FormState {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored) {
      return { ...defaultState, ...JSON.parse(stored) }
    }
  } catch (error) {
    console.error('Error reading form state:', error)
  }
  return { ...defaultState }
}

/**
 * Save form state to session storage
 */
export function saveFormState(state: FormState): void {
  try {
    state._lastUpdated = new Date().toISOString()
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    console.error('Error saving form state:', error)
  }
}

/**
 * Clear form state from session storage
 */
export function clearFormState(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Error clearing form state:', error)
  }
}

/**
 * Generate a unique ID for repeatable items
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}
