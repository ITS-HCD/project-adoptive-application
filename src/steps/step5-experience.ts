import type { StepConfig, ValidationError } from './index'
import type { FormState } from '../utils/formState'
import type { ApprovedAgency } from '../types/form'
import { generateId } from '../utils/formState'

/**
 * Focus a NYSDS web component's internal input element.
 * These are LitElement components with shadow DOM, so we need to:
 * 1. Wait for the custom element to be defined
 * 2. Wait for the component to finish rendering (updateComplete)
 * 3. Access the shadow root and find the internal input
 */
async function focusNysInput(element: HTMLElement): Promise<void> {
  // Wait for the custom element to be defined
  const tagName = element.tagName.toLowerCase()
  await customElements.whenDefined(tagName)

  // Wait for LitElement's updateComplete if available
  const litElement = element as HTMLElement & { updateComplete?: Promise<boolean> }
  if (litElement.updateComplete) {
    await litElement.updateComplete
  }

  // Try to find the input inside shadow DOM
  const shadowRoot = element.shadowRoot
  if (shadowRoot) {
    const input = shadowRoot.querySelector('input, textarea, select') as HTMLElement
    if (input) {
      input.focus()
      return
    }
  }

  // Fallback: try regular focus
  element.focus()
}

function renderApprovedAgencyItem(agency: ApprovedAgency, index: number): string {
  return `
    <div class="repeatable-item" data-item-id="${agency.id}">
      <div class="repeatable-item-header">
        <span class="repeatable-item-number">Approved Agency ${index + 1}</span>
        <nys-button
          type="button"
          class="remove-agency-btn"
          data-item-id="${agency.id}"
          label="Remove"
          variant="ghost"
          size="sm"
          prefixIcon="close"
        ></nys-button>
      </div>
      <div class="form-row">
        <nys-datepicker
          name="agency_date_${agency.id}"
          label="Approved Date"
          value="${agency.approvedDate || ''}"
        ></nys-datepicker>
        <nys-textinput
          name="agency_name_${agency.id}"
          label="Approved Agency"
          value="${agency.agencyName || ''}"
        ></nys-textinput>
        <nys-textinput
          name="agency_contact_${agency.id}"
          label="Contact Information"
          value="${agency.contactInfo || ''}"
        ></nys-textinput>
      </div>
    </div>
  `
}

let currentState: Partial<FormState> = {}

function collectCurrentData(): void {
  const getValue = (id: string): string => {
    const el = document.getElementById(id) as HTMLInputElement | null
    return el?.value || ''
  }

  const getRadioValue = (name: string): string => {
    const checked = document.querySelector(`nys-radiobutton[name="${name}"][checked]`) as HTMLElement | null
    return checked?.getAttribute('value') || ''
  }

  // Previous application
  const previouslyApplied = getRadioValue('hasPreviouslyApplied')
  currentState.hasPreviouslyApplied = previouslyApplied === 'yes' ? true : previouslyApplied === 'no' ? false : null
  currentState.previousAgency = getValue('previousAgency')
  currentState.applicationResult = getRadioValue('applicationResult') as FormState['applicationResult']
  currentState.denialReason = getValue('denialReason')

  // Certification revoked
  const revoked = getRadioValue('hasCertificationRevoked')
  currentState.hasCertificationRevoked = revoked === 'yes' ? true : revoked === 'no' ? false : null
  currentState.revocationReason = getValue('revocationReason')

  // Currently approved
  const approved = getRadioValue('isCurrentlyApprovedAdoptive')
  currentState.isCurrentlyApprovedAdoptive = approved === 'yes' ? true : approved === 'no' ? false : null

  // Approved agencies
  currentState.approvedAgencies = (currentState.approvedAgencies || []).map(agency => ({
    ...agency,
    approvedDate: (document.querySelector(`[name="agency_date_${agency.id}"]`) as HTMLInputElement)?.value || '',
    agencyName: (document.querySelector(`[name="agency_name_${agency.id}"]`) as HTMLInputElement)?.value || '',
    contactInfo: (document.querySelector(`[name="agency_contact_${agency.id}"]`) as HTMLInputElement)?.value || '',
  }))

  // Supervision plans
  currentState.supervisionPlans = getValue('supervisionPlans')

  // Day care
  const dayCare = getRadioValue('operatesDayCare')
  currentState.operatesDayCare = dayCare === 'yes' ? true : dayCare === 'no' ? false : null
  currentState.dayCareChildrenCount = getValue('dayCareChildrenCount')
  currentState.dayCareHours = getValue('dayCareHours')

  // Family-Type Home
  const familyHome = getRadioValue('operatesFamilyTypeHome')
  currentState.operatesFamilyTypeHome = familyHome === 'yes' ? true : familyHome === 'no' ? false : null

  // Other business
  const otherBusiness = getRadioValue('operatesOtherBusiness')
  currentState.operatesOtherBusiness = otherBusiness === 'yes' ? true : otherBusiness === 'no' ? false : null
  currentState.otherBusinessHours = getValue('otherBusinessHours')

  // Business license
  const license = getRadioValue('hasBusinessLicense')
  currentState.hasBusinessLicense = license === 'yes' ? true : license === 'no' ? false : null
  currentState.businessLicenseHours = getValue('businessLicenseHours')
}

