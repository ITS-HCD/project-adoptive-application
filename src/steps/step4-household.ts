import type { StepConfig, ValidationError } from './index'
import type { FormState } from '../utils/formState'
import type { HouseholdMember, ChildOutsideHousehold, AdultChildOutsideHousehold, BoarderRenter, PetAnimal } from '../types/form'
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

function renderHouseholdMemberItem(member: HouseholdMember, index: number): string {
  return `
    <div class="repeatable-item" data-item-id="${member.id}">
      <div class="repeatable-item-header">
        <span class="repeatable-item-number">Household Member ${index + 1}</span>
        <nys-button
          type="button"
          class="remove-item-btn"
          data-section="householdMembers"
          data-item-id="${member.id}"
          label="Remove"
          variant="ghost"
          size="sm"
          prefixIcon="close"
        ></nys-button>
      </div>
      <div class="form-row">
        <nys-textinput
          name="hm_fullName_${member.id}"
          label="Full Name"
          value="${member.fullName || ''}"
          required
        ></nys-textinput>
        <nys-datepicker
          name="hm_dateOfBirth_${member.id}"
          label="Date of Birth"
          value="${member.dateOfBirth || ''}"
          required
        ></nys-datepicker>
        <nys-textinput
          name="hm_relationship_${member.id}"
          label="Relationship to Applicant"
          value="${member.relationship || ''}"
          required
        ></nys-textinput>
      </div>
    </div>
  `
}

function renderChildItem(child: ChildOutsideHousehold, index: number): string {
  return `
    <div class="repeatable-item" data-item-id="${child.id}">
      <div class="repeatable-item-header">
        <span class="repeatable-item-number">Child ${index + 1}</span>
        <nys-button
          type="button"
          class="remove-item-btn"
          data-section="childrenOutsideHousehold"
          data-item-id="${child.id}"
          label="Remove"
          variant="ghost"
          size="sm"
          prefixIcon="close"
        ></nys-button>
      </div>
      <div class="form-row">
        <nys-textinput
          name="coh_fullName_${child.id}"
          label="Full Name"
          value="${child.fullName || ''}"
        ></nys-textinput>
        <nys-datepicker
          name="coh_dateOfBirth_${child.id}"
          label="Date of Birth"
          value="${child.dateOfBirth || ''}"
        ></nys-datepicker>
      </div>
      <div class="form-row">
        <nys-textinput
          name="coh_address_${child.id}"
          label="Address"
          value="${child.address || ''}"
        ></nys-textinput>
        <nys-textinput
          name="coh_relationship_${child.id}"
          label="Relationship"
          value="${child.relationship || ''}"
        ></nys-textinput>
      </div>
    </div>
  `
}

function renderAdultChildItem(child: AdultChildOutsideHousehold, index: number): string {
  return `
    <div class="repeatable-item" data-item-id="${child.id}">
      <div class="repeatable-item-header">
        <span class="repeatable-item-number">Adult Child ${index + 1}</span>
        <nys-button
          type="button"
          class="remove-item-btn"
          data-section="adultChildrenOutsideHousehold"
          data-item-id="${child.id}"
          label="Remove"
          variant="ghost"
          size="sm"
          prefixIcon="close"
        ></nys-button>
      </div>
      <div class="form-row">
        <nys-textinput
          name="acoh_fullName_${child.id}"
          label="Full Name"
          value="${child.fullName || ''}"
        ></nys-textinput>
        <nys-datepicker
          name="acoh_dateOfBirth_${child.id}"
          label="Date of Birth"
          value="${child.dateOfBirth || ''}"
        ></nys-datepicker>
      </div>
      <div class="form-row">
        <nys-textinput
          name="acoh_address_${child.id}"
          label="Address"
          value="${child.address || ''}"
        ></nys-textinput>
        <nys-textinput
          name="acoh_relationship_${child.id}"
          label="Relationship"
          value="${child.relationship || ''}"
        ></nys-textinput>
      </div>
    </div>
  `
}

