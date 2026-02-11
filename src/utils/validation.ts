export interface ValidationError {
  fieldId: string
  message: string
}

/**
 * Check if a value is empty (null, undefined, empty string)
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

/**
 * Validate required field
 */
export function validateRequired(
  value: unknown,
  fieldId: string,
  fieldLabel: string
): ValidationError | null {
  if (isEmpty(value)) {
    return {
      fieldId,
      message: `${fieldLabel} is required`,
    }
  }
  return null
}

/**
 * Validate email format
 */
export function validateEmail(
  value: string,
  fieldId: string,
  fieldLabel: string = 'Email'
): ValidationError | null {
  if (isEmpty(value)) return null // Let validateRequired handle empty case

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(value)) {
    return {
      fieldId,
      message: `${fieldLabel} must be a valid email address`,
    }
  }
  return null
}

/**
 * Validate phone number format (US)
 */
export function validatePhone(
  value: string,
  fieldId: string,
  fieldLabel: string = 'Phone'
): ValidationError | null {
  if (isEmpty(value)) return null // Let validateRequired handle empty case

  // Remove common formatting characters
  const digitsOnly = value.replace(/[\s\-\(\)\.]/g, '')

  if (!/^\d{10}$/.test(digitsOnly)) {
    return {
      fieldId,
      message: `${fieldLabel} must be a valid 10-digit phone number`,
    }
  }
  return null
}

/**
 * Validate date format (MM/DD/YYYY or YYYY-MM-DD)
 */
export function validateDate(
  value: string,
  fieldId: string,
  fieldLabel: string = 'Date'
): ValidationError | null {
  if (isEmpty(value)) return null // Let validateRequired handle empty case

  // Accept both MM/DD/YYYY and YYYY-MM-DD formats
  const mmddyyyy = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/
  const yyyymmdd = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/

  if (!mmddyyyy.test(value) && !yyyymmdd.test(value)) {
    return {
      fieldId,
      message: `${fieldLabel} must be a valid date`,
    }
  }

  // Check if it's a valid date (not Feb 30, etc.)
  const date = new Date(value)
  if (isNaN(date.getTime())) {
    return {
      fieldId,
      message: `${fieldLabel} must be a valid date`,
    }
  }

  return null
}

/**
 * Validate ZIP code format (US)
 */
export function validateZipCode(
  value: string,
  fieldId: string,
  fieldLabel: string = 'ZIP code'
): ValidationError | null {
  if (isEmpty(value)) return null // Let validateRequired handle empty case

  // Accept 5-digit or 5+4 format
  if (!/^\d{5}(-\d{4})?$/.test(value)) {
    return {
      fieldId,
      message: `${fieldLabel} must be a valid ZIP code`,
    }
  }
  return null
}

/**
 * Validate that a boolean selection has been made (not null)
 */
export function validateBooleanSelection(
  value: boolean | null,
  fieldId: string,
  fieldLabel: string
): ValidationError | null {
  if (value === null) {
    return {
      fieldId,
      message: `Please select an option for ${fieldLabel}`,
    }
  }
  return null
}

/**
 * Collect all validation errors, filtering out nulls
 */
export function collectErrors(
  ...errors: (ValidationError | null)[]
): ValidationError[] {
  return errors.filter((e): e is ValidationError => e !== null)
}

/**
 * Format phone number for display
 */
export function formatPhone(value: string): string {
  const digitsOnly = value.replace(/\D/g, '')
  if (digitsOnly.length === 10) {
    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`
  }
  return value
}

/**
 * Format date for display (YYYY-MM-DD to MM/DD/YYYY)
 */
export function formatDate(value: string): string {
  if (!value) return ''

  // If already in MM/DD/YYYY format, return as-is
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    return value
  }

  // Convert YYYY-MM-DD to MM/DD/YYYY
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (match) {
    return `${match[2]}/${match[3]}/${match[1]}`
  }

  return value
}