function rerender(): void {
  const container = document.getElementById('step-content')
  if (container) {
    step5Config.render(container, currentState as FormState)
    // Note: attachAllListeners() is called via setTimeout in render()
  }
}

function attachAllListeners(): void {
  // Previous application conditional
  document.getElementById('hasPreviouslyApplied')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    const show = target.getAttribute('value') === 'yes'
    document.getElementById('previousAgencyRow')!.style.display = show ? '' : 'none'
    document.getElementById('applicationResultRow')!.style.display = show ? '' : 'none'
  })

  // Application result conditional
  document.getElementById('applicationResult')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    document.getElementById('denialReasonRow')!.style.display = target.getAttribute('value') === 'denied' ? '' : 'none'
  })

  // Certification revoked conditional
  document.getElementById('hasCertificationRevoked')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    document.getElementById('revocationReasonRow')!.style.display = target.getAttribute('value') === 'yes' ? '' : 'none'
  })

  // Currently approved conditional
  document.getElementById('isCurrentlyApprovedAdoptive')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    document.getElementById('approvedAgenciesSection')!.style.display = target.getAttribute('value') === 'yes' ? '' : 'none'
  })

  // Day care conditional
  document.getElementById('operatesDayCare')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    document.getElementById('dayCareDetailsRow')!.style.display = target.getAttribute('value') === 'yes' ? '' : 'none'
  })

  // Other business conditional
  document.getElementById('operatesOtherBusiness')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    document.getElementById('otherBusinessHoursRow')!.style.display = target.getAttribute('value') === 'yes' ? '' : 'none'
  })

  // Business license conditional
  document.getElementById('hasBusinessLicense')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    document.getElementById('businessLicenseHoursRow')!.style.display = target.getAttribute('value') === 'yes' ? '' : 'none'
  })

  // Add agency button
  document.getElementById('addAgencyBtn')?.addEventListener('nys-click', () => {
    collectCurrentData()
    const agencies = currentState.approvedAgencies || []
    const last = agencies[agencies.length - 1]
    if (last && !last.agencyName) return

    const id = generateId()
    currentState.approvedAgencies = [...agencies, { id, approvedDate: '', agencyName: '', contactInfo: '' }]
    rerender()
    setTimeout(async () => {
      const newItem = document.querySelector(`[data-item-id="${id}"]`)
      const firstInput = newItem?.querySelector('nys-textinput, nys-datepicker, nys-select') as HTMLElement
      if (firstInput) await focusNysInput(firstInput)
    }, 0)
  })

  // Remove agency buttons
  document.querySelectorAll('.remove-agency-btn').forEach(btn => {
    btn.addEventListener('nys-click', (e) => {
      const itemId = (e.currentTarget as HTMLElement).getAttribute('data-item-id')
      if (itemId) {
        collectCurrentData()
        currentState.approvedAgencies = (currentState.approvedAgencies || []).filter(a => a.id !== itemId)
        rerender()
      }
    })
  })
}

