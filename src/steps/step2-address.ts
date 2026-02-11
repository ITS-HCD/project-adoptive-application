import type { StepConfig, ValidationError } from './index'
import type { FormState } from '../utils/formState'
import { validateRequired, validateZipCode, validatePhone, validateEmail, collectErrors } from '../utils/validation'

// US States for dropdown
const US_STATES = [
  { value: 'AL', label: 'Alabama' }, { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' }, { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' }, { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' }, { value: 'DE', label: 'Delaware' },
  { value: 'FL', label: 'Florida' }, { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' }, { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' }, { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' }, { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' }, { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' }, { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' }, { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' }, { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' }, { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' }, { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' }, { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' }, { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' }, { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' }, { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' }, { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' }, { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' }, { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' }, { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' }, { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' }, { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' }, { value: 'WY', label: 'Wyoming' },
  { value: 'DC', label: 'District of Columbia' },
]

function renderStateOptions(selectedValue: string = 'NY'): string {
  return US_STATES.map(
    s => `<option value="${s.value}" ${s.value === selectedValue ? 'selected' : ''}>${s.label}</option>`
  ).join('')
}

export const step2Config: StepConfig = {
  label: 'Address',
  title: 'Address & Employment',

  render(container: HTMLElement, formState: FormState): void {
    container.innerHTML = `
      <!-- Current Address -->
      <div class="form-section">
        <h2 class="form-section-title">Current Address</h2>

        <div class="form-row">
          <nys-textinput
            id="currentAddress"
            name="currentAddress"
            label="Street Address"
            value="${formState.currentAddress || ''}"
            required
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="city"
            name="city"
            label="City"
            value="${formState.city || ''}"
            required
          ></nys-textinput>

          <nys-select
            id="state"
            name="state"
            label="State"
            value="${formState.state || 'NY'}"
            required
          >
            <option value="">Select State</option>
            ${renderStateOptions(formState.state || 'NY')}
          </nys-select>

          <nys-textinput
            id="zipCode"
            name="zipCode"
            label="ZIP Code"
            value="${formState.zipCode || ''}"
            width="md"
            required
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="schoolDistrict"
            name="schoolDistrict"
            label="School District"
            value="${formState.schoolDistrict || ''}"
            optional
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-radiogroup
            id="housingStatus"
            name="housingStatus"
            label="Housing Status"
            required
          >
            <nys-radiobutton
              name="housingStatus"
              value="owned"
              label="Owned"
              ${formState.housingStatus === 'owned' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="housingStatus"
              value="rented"
              label="Rented"
              ${formState.housingStatus === 'rented' ? 'checked' : ''}
            ></nys-radiobutton>
          </nys-radiogroup>

          <nys-textinput
            id="housingDuration"
            name="housingDuration"
            label="How Long?"
            value="${formState.housingDuration || ''}"
            placeholder="e.g., 5 years"
            width="md"
            required
          ></nys-textinput>
        </div>
      </div>

      <!-- Current Employment -->
      <div class="form-section">
        <h2 class="form-section-title">Current Employment Information</h2>

        <div class="form-row">
          <nys-textinput
            id="currentEmployer"
            name="currentEmployer"
            label="Current Employer"
            value="${formState.currentEmployer || ''}"
            optional
          ></nys-textinput>

          <nys-textinput
            id="employerDuration"
            name="employerDuration"
            label="How Long?"
            value="${formState.employerDuration || ''}"
            width="md"
            optional
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="employerAddress"
            name="employerAddress"
            label="Employer Address"
            value="${formState.employerAddress || ''}"
            optional
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="employerCity"
            name="employerCity"
            label="City"
            value="${formState.employerCity || ''}"
            optional
          ></nys-textinput>

          <nys-select
            id="employerState"
            name="employerState"
            label="State"
            value="${formState.employerState || 'NY'}"
            optional
          >
            <option value="">Select State</option>
            ${renderStateOptions(formState.employerState || 'NY')}
          </nys-select>

          <nys-textinput
            id="employerZipCode"
            name="employerZipCode"
            label="ZIP Code"
            value="${formState.employerZipCode || ''}"
            width="md"
            optional
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="employerPhone"
            name="employerPhone"
            label="Phone"
            type="tel"
            value="${formState.employerPhone || ''}"
            optional
          ></nys-textinput>

          <nys-textinput
            id="employerEmail"
            name="employerEmail"
            label="Email"
            type="email"
            value="${formState.employerEmail || ''}"
            optional
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="position"
            name="position"
            label="Position"
            value="${formState.position || ''}"
            optional
          ></nys-textinput>

          <nys-textinput
            id="schedule"
            name="schedule"
            label="Schedule"
            value="${formState.schedule || ''}"
            placeholder="e.g., Mon-Fri 9am-5pm"
            optional
          ></nys-textinput>
        </div>
      </div>

      <!-- Marital Status -->
      <div class="form-section">
        <h2 class="form-section-title">Marital Status</h2>

        <nys-radiogroup
          id="maritalStatus"
          name="maritalStatus"
          label="What is your marital status?"
          required
        >
          <nys-radiobutton
            name="maritalStatus"
            value="married"
            label="Married"
            ${formState.maritalStatus === 'married' ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="maritalStatus"
            value="divorced"
            label="Divorced"
            ${formState.maritalStatus === 'divorced' ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="maritalStatus"
            value="single"
            label="Single"
            ${formState.maritalStatus === 'single' ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="maritalStatus"
            value="widow_widower"
            label="Widow/Widower"
            ${formState.maritalStatus === 'widow_widower' ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="maritalStatus"
            value="couple_living_together"
            label="Couple living together"
            ${formState.maritalStatus === 'couple_living_together' ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>
      </div>
    `
  },

  collectData(): Partial<FormState> {
    const getValue = (id: string): string => {
      const el = document.getElementById(id) as HTMLInputElement | null
      return el?.value || ''
    }

    const getRadioValue = (name: string): string => {
      const checked = document.querySelector(
        `nys-radiobutton[name="${name}"][checked]`
      ) as HTMLElement | null
      return checked?.getAttribute('value') || ''
    }

    return {
      currentAddress: getValue('currentAddress'),
      city: getValue('city'),
      state: getValue('state'),
      zipCode: getValue('zipCode'),
      schoolDistrict: getValue('schoolDistrict'),
      housingStatus: getRadioValue('housingStatus') as FormState['housingStatus'],
      housingDuration: getValue('housingDuration'),
      currentEmployer: getValue('currentEmployer'),
      employerDuration: getValue('employerDuration'),
      employerAddress: getValue('employerAddress'),
      employerCity: getValue('employerCity'),
      employerState: getValue('employerState'),
      employerZipCode: getValue('employerZipCode'),
      employerPhone: getValue('employerPhone'),
      employerEmail: getValue('employerEmail'),
      position: getValue('position'),
      schedule: getValue('schedule'),
      maritalStatus: getRadioValue('maritalStatus') as FormState['maritalStatus'],
    }
  },

  validate(formState: FormState): ValidationError[] {
    const data = this.collectData ? this.collectData() : formState

    return collectErrors(
      validateRequired(data.currentAddress, 'currentAddress', 'Street address'),
      validateRequired(data.city, 'city', 'City'),
      validateRequired(data.state, 'state', 'State'),
      validateRequired(data.zipCode, 'zipCode', 'ZIP code'),
      validateZipCode(data.zipCode || '', 'zipCode', 'ZIP code'),
      validateRequired(data.housingStatus, 'housingStatus', 'Housing status'),
      validateRequired(data.housingDuration, 'housingDuration', 'Housing duration'),
      validateRequired(data.maritalStatus, 'maritalStatus', 'Marital status'),
      // Optional field validation (only if provided)
      data.employerZipCode ? validateZipCode(data.employerZipCode, 'employerZipCode', 'Employer ZIP code') : null,
      data.employerPhone ? validatePhone(data.employerPhone, 'employerPhone', 'Employer phone') : null,
      data.employerEmail ? validateEmail(data.employerEmail, 'employerEmail', 'Employer email') : null,
    )
  },

  renderConfirmation(formState: FormState): string {
    const maritalStatusLabels: Record<string, string> = {
      married: 'Married',
      divorced: 'Divorced',
      single: 'Single',
      widow_widower: 'Widow/Widower',
      couple_living_together: 'Couple living together',
    }

    const housingStatusLabels: Record<string, string> = {
      owned: 'Owned',
      rented: 'Rented',
    }

    return `
      <h3>Current Address</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Address</span>
        <span class="confirmation-field-value">
          ${formState.currentAddress || ''}<br>
          ${formState.city || ''}, ${formState.state || ''} ${formState.zipCode || ''}
        </span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">School District</span>
        <span class="confirmation-field-value">${formState.schoolDistrict || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Housing Status</span>
        <span class="confirmation-field-value">${housingStatusLabels[formState.housingStatus || ''] || 'Not specified'} (${formState.housingDuration || ''})</span>
      </div>

      <h3>Employment</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Employer</span>
        <span class="confirmation-field-value">${formState.currentEmployer || 'Not provided'}</span>
      </div>
      ${formState.currentEmployer ? `
        <div class="confirmation-field">
          <span class="confirmation-field-label">Duration</span>
          <span class="confirmation-field-value">${formState.employerDuration || 'Not provided'}</span>
        </div>
        <div class="confirmation-field">
          <span class="confirmation-field-label">Position</span>
          <span class="confirmation-field-value">${formState.position || 'Not provided'}</span>
        </div>
        <div class="confirmation-field">
          <span class="confirmation-field-label">Schedule</span>
          <span class="confirmation-field-value">${formState.schedule || 'Not provided'}</span>
        </div>
      ` : ''}

      <h3>Marital Status</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Status</span>
        <span class="confirmation-field-value">${maritalStatusLabels[formState.maritalStatus || ''] || 'Not specified'}</span>
      </div>
    `
  },
}