function renderBoarderItem(boarder: BoarderRenter, index: number): string {
  return `
    <div class="repeatable-item" data-item-id="${boarder.id}">
      <div class="repeatable-item-header">
        <span class="repeatable-item-number">Boarder/Renter ${index + 1}</span>
        <nys-button
          type="button"
          class="remove-item-btn"
          data-section="boardersRenters"
          data-item-id="${boarder.id}"
          label="Remove"
          variant="ghost"
          size="sm"
          prefixIcon="close"
        ></nys-button>
      </div>
      <div class="form-row">
        <nys-textinput
          name="br_fullName_${boarder.id}"
          label="Full Name"
          value="${boarder.fullName || ''}"
        ></nys-textinput>
        <nys-datepicker
          name="br_dateOfBirth_${boarder.id}"
          label="Date of Birth"
          value="${boarder.dateOfBirth || ''}"
        ></nys-datepicker>
        <nys-textinput
          name="br_relationship_${boarder.id}"
          label="Relationship to Applicant"
          value="${boarder.relationship || ''}"
        ></nys-textinput>
      </div>
    </div>
  `
}

function renderPetItem(pet: PetAnimal, index: number): string {
  return `
    <div class="repeatable-item" data-item-id="${pet.id}">
      <div class="repeatable-item-header">
        <span class="repeatable-item-number">Pet/Animal ${index + 1}</span>
        <nys-button
          type="button"
          class="remove-item-btn"
          data-section="pets"
          data-item-id="${pet.id}"
          label="Remove"
          variant="ghost"
          size="sm"
          prefixIcon="close"
        ></nys-button>
      </div>
      <div class="form-row">
        <nys-textinput
          name="pet_type_${pet.id}"
          label="Type (per local ordinance)"
          value="${pet.type || ''}"
          placeholder="e.g., Dog, Cat"
        ></nys-textinput>
        <nys-radiogroup
          name="pet_vaccinated_${pet.id}"
          label="Vaccinated?"
        >
          <nys-radiobutton
            name="pet_vaccinated_${pet.id}"
            value="no"
            label="No"
            ${pet.vaccinated === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="pet_vaccinated_${pet.id}"
            value="yes"
            label="Yes"
            ${pet.vaccinated === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>
        <nys-radiogroup
          name="pet_licensed_${pet.id}"
          label="Licensed?"
        >
          <nys-radiobutton
            name="pet_licensed_${pet.id}"
            value="no"
            label="No"
            ${pet.licensed === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="pet_licensed_${pet.id}"
            value="yes"
            label="Yes"
            ${pet.licensed === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>
      </div>
    </div>
  `
}

// Store current items for re-rendering
let currentState: Partial<FormState> = {}

function rerender(): void {
  const container = document.getElementById('step-content')
  if (container) {
    step4Config.render(container, currentState as FormState)
    // Note: attachAllListeners() is called via setTimeout in render()
  }
}

function attachAllListeners(): void {
  // Add buttons
  document.querySelectorAll('.add-item-btn').forEach(btn => {
    btn.addEventListener('nys-click', (e) => {
      const section = (e.currentTarget as HTMLElement).getAttribute('data-section')
      if (section) addItem(section)
    })
  })

  // Remove buttons
  document.querySelectorAll('.remove-item-btn').forEach(btn => {
    btn.addEventListener('nys-click', (e) => {
      const section = (e.currentTarget as HTMLElement).getAttribute('data-section')
      const itemId = (e.currentTarget as HTMLElement).getAttribute('data-item-id')
      if (section && itemId) removeItem(section, itemId)
    })
  })

  // Conditional fields for foster/pre-adoptive questions
  const fosterRadio = document.getElementById('hasFosterChildrenAwaitingAdoption')
  const fosterExplanation = document.getElementById('fosterExplanationRow')
  if (fosterRadio && fosterExplanation) {
    fosterRadio.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLElement
      fosterExplanation.style.display = target.getAttribute('value') === 'yes' ? '' : 'none'
    })
  }

  const preAdoptiveRadio = document.getElementById('hasPreAdoptiveChildren')
  const preAdoptiveExplanation = document.getElementById('preAdoptiveExplanationRow')
  if (preAdoptiveRadio && preAdoptiveExplanation) {
    preAdoptiveRadio.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLElement
      preAdoptiveExplanation.style.display = target.getAttribute('value') === 'yes' ? '' : 'none'
    })
  }
}