export const step5Config: StepConfig = {
  label: 'Experience',
  title: 'Foster/Adoptive Parenting Experience',

  render(container: HTMLElement, formState: FormState): void {
    currentState = { ...formState }
    const agencies = formState.approvedAgencies || []

    container.innerHTML = `
      <!-- Previous Application -->
      <div class="form-section">
        <h2 class="form-section-title">Previous Applications</h2>

        <nys-radiogroup
          id="hasPreviouslyApplied"
          name="hasPreviouslyApplied"
          label="Have you previously applied to be a foster or adoptive parent in this state or another state?"
          required
        >
          <nys-radiobutton
            name="hasPreviouslyApplied"
            value="no"
            label="No"
            ${formState.hasPreviouslyApplied === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="hasPreviouslyApplied"
            value="yes"
            label="Yes"
            ${formState.hasPreviouslyApplied === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="previousAgencyRow" class="form-row" ${formState.hasPreviouslyApplied !== true ? 'style="display: none;"' : ''}>
          <nys-textinput
            id="previousAgency"
            name="previousAgency"
            label="With what agency?"
            value="${formState.previousAgency || ''}"
          ></nys-textinput>
        </div>

        <div id="applicationResultRow" class="form-row" ${formState.hasPreviouslyApplied !== true ? 'style="display: none;"' : ''}>
          <nys-radiogroup
            id="applicationResult"
            name="applicationResult"
            label="Were you accepted or denied?"
          >
            <nys-radiobutton
              name="applicationResult"
              value="accepted"
              label="Accepted"
              ${formState.applicationResult === 'accepted' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="applicationResult"
              value="denied"
              label="Denied"
              ${formState.applicationResult === 'denied' ? 'checked' : ''}
            ></nys-radiobutton>
          </nys-radiogroup>
        </div>

        <div id="denialReasonRow" class="form-row" ${formState.applicationResult !== 'denied' ? 'style="display: none;"' : ''}>
          <nys-textarea
            id="denialReason"
            name="denialReason"
            label="If denied, what was the reason?"
            value="${formState.denialReason || ''}"
          ></nys-textarea>
        </div>
      </div>

      <!-- Certification Revoked -->
      <div class="form-section">
        <nys-radiogroup
          id="hasCertificationRevoked"
          name="hasCertificationRevoked"
          label="Have you had a foster parent certification revoked, suspended, surrendered or lapsed?"
          required
        >
          <nys-radiobutton
            name="hasCertificationRevoked"
            value="no"
            label="No"
            ${formState.hasCertificationRevoked === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="hasCertificationRevoked"
            value="yes"
            label="Yes"
            ${formState.hasCertificationRevoked === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="revocationReasonRow" class="form-row" ${formState.hasCertificationRevoked !== true ? 'style="display: none;"' : ''}>
          <nys-textarea
            id="revocationReason"
            name="revocationReason"
            label="What was the reason?"
            value="${formState.revocationReason || ''}"
          ></nys-textarea>
        </div>
      </div>

      <!-- Currently Approved -->
      <div class="form-section">
        <nys-radiogroup
          id="isCurrentlyApprovedAdoptive"
          name="isCurrentlyApprovedAdoptive"
          label="Are you currently an approved adoptive parent?"
          required
        >
          <nys-radiobutton
            name="isCurrentlyApprovedAdoptive"
            value="no"
            label="No"
            ${formState.isCurrentlyApprovedAdoptive === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="isCurrentlyApprovedAdoptive"
            value="yes"
            label="Yes"
            ${formState.isCurrentlyApprovedAdoptive === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="approvedAgenciesSection" ${formState.isCurrentlyApprovedAdoptive !== true ? 'style="display: none;"' : ''}>
          <p>Please provide approval date and the approving agency name(s) and contact information.</p>

          <div id="approvedAgencies-items">
            ${agencies.length === 0
              ? '<p class="repeatable-empty">No agencies added.</p>'
              : agencies.map((a, i) => renderApprovedAgencyItem(a, i)).join('')
            }
          </div>

          <nys-button
            type="button"
            id="addAgencyBtn"
            label="Add Agency"
            variant="outline"
            size="sm"
            prefixIcon="add"
          ></nys-button>
        </div>
      </div>

      <!-- Supervision Plans -->
      <div class="form-section">
        <h2 class="form-section-title">Child Supervision</h2>

        <nys-textarea
          id="supervisionPlans"
          name="supervisionPlans"
          label="Plans for supervision of child during work hours, after school, summer"
          value="${formState.supervisionPlans || ''}"
          required
        ></nys-textarea>
      </div>

      <!-- Home Business Operations -->
      <div class="form-section">
        <h2 class="form-section-title">Home Business Operations</h2>

        <nys-radiogroup
          id="operatesDayCare"
          name="operatesDayCare"
          label="Do you operate a day care program in your home?"
          required
        >
          <nys-radiobutton
            name="operatesDayCare"
            value="no"
            label="No"
            ${formState.operatesDayCare === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="operatesDayCare"
            value="yes"
            label="Yes"
            ${formState.operatesDayCare === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="dayCareDetailsRow" class="form-row" ${formState.operatesDayCare !== true ? 'style="display: none;"' : ''}>
          <nys-textinput
            id="dayCareChildrenCount"
            name="dayCareChildrenCount"
            label="Number of children"
            value="${formState.dayCareChildrenCount || ''}"
            width="sm"
          ></nys-textinput>
          <nys-textinput
            id="dayCareHours"
            name="dayCareHours"
            label="Hours of operation"
            value="${formState.dayCareHours || ''}"
          ></nys-textinput>
        </div>

        <nys-radiogroup
          id="operatesFamilyTypeHome"
          name="operatesFamilyTypeHome"
          label="Do you operate a Family-Type Home for Adults?"
          required
        >
          <nys-radiobutton
            name="operatesFamilyTypeHome"
            value="no"
            label="No"
            ${formState.operatesFamilyTypeHome === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="operatesFamilyTypeHome"
            value="yes"
            label="Yes"
            ${formState.operatesFamilyTypeHome === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <nys-radiogroup
          id="operatesOtherBusiness"
          name="operatesOtherBusiness"
          label="Do you operate any other business out of your home?"
          required
        >
          <nys-radiobutton
            name="operatesOtherBusiness"
            value="no"
            label="No"
            ${formState.operatesOtherBusiness === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="operatesOtherBusiness"
            value="yes"
            label="Yes"
            ${formState.operatesOtherBusiness === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="otherBusinessHoursRow" class="form-row" ${formState.operatesOtherBusiness !== true ? 'style="display: none;"' : ''}>
          <nys-textinput
            id="otherBusinessHours"
            name="otherBusinessHours"
            label="Hours of operation"
            value="${formState.otherBusinessHours || ''}"
          ></nys-textinput>
        </div>

        <nys-radiogroup
          id="hasBusinessLicense"
          name="hasBusinessLicense"
          label="Do you have a license for any of the businesses in your home?"
          required
        >
          <nys-radiobutton
            name="hasBusinessLicense"
            value="no"
            label="No"
            ${formState.hasBusinessLicense === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="hasBusinessLicense"
            value="yes"
            label="Yes"
            ${formState.hasBusinessLicense === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="businessLicenseHoursRow" class="form-row" ${formState.hasBusinessLicense !== true ? 'style="display: none;"' : ''}>
          <nys-textinput
            id="businessLicenseHours"
            name="businessLicenseHours"
            label="Hours of operation"
            value="${formState.businessLicenseHours || ''}"
          ></nys-textinput>
        </div>
      </div>
    `

    setTimeout(() => attachAllListeners(), 0)
  },

  collectData(): Partial<FormState> {
    collectCurrentData()
    return { ...currentState }
  },

  validate(formState: FormState): ValidationError[] {
    const errors: ValidationError[] = []
    const data = this.collectData ? this.collectData() : formState

    if (data.hasPreviouslyApplied === null) {
      errors.push({ fieldId: 'hasPreviouslyApplied', message: 'Please indicate if you have previously applied' })
    }
    if (data.hasCertificationRevoked === null) {
      errors.push({ fieldId: 'hasCertificationRevoked', message: 'Please indicate if you have had certification revoked' })
    }
    if (data.isCurrentlyApprovedAdoptive === null) {
      errors.push({ fieldId: 'isCurrentlyApprovedAdoptive', message: 'Please indicate if you are currently an approved adoptive parent' })
    }
    if (!data.supervisionPlans) {
      errors.push({ fieldId: 'supervisionPlans', message: 'Supervision plans are required' })
    }
    if (data.operatesDayCare === null) {
      errors.push({ fieldId: 'operatesDayCare', message: 'Please indicate if you operate a day care program' })
    }
    if (data.operatesFamilyTypeHome === null) {
      errors.push({ fieldId: 'operatesFamilyTypeHome', message: 'Please indicate if you operate a Family-Type Home' })
    }
    if (data.operatesOtherBusiness === null) {
      errors.push({ fieldId: 'operatesOtherBusiness', message: 'Please indicate if you operate another business' })
    }
    if (data.hasBusinessLicense === null) {
      errors.push({ fieldId: 'hasBusinessLicense', message: 'Please indicate if you have a business license' })
    }

    return errors
  },

  renderConfirmation(formState: FormState): string {
    const agencies = formState.approvedAgencies || []

    return `
      <h3>Previous Applications</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Previously applied</span>
        <span class="confirmation-field-value">${formState.hasPreviouslyApplied === true ? `Yes - ${formState.previousAgency || 'Agency not specified'}` : formState.hasPreviouslyApplied === false ? 'No' : 'Not answered'}</span>
      </div>
      ${formState.hasPreviouslyApplied ? `
        <div class="confirmation-field">
          <span class="confirmation-field-label">Result</span>
          <span class="confirmation-field-value">${formState.applicationResult === 'accepted' ? 'Accepted' : formState.applicationResult === 'denied' ? `Denied - ${formState.denialReason}` : 'Not specified'}</span>
        </div>
      ` : ''}
      <div class="confirmation-field">
        <span class="confirmation-field-label">Certification revoked/suspended</span>
        <span class="confirmation-field-value">${formState.hasCertificationRevoked === true ? `Yes - ${formState.revocationReason}` : formState.hasCertificationRevoked === false ? 'No' : 'Not answered'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Currently approved adoptive parent</span>
        <span class="confirmation-field-value">${formState.isCurrentlyApprovedAdoptive === true ? 'Yes' : formState.isCurrentlyApprovedAdoptive === false ? 'No' : 'Not answered'}</span>
      </div>
      ${agencies.length > 0 ? `
        <h3>Approved Agencies</h3>
        ${agencies.map((a, i) => `
          <div class="confirmation-field">
            <span class="confirmation-field-label">Agency ${i + 1}</span>
            <span class="confirmation-field-value">${a.agencyName} (${a.approvedDate}) - ${a.contactInfo}</span>
          </div>
        `).join('')}
      ` : ''}

      <h3>Child Supervision</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Supervision plans</span>
        <span class="confirmation-field-value">${formState.supervisionPlans || 'Not provided'}</span>
      </div>

      <h3>Home Business Operations</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Day care program</span>
        <span class="confirmation-field-value">${formState.operatesDayCare === true ? `Yes - ${formState.dayCareChildrenCount} children, ${formState.dayCareHours}` : formState.operatesDayCare === false ? 'No' : 'Not answered'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Family-Type Home</span>
        <span class="confirmation-field-value">${formState.operatesFamilyTypeHome === true ? 'Yes' : formState.operatesFamilyTypeHome === false ? 'No' : 'Not answered'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Other business</span>
        <span class="confirmation-field-value">${formState.operatesOtherBusiness === true ? `Yes - ${formState.otherBusinessHours}` : formState.operatesOtherBusiness === false ? 'No' : 'Not answered'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Business license</span>
        <span class="confirmation-field-value">${formState.hasBusinessLicense === true ? 'Yes' : formState.hasBusinessLicense === false ? 'No' : 'Not answered'}</span>
      </div>
    `
  },
}
