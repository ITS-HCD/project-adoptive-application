import type { StepConfig, ValidationError } from './index'
import type { FormState } from '../utils/formState'
import { validateRequired, validateEmail, validatePhone, collectErrors } from '../utils/validation'

export const step1Config: StepConfig = {
  label: 'Personal Info',
  title: 'Application Type & Personal Information',

  render(container: HTMLElement, formState: FormState): void {
    container.innerHTML = `
      <!-- Application Type -->
      <div class="form-section">
        <h2 class="form-section-title">Application Type</h2>
        <nys-radiogroup
          id="applicationType"
          name="applicationType"
          label="What type of application are you submitting?"
          required
        >
          <nys-radiobutton
            name="applicationType"
            value="foster_only"
            label="Foster Care Only"
            ${formState.applicationType === 'foster_only' ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="applicationType"
            value="foster_and_adoption"
            label="Foster Care and Adoption"
            ${formState.applicationType === 'foster_and_adoption' ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>
      </div>

      <!-- Personal Information -->
      <div class="form-section">
        <h2 class="form-section-title">Personal Information</h2>

        <div class="form-row">
          <nys-textinput
            id="lastName"
            name="lastName"
            label="Last Name"
            value="${formState.lastName || ''}"
            required
          ></nys-textinput>

          <nys-textinput
            id="firstName"
            name="firstName"
            label="First Name"
            value="${formState.firstName || ''}"
            required
          ></nys-textinput>

          <nys-textinput
            id="middleInitial"
            name="middleInitial"
            label="Middle Initial"
            value="${formState.middleInitial || ''}"
            maxlength="1"
            width="sm"
            optional
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-datepicker
            id="dateOfBirth"
            name="dateOfBirth"
            label="Date of Birth"
            value="${formState.dateOfBirth || ''}"
            required
          ></nys-datepicker>
        </div>
      </div>

      <!-- Contact Information -->
      <div class="form-section">
        <h2 class="form-section-title">Contact Information</h2>

        <div class="form-row">
          <nys-textinput
            id="homePhone"
            name="homePhone"
            label="Home Phone"
            type="tel"
            value="${formState.homePhone || ''}"
            optional
          ></nys-textinput>

          <nys-textinput
            id="cellPhone"
            name="cellPhone"
            label="Cell Phone"
            type="tel"
            value="${formState.cellPhone || ''}"
            required
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="email"
            name="email"
            label="Email Address"
            type="email"
            value="${formState.email || ''}"
            required
          ></nys-textinput>
        </div>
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
      applicationType: getRadioValue('applicationType') as FormState['applicationType'],
      lastName: getValue('lastName'),
      firstName: getValue('firstName'),
      middleInitial: getValue('middleInitial'),
      dateOfBirth: getValue('dateOfBirth'),
      homePhone: getValue('homePhone'),
      cellPhone: getValue('cellPhone'),
      email: getValue('email'),
    }
  },

  validate(formState: FormState): ValidationError[] {
    // Collect current values from the form
    const data = this.collectData ? this.collectData() : formState

    return collectErrors(
      validateRequired(data.applicationType, 'applicationType', 'Application type'),
      validateRequired(data.lastName, 'lastName', 'Last name'),
      validateRequired(data.firstName, 'firstName', 'First name'),
      validateRequired(data.dateOfBirth, 'dateOfBirth', 'Date of birth'),
      validateRequired(data.cellPhone, 'cellPhone', 'Cell phone'),
      validatePhone(data.cellPhone || '', 'cellPhone', 'Cell phone'),
      data.homePhone ? validatePhone(data.homePhone, 'homePhone', 'Home phone') : null,
      validateRequired(data.email, 'email', 'Email address'),
      validateEmail(data.email || '', 'email', 'Email address'),
    )
  },

  renderConfirmation(formState: FormState): string {
    const applicationTypeLabel = formState.applicationType === 'foster_only'
      ? 'Foster Care Only'
      : formState.applicationType === 'foster_and_adoption'
        ? 'Foster Care and Adoption'
        : 'Not specified'

    return `
      <div class="confirmation-field">
        <span class="confirmation-field-label">Application Type</span>
        <span class="confirmation-field-value">${applicationTypeLabel}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Full Name</span>
        <span class="confirmation-field-value">${formState.lastName || ''}, ${formState.firstName || ''} ${formState.middleInitial || ''}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Date of Birth</span>
        <span class="confirmation-field-value">${formState.dateOfBirth || ''}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Home Phone</span>
        <span class="confirmation-field-value">${formState.homePhone || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Cell Phone</span>
        <span class="confirmation-field-value">${formState.cellPhone || ''}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Email</span>
        <span class="confirmation-field-value">${formState.email || ''}</span>
      </div>
    `
  },
}