function addItem(section: string): void {
  collectCurrentData()

  // Check if last item is complete before adding new one
  const lastItem = (arr: { fullName?: string; type?: string }[]) => arr[arr.length - 1]

  switch (section) {
    case 'householdMembers': {
      const last = lastItem(currentState.householdMembers || []) as HouseholdMember | undefined
      if (last && !last.fullName) return
      break
    }
    case 'childrenOutsideHousehold': {
      const last = lastItem(currentState.childrenOutsideHousehold || []) as ChildOutsideHousehold | undefined
      if (last && !last.fullName) return
      break
    }
    case 'adultChildrenOutsideHousehold': {
      const last = lastItem(currentState.adultChildrenOutsideHousehold || []) as AdultChildOutsideHousehold | undefined
      if (last && !last.fullName) return
      break
    }
    case 'boardersRenters': {
      const last = lastItem(currentState.boardersRenters || []) as BoarderRenter | undefined
      if (last && !last.fullName) return
      break
    }
    case 'pets': {
      const last = lastItem(currentState.pets || []) as PetAnimal | undefined
      if (last && !last.type) return
      break
    }
  }

  const id = generateId()

  switch (section) {
    case 'householdMembers':
      currentState.householdMembers = [...(currentState.householdMembers || []), { id, fullName: '', dateOfBirth: '', relationship: '' }]
      break
    case 'childrenOutsideHousehold':
      currentState.childrenOutsideHousehold = [...(currentState.childrenOutsideHousehold || []), { id, fullName: '', dateOfBirth: '', address: '', relationship: '' }]
      break
    case 'adultChildrenOutsideHousehold':
      currentState.adultChildrenOutsideHousehold = [...(currentState.adultChildrenOutsideHousehold || []), { id, fullName: '', dateOfBirth: '', address: '', relationship: '' }]
      break
    case 'boardersRenters':
      currentState.boardersRenters = [...(currentState.boardersRenters || []), { id, fullName: '', dateOfBirth: '', relationship: '' }]
      break
    case 'pets':
      currentState.pets = [...(currentState.pets || []), { id, type: '', vaccinated: null, licensed: null }]
      break
  }

  rerender()

  setTimeout(async () => {
    const newItem = document.querySelector(`[data-item-id="${id}"]`)
    const firstInput = newItem?.querySelector('nys-textinput, nys-datepicker, nys-select') as HTMLElement
    if (firstInput) await focusNysInput(firstInput)
  }, 0)
}

function removeItem(section: string, itemId: string): void {
  collectCurrentData()

  switch (section) {
    case 'householdMembers':
      currentState.householdMembers = (currentState.householdMembers || []).filter(m => m.id !== itemId)
      break
    case 'childrenOutsideHousehold':
      currentState.childrenOutsideHousehold = (currentState.childrenOutsideHousehold || []).filter(c => c.id !== itemId)
      break
    case 'adultChildrenOutsideHousehold':
      currentState.adultChildrenOutsideHousehold = (currentState.adultChildrenOutsideHousehold || []).filter(c => c.id !== itemId)
      break
    case 'boardersRenters':
      currentState.boardersRenters = (currentState.boardersRenters || []).filter(b => b.id !== itemId)
      break
    case 'pets':
      currentState.pets = (currentState.pets || []).filter(p => p.id !== itemId)
      break
  }

  rerender()
}

