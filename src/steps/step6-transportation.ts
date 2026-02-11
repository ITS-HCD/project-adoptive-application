import type { StepConfig, ValidationError } from './index'
import type { FormState } from '../utils/formState'
import type { Reference } from '../types/form'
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

function renderReferenceItem(ref: Reference, index: number, type: 'work' | 'personal'): string {
  const prefix = type === 'work' ? 'wr' : 'pr'
  const label = type === 'work' ? 'Work Reference' : 'Personal Reference'

  return `
    <div class="repeatable-item" data-item-id="${ref.id}">
      <div class="repeatable-item-header">
        <span class="repeatable-item-number">${label} ${index + 1}</span>
        <nys-button
          type="button"
          class="remove-ref-btn"
          data-section="${type}References"
          data-item-id="${ref.id}"
          label="Remove"
          variant="ghost"
          size="sm"
          prefixIcon="close"
        ></nys-button>
      </div>
      <div class="form-row">
        <nys-textinput
          name="${prefix}_name_${ref.id}"
          label="Name"
          value="${ref.name || ''}"
          required
        ></nys-textinput>
      </div>
      <div class="form-row">
        <nys-textinput
          name="${prefix}_address_${ref.id}"
          label="Address"
          value="${ref.address || ''}"
        ></nys-textinput>
        <nys-textinput
          name="${prefix}_phoneEmail_${ref.id}"
          label="Phone/Email"
          value="${ref.phoneEmail || ''}"
          required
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

  // Transportation
  const hasCar = getRadioValue('hasCar')
  currentState.hasCar = hasCar === 'yes' ? true : hasCar === 'no' ? false : null

  const hasLicense = getRadioValue('hasDriversLicense')
  currentState.hasDriversLicense = hasLicense === 'yes' ? true : hasLicense === 'no' ? false : null
  currentState.licenseExpiration = getValue('licenseExpiration')

  const hasLicenseProof = getRadioValue('hasValidLicenseProof')
  currentState.hasValidLicenseProof = hasLicenseProof === 'yes' ? true : hasLicenseProof === 'no' ? false : null

  const hasInsuranceProof = getRadioValue('hasValidInsuranceProof')
  currentState.hasValidInsuranceProof = hasInsuranceProof === 'yes' ? true : hasInsuranceProof === 'no' ? false : null

  currentState.transportationPlans = getValue('transportationPlans')

  // Work references
  currentState.workReferences = (currentState.workReferences || []).map(ref => ({
    ...ref,
    name: (document.querySelector(`[name="wr_name_${ref.id}"]`) as HTMLInputElement)?.value || '',
    address: (document.querySelector(`[name="wr_address_${ref.id}"]`) as HTMLInputElement)?.value || '',
    phoneEmail: (document.querySelector(`[name="wr_phoneEmail_${ref.id}"]`) as HTMLInputElement)?.value || '',
  }))

  // Personal references
  currentState.personalReferences = (currentState.personalReferences || []).map(ref => ({
    ...ref,
    name: (document.querySelector(`[name="pr_name_${ref.id}"]`) as HTMLInputElement)?.value || '',
    address: (document.querySelector(`[name="pr_address_${ref.id}"]`) as HTMLInputElement)?.value || '',
    phoneEmail: (document.querySelector(`[name="pr_phoneEmail_${ref.id}"]`) as HTMLInputElement)?.value || '',
  }))
}

function rerender(): void {
  const container = document.getElementById('step-content')
  if (container) {
    step6Config.render(container, currentState as FormState)
    // Note: attachAllListeners() is called via setTimeout in render()
  }
}

function attachAllListeners(): void {
  // Driver's license conditional
  document.getElementById('hasDriversLicense')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    const show = target.getAttribute('value') === 'yes'
    document.getElementById('licenseDetailsSection')!.style.display = show ? '' : 'none'
  })

  // Add work reference
  document.getElementById('addWorkRefBtn')?.addEventListener('nys-click', () => {
    collectCurrentData()
    const refs = currentState.workReferences || []
    const last = refs[refs.length - 1]
    if (last && (!last.name || !last.phoneEmail)) return

    const id = generateId()
    currentState.workReferences = [...refs, { id, name: '', address: '', phoneEmail: '' }]
    rerender()
    setTimeout(async () => {
      const newItem = document.querySelector(`[data-item-id="${id}"]`)
      const firstInput = newItem?.querySelector('nys-textinput, nys-datepicker, nys-select') as HTMLElement
      if (firstInput) await focusNysInput(firstInput)
    }, 0)
  })

  // Add personal reference
  document.getElementById('addPersonalRefBtn')?.addEventListener('nys-click', () => {
    collectCurrentData()
    const refs = currentState.personalReferences || []
    if (refs.length >= 3) return
    const last = refs[refs.length - 1]
    if (last && (!last.name || !last.phoneEmail)) return

    const id = generateId()
    currentState.personalReferences = [...refs, { id, name: '', address: '', phoneEmail: '' }]
    rerender()
    setTimeout(async () => {
      const newItem = document.querySelector(`[data-item-id="${id}"]`)
      const firstInput = newItem?.querySelector('nys-textinput, nys-datepicker, nys-select') as HTMLElement
      if (firstInput) await focusNysInput(firstInput)
    }, 0)
  })

  // Remove reference buttons
  document.querySelectorAll('.remove-ref-btn').forEach(btn => {
    btn.addEventListener('nys-click', (e) => {
      const section = (e.currentTarget as HTMLElement).getAttribute('data-section')
      const itemId = (e.currentTarget as HTMLElement).getAttribute('data-item-id')
      if (section && itemId) {
        collectCurrentData()
        if (section === 'workReferences') {
          currentState.workReferences = (currentState.workReferences || []).filter(r => r.id !== itemId)
        } else {
          currentState.personalReferences = (currentState.personalReferences || []).filter(r => r.id !== itemId)
        }
        rerender()
      }
    })
  })
}

export const step6Config: StepConfig = {
  label: 'Transportation',
  title: 'Transportation & References',

  render(container: HTMLElement, formState: FormState): void {
    currentState = { ...formState }
    const workRefs = formState.workReferences || []
    const personalRefs = formState.personalReferences || []

    container.innerHTML = `
      <!-- Transportation -->
      <div class="form-section">
        <h2 class="form-section-title">Transportation</h2>

        <div class="form-row">
          <nys-radiogroup
            id="hasCar"
            name="hasCar"
            label="Do you have a car?"
            required
          >
            <nys-radiobutton
              name="hasCar"
              value="no"
              label="No"
              ${formState.hasCar === false ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="hasCar"
              value="yes"
              label="Yes"
              ${formState.hasCar === true ? 'checked' : ''}
            ></nys-radiobutton>
          </nys-radiogroup>

          <nys-radiogroup
            id="hasDriversLicense"
            name="hasDriversLicense"
            label="Do you have a driver's license?"
            required
          >
            <nys-radiobutton
              name="hasDriversLicense"
              value="no"
              label="No"
              ${formState.hasDriversLicense === false ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="hasDriversLicense"
              value="yes"
              label="Yes"
              ${formState.hasDriversLicense === true ? 'checked' : ''}
            ></nys-radiobutton>
          </nys-radiogroup>
        </div>

        <div id="licenseDetailsSection" ${formState.hasDriversLicense !== true ? 'style="display: none;"' : ''}>
          <div class="form-row">
            <nys-datepicker
              id="licenseExpiration"
              name="licenseExpiration"
              label="License expiration date"
              value="${formState.licenseExpiration || ''}"
            ></nys-datepicker>
          </div>

          <div class="form-row">
            <nys-radiogroup
              id="hasValidLicenseProof"
              name="hasValidLicenseProof"
              label="Proof of valid license provided?"
            >
              <nys-radiobutton
                name="hasValidLicenseProof"
                value="no"
                label="No"
                ${formState.hasValidLicenseProof === false ? 'checked' : ''}
              ></nys-radiobutton>
              <nys-radiobutton
                name="hasValidLicenseProof"
                value="yes"
                label="Yes"
                ${formState.hasValidLicenseProof === true ? 'checked' : ''}
              ></nys-radiobutton>
            </nys-radiogroup>

            <nys-radiogroup
              id="hasValidInsuranceProof"
              name="hasValidInsuranceProof"
              label="Proof of valid car insurance provided?"
            >
              <nys-radiobutton
                name="hasValidInsuranceProof"
                value="no"
                label="No"
                ${formState.hasValidInsuranceProof === false ? 'checked' : ''}
              ></nys-radiobutton>
              <nys-radiobutton
                name="hasValidInsuranceProof"
                value="yes"
                label="Yes"
                ${formState.hasValidInsuranceProof === true ? 'checked' : ''}
              ></nys-radiobutton>
            </nys-radiogroup>
          </div>
        </div>

        <nys-textarea
          id="transportationPlans"
          name="transportationPlans"
          label="What are your plans for transporting the child in foster care as needed?"
          value="${formState.transportationPlans || ''}"
          required
        ></nys-textarea>
      </div>

      <!-- Work References -->
      <div class="form-section">
        <h2 class="form-section-title">Work References</h2>
        <p>List at least one reference who can verify your work record and qualifications.</p>

        <div id="workReferences-items">
          ${workRefs.length === 0
            ? '<p class="repeatable-empty">No work references added yet.</p>'
            : workRefs.map((r, i) => renderReferenceItem(r, i, 'work')).join('')
          }
        </div>

        <nys-button
          type="button"
          id="addWorkRefBtn"
          label="Add Work Reference"
          variant="outline"
          size="sm"
          prefixIcon="add"
        ></nys-button>
      </div>

      <!-- Personal References -->
      <div class="form-section">
        <h2 class="form-section-title">Personal References</h2>
        <p>List three references, other than relatives, who can serve as personal references.</p>

        <div id="personalReferences-items">
          ${personalRefs.length === 0
            ? '<p class="repeatable-empty">No personal references added yet.</p>'
            : personalRefs.map((r, i) => renderReferenceItem(r, i, 'personal')).join('')
          }
        </div>

        ${personalRefs.length < 3 ? `
          <nys-button
            type="button"
            id="addPersonalRefBtn"
            label="Add Personal Reference"
            variant="outline"
            size="sm"
            prefixIcon="add"
          ></nys-button>
        ` : '<p><em>Maximum of 3 personal references reached.</em></p>'}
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

    if (data.hasCar === null) {
      errors.push({ fieldId: 'hasCar', message: 'Please indicate if you have a car' })
    }
    if (data.hasDriversLicense === null) {
      errors.push({ fieldId: 'hasDriversLicense', message: 'Please indicate if you have a driver\'s license' })
    }
    if (!data.transportationPlans) {
      errors.push({ fieldId: 'transportationPlans', message: 'Transportation plans are required' })
    }

    // At least 1 work reference
    const workRefs = data.workReferences || []
    if (workRefs.length === 0) {
      errors.push({ fieldId: 'addWorkRefBtn', message: 'At least one work reference is required' })
    } else {
      workRefs.forEach((ref, i) => {
        if (!ref.name) {
          errors.push({ fieldId: `wr_name_${ref.id}`, message: `Work reference ${i + 1} name is required` })
        }
        if (!ref.phoneEmail) {
          errors.push({ fieldId: `wr_phoneEmail_${ref.id}`, message: `Work reference ${i + 1} phone/email is required` })
        }
      })
    }

    // Exactly 3 personal references
    const personalRefs = data.personalReferences || []
    if (personalRefs.length < 3) {
      errors.push({ fieldId: 'addPersonalRefBtn', message: 'Three personal references are required' })
    }
    personalRefs.forEach((ref, i) => {
      if (!ref.name) {
        errors.push({ fieldId: `pr_name_${ref.id}`, message: `Personal reference ${i + 1} name is required` })
      }
      if (!ref.phoneEmail) {
        errors.push({ fieldId: `pr_phoneEmail_${ref.id}`, message: `Personal reference ${i + 1} phone/email is required` })
      }
    })

    return errors
  },

  renderConfirmation(formState: FormState): string {
    const workRefs = formState.workReferences || []
    const personalRefs = formState.personalReferences || []

    return `
      <h3>Transportation</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Has car</span>
        <span class="confirmation-field-value">${formState.hasCar === true ? 'Yes' : formState.hasCar === false ? 'No' : 'Not answered'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Has driver's license</span>
        <span class="confirmation-field-value">${formState.hasDriversLicense === true ? `Yes (expires: ${formState.licenseExpiration || 'Not provided'})` : formState.hasDriversLicense === false ? 'No' : 'Not answered'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Transportation plans</span>
        <span class="confirmation-field-value">${formState.transportationPlans || 'Not provided'}</span>
      </div>

      <h3>Work References</h3>
      ${workRefs.length === 0 ? '<p>None</p>' : workRefs.map((r, i) => `
        <div class="confirmation-field">
          <span class="confirmation-field-label">Reference ${i + 1}</span>
          <span class="confirmation-field-value">${r.name} - ${r.phoneEmail}${r.address ? `, ${r.address}` : ''}</span>
        </div>
      `).join('')}

      <h3>Personal References</h3>
      ${personalRefs.length === 0 ? '<p>None</p>' : personalRefs.map((r, i) => `
        <div class="confirmation-field">
          <span class="confirmation-field-label">Reference ${i + 1}</span>
          <span class="confirmation-field-value">${r.name} - ${r.phoneEmail}${r.address ? `, ${r.address}` : ''}</span>
        </div>
      `).join('')}
    `
  },
}
