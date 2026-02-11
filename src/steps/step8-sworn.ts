import type { StepConfig, ValidationError } from './index'
import type { FormState } from '../utils/formState'
import { validateRequired, validateZipCode, collectErrors } from '../utils/validation'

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

export const step8Config: StepConfig = {
  label: 'Sworn Statement',
  title: 'Applicant Sworn Statement',

  render(container: HTMLElement, formState: FormState): void {
    // Pre-populate sworn name fields from Step 1 if empty
    const swornLastName = formState.swornLastName || formState.lastName || ''
    const swornFirstName = formState.swornFirstName || formState.firstName || ''
    const swornMiddleName = formState.swornMiddleName || formState.middleInitial || ''
    const mailingAddress = formState.mailingAddress || formState.currentAddress || ''
    const mailingCity = formState.mailingCity || formState.city || ''
    const mailingState = formState.mailingState || formState.state || 'NY'
    const mailingZipCode = formState.mailingZipCode || formState.zipCode || ''

    container.innerHTML = `
      <nys-alert type="warning" heading="Important">
        Please answer the questions below in full. Making a materially false statement or affirmation may result in disqualification.
      </nys-alert>

      <!-- Applicant Identification -->
      <div class="form-section">
        <h2 class="form-section-title">Applicant Identification</h2>

        <div class="form-row">
          <nys-textinput
            id="swornLastName"
            name="swornLastName"
            label="Last Name"
            value="${swornLastName}"
            required
          ></nys-textinput>
          <nys-textinput
            id="swornFirstName"
            name="swornFirstName"
            label="First Name"
            value="${swornFirstName}"
            required
          ></nys-textinput>
          <nys-textinput
            id="swornMiddleName"
            name="swornMiddleName"
            label="Middle Name"
            value="${swornMiddleName}"
            optional
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="maidenNameOrAlias"
            name="maidenNameOrAlias"
            label="Maiden Name or Any Other Alias"
            value="${formState.maidenNameOrAlias || ''}"
            optional
          ></nys-textinput>
        </div>
      </div>

      <!-- Mailing Address -->
      <div class="form-section">
        <h2 class="form-section-title">Current Mailing Address</h2>

        <div class="form-row">
          <nys-textinput
            id="mailingAddress"
            name="mailingAddress"
            label="Street Address"
            value="${mailingAddress}"
            required
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="mailingCity"
            name="mailingCity"
            label="City"
            value="${mailingCity}"
            required
          ></nys-textinput>

          <nys-select
            id="mailingState"
            name="mailingState"
            label="State"
            value="${mailingState}"
            required
          >
            <option value="">Select State</option>
            ${renderStateOptions(mailingState)}
          </nys-select>

          <nys-textinput
            id="mailingZipCode"
            name="mailingZipCode"
            label="ZIP Code"
            value="${mailingZipCode}"
            width="md"
            required
          ></nys-textinput>
        </div>
      </div>

      <!-- Criminal History -->
      <div class="form-section">
        <h2 class="form-section-title">Criminal History</h2>

        <nys-radiogroup
          id="hasBeenConvicted"
          name="hasBeenConvicted"
          label="1. Have you ever been convicted of any crime within New York State or another state/jurisdiction?"
          required
        >
          <nys-radiobutton
            name="hasBeenConvicted"
            value="no"
            label="No"
            ${formState.hasBeenConvicted === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="hasBeenConvicted"
            value="yes"
            label="Yes"
            ${formState.hasBeenConvicted === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="convictionExplanationRow" class="form-row" ${formState.hasBeenConvicted !== true ? 'style="display: none;"' : ''}>
          <nys-textarea
            id="convictionExplanation"
            name="convictionExplanation"
            label="If yes, provide an explanation for each crime for which you were convicted including the type of crime, the location, the date and circumstances"
            value="${formState.convictionExplanation || ''}"
          ></nys-textarea>
        </div>

        <nys-radiogroup
          id="hasHouseholdMemberConvicted"
          name="hasHouseholdMemberConvicted"
          label="2. Has any person age 18 or older currently residing in the home ever been convicted of a crime in New York State or any other jurisdiction or state?"
          required
        >
          <nys-radiobutton
            name="hasHouseholdMemberConvicted"
            value="no"
            label="No"
            ${formState.hasHouseholdMemberConvicted === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="hasHouseholdMemberConvicted"
            value="yes"
            label="Yes"
            ${formState.hasHouseholdMemberConvicted === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="householdConvictionExplanationRow" class="form-row" ${formState.hasHouseholdMemberConvicted !== true ? 'style="display: none;"' : ''}>
          <nys-textarea
            id="householdConvictionExplanation"
            name="householdConvictionExplanation"
            label="If yes, provide an explanation for each crime for which they were convicted including the type of crime, the location, the date and circumstances"
            value="${formState.householdConvictionExplanation || ''}"
          ></nys-textarea>
        </div>
      </div>

      <!-- Affirmation -->
      <div class="form-section">
        <h2 class="form-section-title">Affirmation</h2>

        <div style="background-color: var(--nys-color-surface-subtle); padding: var(--nys-space-300); border-radius: var(--nys-radius-md); margin-bottom: var(--nys-space-300);">
          <p><strong>To the best of my knowledge, I hereby affirm that the information provided on this form is true and complete. I understand that the information is subject to verification and that making a materially false statement or affirmation may result in disqualification as an applicant for deliberately presenting false or misleading information.</strong></p>
        </div>

        <nys-checkbox
          id="affirmationChecked"
          name="affirmationChecked"
          label="I affirm that the information provided is true and complete"
          ${formState.affirmationChecked ? 'checked' : ''}
          required
        ></nys-checkbox>

        <div class="form-row" style="margin-top: var(--nys-space-400);">
          <nys-datepicker
            id="signatureDate"
            name="signatureDate"
            label="Date"
            value="${formState.signatureDate || new Date().toISOString().split('T')[0]}"
            required
          ></nys-datepicker>
        </div>
      </div>
    `
  },

  attachListeners(_formState: FormState, _updateState: (updates: Partial<FormState>) => void): void {
    // Conviction explanation conditional
    document.getElementById('hasBeenConvicted')?.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLElement
      document.getElementById('convictionExplanationRow')!.style.display =
        target.getAttribute('value') === 'yes' ? '' : 'none'
    })

    // Household conviction explanation conditional
    document.getElementById('hasHouseholdMemberConvicted')?.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLElement
      document.getElementById('householdConvictionExplanationRow')!.style.display =
        target.getAttribute('value') === 'yes' ? '' : 'none'
    })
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

    const convictedValue = getRadioValue('hasBeenConvicted')
    const householdConvictedValue = getRadioValue('hasHouseholdMemberConvicted')
    const affirmationCheckbox = document.getElementById('affirmationChecked') as HTMLElement | null

    return {
      swornLastName: getValue('swornLastName'),
      swornFirstName: getValue('swornFirstName'),
      swornMiddleName: getValue('swornMiddleName'),
      maidenNameOrAlias: getValue('maidenNameOrAlias'),
      mailingAddress: getValue('mailingAddress'),
      mailingCity: getValue('mailingCity'),
      mailingState: getValue('mailingState'),
      mailingZipCode: getValue('mailingZipCode'),
      hasBeenConvicted: convictedValue === 'yes' ? true : convictedValue === 'no' ? false : null,
      convictionExplanation: getValue('convictionExplanation'),
      hasHouseholdMemberConvicted: householdConvictedValue === 'yes' ? true : householdConvictedValue === 'no' ? false : null,
      householdConvictionExplanation: getValue('householdConvictionExplanation'),
      affirmationChecked: affirmationCheckbox?.hasAttribute('checked') || false,
      signatureDate: getValue('signatureDate'),
    }
  },

  validate(formState: FormState): ValidationError[] {
    const data = this.collectData ? this.collectData() : formState

    const errors = collectErrors(
      validateRequired(data.swornLastName, 'swornLastName', 'Last name'),
      validateRequired(data.swornFirstName, 'swornFirstName', 'First name'),
      validateRequired(data.mailingAddress, 'mailingAddress', 'Mailing address'),
      validateRequired(data.mailingCity, 'mailingCity', 'City'),
      validateRequired(data.mailingState, 'mailingState', 'State'),
      validateRequired(data.mailingZipCode, 'mailingZipCode', 'ZIP code'),
      validateZipCode(data.mailingZipCode || '', 'mailingZipCode', 'ZIP code'),
      validateRequired(data.signatureDate, 'signatureDate', 'Date'),
    )

    if (data.hasBeenConvicted === null) {
      errors.push({ fieldId: 'hasBeenConvicted', message: 'Please answer the criminal conviction question' })
    }

    if (data.hasHouseholdMemberConvicted === null) {
      errors.push({ fieldId: 'hasHouseholdMemberConvicted', message: 'Please answer the household member conviction question' })
    }

    if (!data.affirmationChecked) {
      errors.push({ fieldId: 'affirmationChecked', message: 'You must affirm that the information is true and complete' })
    }

    return errors
  },

  renderConfirmation(formState: FormState): string {
    return `
      <h3>Applicant Identification</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Name</span>
        <span class="confirmation-field-value">${formState.swornLastName}, ${formState.swornFirstName} ${formState.swornMiddleName || ''}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Maiden Name/Alias</span>
        <span class="confirmation-field-value">${formState.maidenNameOrAlias || 'None'}</span>
      </div>

      <h3>Mailing Address</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Address</span>
        <span class="confirmation-field-value">
          ${formState.mailingAddress}<br>
          ${formState.mailingCity}, ${formState.mailingState} ${formState.mailingZipCode}
        </span>
      </div>

      <h3>Criminal History</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Applicant convicted</span>
        <span class="confirmation-field-value">${formState.hasBeenConvicted === true ? `Yes - ${formState.convictionExplanation}` : formState.hasBeenConvicted === false ? 'No' : 'Not answered'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Household member convicted</span>
        <span class="confirmation-field-value">${formState.hasHouseholdMemberConvicted === true ? `Yes - ${formState.householdConvictionExplanation}` : formState.hasHouseholdMemberConvicted === false ? 'No' : 'Not answered'}</span>
      </div>

      <h3>Affirmation</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Affirmed</span>
        <span class="confirmation-field-value">${formState.affirmationChecked ? 'Yes' : 'No'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Date</span>
        <span class="confirmation-field-value">${formState.signatureDate}</span>
      </div>
    `
  },
}