function collectCurrentData(): void {
  const getValue = (name: string): string => {
    const el = document.querySelector(`[name="${name}"]`) as HTMLInputElement | null
    return el?.value || ''
  }

  const getRadioValue = (name: string): string => {
    const checked = document.querySelector(`nys-radiobutton[name="${name}"][checked]`) as HTMLElement | null
    return checked?.getAttribute('value') || ''
  }

  // Collect household members
  currentState.householdMembers = (currentState.householdMembers || []).map(member => ({
    ...member,
    fullName: getValue(`hm_fullName_${member.id}`),
    dateOfBirth: getValue(`hm_dateOfBirth_${member.id}`),
    relationship: getValue(`hm_relationship_${member.id}`),
  }))

  // Collect children outside household
  currentState.childrenOutsideHousehold = (currentState.childrenOutsideHousehold || []).map(child => ({
    ...child,
    fullName: getValue(`coh_fullName_${child.id}`),
    dateOfBirth: getValue(`coh_dateOfBirth_${child.id}`),
    address: getValue(`coh_address_${child.id}`),
    relationship: getValue(`coh_relationship_${child.id}`),
  }))

  // Collect adult children outside household
  currentState.adultChildrenOutsideHousehold = (currentState.adultChildrenOutsideHousehold || []).map(child => ({
    ...child,
    fullName: getValue(`acoh_fullName_${child.id}`),
    dateOfBirth: getValue(`acoh_dateOfBirth_${child.id}`),
    address: getValue(`acoh_address_${child.id}`),
    relationship: getValue(`acoh_relationship_${child.id}`),
  }))

  // Collect boarders/renters
  currentState.boardersRenters = (currentState.boardersRenters || []).map(boarder => ({
    ...boarder,
    fullName: getValue(`br_fullName_${boarder.id}`),
    dateOfBirth: getValue(`br_dateOfBirth_${boarder.id}`),
    relationship: getValue(`br_relationship_${boarder.id}`),
  }))

  // Collect pets
  currentState.pets = (currentState.pets || []).map(pet => {
    const vaccinated = getRadioValue(`pet_vaccinated_${pet.id}`)
    const licensed = getRadioValue(`pet_licensed_${pet.id}`)
    return {
      ...pet,
      type: getValue(`pet_type_${pet.id}`),
      vaccinated: vaccinated === 'yes' ? true : vaccinated === 'no' ? false : null,
      licensed: licensed === 'yes' ? true : licensed === 'no' ? false : null,
    }
  })

  // Collect foster/pre-adoptive questions
  const fosterValue = getRadioValue('hasFosterChildrenAwaitingAdoption')
  currentState.hasFosterChildrenAwaitingAdoption = fosterValue === 'yes' ? true : fosterValue === 'no' ? false : null
  currentState.fosterChildrenExplanation = getValue('fosterChildrenExplanation')

  const preAdoptiveValue = getRadioValue('hasPreAdoptiveChildren')
  currentState.hasPreAdoptiveChildren = preAdoptiveValue === 'yes' ? true : preAdoptiveValue === 'no' ? false : null
  currentState.preAdoptiveChildrenExplanation = getValue('preAdoptiveChildrenExplanation')
}

export const step4Config: StepConfig = {
  label: 'Household',
  title: 'Household Information',

  render(container: HTMLElement, formState: FormState): void {
    currentState = { ...formState }

    const householdMembers = formState.householdMembers || []
    const childrenOutside = formState.childrenOutsideHousehold || []
    const adultChildrenOutside = formState.adultChildrenOutsideHousehold || []
    const boardersRenters = formState.boardersRenters || []
    const pets = formState.pets || []

    container.innerHTML = `
      <!-- Household Members -->
      <div class="form-section">
        <h2 class="form-section-title">Household Members</h2>
        <p>List all people currently living in your household.</p>

        <div id="householdMembers-items">
          ${householdMembers.length === 0
            ? '<p class="repeatable-empty">No household members added yet.</p>'
            : householdMembers.map((m, i) => renderHouseholdMemberItem(m, i)).join('')
          }
        </div>

        <nys-button
          type="button"
          class="add-item-btn"
          data-section="householdMembers"
          label="Add Household Member"
          variant="outline"
          size="sm"
          prefixIcon="add"
        ></nys-button>
      </div>

      <!-- Foster Care Questions -->
      <div class="form-section">
        <nys-radiogroup
          id="hasFosterChildrenAwaitingAdoption"
          name="hasFosterChildrenAwaitingAdoption"
          label="Are any members of your household children in foster care awaiting adoption?"
          optional
        >
          <nys-radiobutton
            name="hasFosterChildrenAwaitingAdoption"
            value="no"
            label="No"
            ${formState.hasFosterChildrenAwaitingAdoption === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="hasFosterChildrenAwaitingAdoption"
            value="yes"
            label="Yes"
            ${formState.hasFosterChildrenAwaitingAdoption === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="fosterExplanationRow" class="form-row" ${formState.hasFosterChildrenAwaitingAdoption !== true ? 'style="display: none;"' : ''}>
          <nys-textarea
            id="fosterChildrenExplanation"
            name="fosterChildrenExplanation"
            label="Please explain"
            value="${formState.fosterChildrenExplanation || ''}"
          ></nys-textarea>
        </div>
      </div>

      <!-- Pre-Adoptive Children -->
      <div class="form-section">
        <nys-radiogroup
          id="hasPreAdoptiveChildren"
          name="hasPreAdoptiveChildren"
          label="Are any members of your household pre-adoptive children waiting for adoption finalization?"
          description="Applicable for children surrendered directly to a voluntary authorized agency"
          optional
        >
          <nys-radiobutton
            name="hasPreAdoptiveChildren"
            value="no"
            label="No"
            ${formState.hasPreAdoptiveChildren === false ? 'checked' : ''}
          ></nys-radiobutton>
          <nys-radiobutton
            name="hasPreAdoptiveChildren"
            value="yes"
            label="Yes"
            ${formState.hasPreAdoptiveChildren === true ? 'checked' : ''}
          ></nys-radiobutton>
        </nys-radiogroup>

        <div id="preAdoptiveExplanationRow" class="form-row" ${formState.hasPreAdoptiveChildren !== true ? 'style="display: none;"' : ''}>
          <nys-textarea
            id="preAdoptiveChildrenExplanation"
            name="preAdoptiveChildrenExplanation"
            label="Please explain"
            value="${formState.preAdoptiveChildrenExplanation || ''}"
          ></nys-textarea>
        </div>
      </div>

      <!-- Children Outside Household -->
      <div class="form-section">
        <h2 class="form-section-title">Other Children (Under 18) Outside the Household</h2>

        <div id="childrenOutsideHousehold-items">
          ${childrenOutside.length === 0
            ? '<p class="repeatable-empty">No children outside household added.</p>'
            : childrenOutside.map((c, i) => renderChildItem(c, i)).join('')
          }
        </div>

        <nys-button
          type="button"
          class="add-item-btn"
          data-section="childrenOutsideHousehold"
          label="Add Child"
          variant="outline"
          size="sm"
          prefixIcon="add"
        ></nys-button>
      </div>

      <!-- Adult Children Outside Household -->
      <div class="form-section">
        <h2 class="form-section-title">Adult Children Outside the Household</h2>

        <div id="adultChildrenOutsideHousehold-items">
          ${adultChildrenOutside.length === 0
            ? '<p class="repeatable-empty">No adult children outside household added.</p>'
            : adultChildrenOutside.map((c, i) => renderAdultChildItem(c, i)).join('')
          }
        </div>

        <nys-button
          type="button"
          class="add-item-btn"
          data-section="adultChildrenOutsideHousehold"
          label="Add Adult Child"
          variant="outline"
          size="sm"
          prefixIcon="add"
        ></nys-button>
      </div>

      <!-- Boarders/Renters -->
      <div class="form-section">
        <h2 class="form-section-title">Boarders/Renters</h2>

        <div id="boardersRenters-items">
          ${boardersRenters.length === 0
            ? '<p class="repeatable-empty">No boarders or renters added.</p>'
            : boardersRenters.map((b, i) => renderBoarderItem(b, i)).join('')
          }
        </div>

        <nys-button
          type="button"
          class="add-item-btn"
          data-section="boardersRenters"
          label="Add Boarder/Renter"
          variant="outline"
          size="sm"
          prefixIcon="add"
        ></nys-button>
      </div>

      <!-- Pets/Animals -->
      <div class="form-section">
        <h2 class="form-section-title">Pets/Other Animals</h2>

        <div id="pets-items">
          ${pets.length === 0
            ? '<p class="repeatable-empty">No pets or animals added.</p>'
            : pets.map((p, i) => renderPetItem(p, i)).join('')
          }
        </div>

        <nys-button
          type="button"
          class="add-item-btn"
          data-section="pets"
          label="Add Pet/Animal"
          variant="outline"
          size="sm"
          prefixIcon="add"
        ></nys-button>
      </div>
    `

    // Attach event listeners after render
    setTimeout(() => attachAllListeners(), 0)
  },

  collectData(): Partial<FormState> {
    collectCurrentData()
    return { ...currentState }
  },

  validate(_formState: FormState): ValidationError[] {
    // No required fields in this step
    return []
  },

  renderConfirmation(formState: FormState): string {
    const householdMembers = formState.householdMembers || []
    const childrenOutside = formState.childrenOutsideHousehold || []
    const adultChildrenOutside = formState.adultChildrenOutsideHousehold || []
    const boardersRenters = formState.boardersRenters || []
    const pets = formState.pets || []

    let html = '<h3>Household Members</h3>'
    if (householdMembers.length === 0) {
      html += '<p>None</p>'
    } else {
      householdMembers.forEach((m, i) => {
        html += `
          <div class="confirmation-field">
            <span class="confirmation-field-label">Member ${i + 1}</span>
            <span class="confirmation-field-value">${m.fullName} (${m.relationship}) - DOB: ${m.dateOfBirth}</span>
          </div>
        `
      })
    }

    html += '<h3>Foster Care Status</h3>'
    html += `
      <div class="confirmation-field">
        <span class="confirmation-field-label">Children in foster care awaiting adoption</span>
        <span class="confirmation-field-value">${formState.hasFosterChildrenAwaitingAdoption === true ? `Yes - ${formState.fosterChildrenExplanation}` : formState.hasFosterChildrenAwaitingAdoption === false ? 'No' : 'Not answered'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Pre-adoptive children</span>
        <span class="confirmation-field-value">${formState.hasPreAdoptiveChildren === true ? `Yes - ${formState.preAdoptiveChildrenExplanation}` : formState.hasPreAdoptiveChildren === false ? 'No' : 'Not answered'}</span>
      </div>
    `

    html += '<h3>Other Children (Under 18) Outside Household</h3>'
    if (childrenOutside.length === 0) {
      html += '<p>None</p>'
    } else {
      childrenOutside.forEach((c, i) => {
        html += `
          <div class="confirmation-field">
            <span class="confirmation-field-label">Child ${i + 1}</span>
            <span class="confirmation-field-value">${c.fullName} (${c.relationship}) - ${c.address}</span>
          </div>
        `
      })
    }

    html += '<h3>Adult Children Outside Household</h3>'
    if (adultChildrenOutside.length === 0) {
      html += '<p>None</p>'
    } else {
      adultChildrenOutside.forEach((c, i) => {
        html += `
          <div class="confirmation-field">
            <span class="confirmation-field-label">Adult Child ${i + 1}</span>
            <span class="confirmation-field-value">${c.fullName} (${c.relationship}) - ${c.address}</span>
          </div>
        `
      })
    }

    html += '<h3>Boarders/Renters</h3>'
    if (boardersRenters.length === 0) {
      html += '<p>None</p>'
    } else {
      boardersRenters.forEach((b, i) => {
        html += `
          <div class="confirmation-field">
            <span class="confirmation-field-label">Boarder/Renter ${i + 1}</span>
            <span class="confirmation-field-value">${b.fullName} (${b.relationship})</span>
          </div>
        `
      })
    }

    html += '<h3>Pets/Animals</h3>'
    if (pets.length === 0) {
      html += '<p>None</p>'
    } else {
      pets.forEach((p, i) => {
        html += `
          <div class="confirmation-field">
            <span class="confirmation-field-label">Pet ${i + 1}</span>
            <span class="confirmation-field-value">${p.type} - Vaccinated: ${p.vaccinated === true ? 'Yes' : p.vaccinated === false ? 'No' : 'N/A'}, Licensed: ${p.licensed === true ? 'Yes' : p.licensed === false ? 'No' : 'N/A'}</span>
          </div>
        `
      })
    }

    return html
  },
}
