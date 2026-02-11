import type { StepConfig, ValidationError } from './index'
import type { FormState } from '../utils/formState'
import type { EmploymentHistoryEntry, OtherIncomeSource } from '../types/form'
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

function renderEmploymentItem(entry: EmploymentHistoryEntry, index: number): string {
  return `
    <div class="repeatable-item" data-item-id="${entry.id}">
      <div class="repeatable-item-header">
        <span class="repeatable-item-number">Previous Employer ${index + 1}</span>
        <nys-button
          type="button"
          class="remove-employment-btn"
          data-item-id="${entry.id}"
          label="Remove"
          variant="ghost"
          size="sm"
          prefixIcon="close"
        ></nys-button>
      </div>
      <div class="form-row">
        <nys-textinput
          name="emp_employer_${entry.id}"
          label="Employer"
          value="${entry.employer || ''}"
        ></nys-textinput>
      </div>
      <div class="form-row">
        <nys-datepicker
          name="emp_startDate_${entry.id}"
          label="Start Date"
          value="${entry.startDate || ''}"
        ></nys-datepicker>
        <nys-datepicker
          name="emp_endDate_${entry.id}"
          label="End Date"
          value="${entry.endDate || ''}"
        ></nys-datepicker>
      </div>
      <div class="form-row">
        <nys-textinput
          name="emp_position_${entry.id}"
          label="Position"
          value="${entry.position || ''}"
        ></nys-textinput>
        <nys-textinput
          name="emp_hoursPerWeek_${entry.id}"
          label="Hours worked per week"
          value="${entry.hoursPerWeek || ''}"
          width="sm"
        ></nys-textinput>
      </div>
      <div class="form-row">
        <nys-textinput
          name="emp_reasonForLeaving_${entry.id}"
          label="Reason for leaving"
          value="${entry.reasonForLeaving || ''}"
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

  // Employment history
  currentState.employmentHistory = (currentState.employmentHistory || []).map(entry => ({
    ...entry,
    employer: (document.querySelector(`[name="emp_employer_${entry.id}"]`) as HTMLInputElement)?.value || '',
    startDate: (document.querySelector(`[name="emp_startDate_${entry.id}"]`) as HTMLInputElement)?.value || '',
    endDate: (document.querySelector(`[name="emp_endDate_${entry.id}"]`) as HTMLInputElement)?.value || '',
    position: (document.querySelector(`[name="emp_position_${entry.id}"]`) as HTMLInputElement)?.value || '',
    hoursPerWeek: (document.querySelector(`[name="emp_hoursPerWeek_${entry.id}"]`) as HTMLInputElement)?.value || '',
    reasonForLeaving: (document.querySelector(`[name="emp_reasonForLeaving_${entry.id}"]`) as HTMLInputElement)?.value || '',
  }))

  // Education
  currentState.educationLevel = getRadioValue('educationLevel') as FormState['educationLevel']
  currentState.educationOther = getValue('educationOther')

  // Financial
  currentState.incomeFromEmployment = getValue('incomeFromEmployment')

  // Other income sources (checkboxes)
  const otherIncomeSources: OtherIncomeSource[] = []
  const sourceCheckboxes = ['pa', 'ssi', 'ssd', 'disability', 'child_support', 'other'] as const
  sourceCheckboxes.forEach(source => {
    const checkbox = document.querySelector(`nys-checkbox[name="otherIncome_${source}"]`) as HTMLElement | null
    if (checkbox?.hasAttribute('checked')) {
      otherIncomeSources.push(source)
    }
  })
  currentState.otherIncomeSources = otherIncomeSources
  currentState.otherIncomeSpecify = getValue('otherIncomeSpecify')
  currentState.totalMonthlyIncome = getValue('totalMonthlyIncome')

  // Expenses
  currentState.monthlyExpenses = {
    rentMortgage: getValue('expense_rentMortgage'),
    utilities: getValue('expense_utilities'),
    carPayments: getValue('expense_carPayments'),
    carInsurance: getValue('expense_carInsurance'),
    otherInsurance: getValue('expense_otherInsurance'),
    loansDebts: getValue('expense_loansDebts'),
    foodClothing: getValue('expense_foodClothing'),
  }
  currentState.totalMonthlyExpenses = getValue('totalMonthlyExpenses')

  // Adoption-only
  const medicalInsurance = getRadioValue('hasMedicalInsurance')
  currentState.hasMedicalInsurance = medicalInsurance === 'yes' ? true : medicalInsurance === 'no' ? false : null

  const financialStressors = getRadioValue('hasFinancialStressors')
  currentState.hasFinancialStressors = financialStressors === 'yes' ? true : financialStressors === 'no' ? false : null
  currentState.financialStressorsExplanation = getValue('financialStressorsExplanation')
}

function rerender(): void {
  const container = document.getElementById('step-content')
  if (container) {
    step7Config.render(container, currentState as FormState)
    // Note: attachAllListeners() is called via setTimeout in render()
  }
}

function attachAllListeners(): void {
  // Education other conditional
  document.getElementById('educationLevel')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    document.getElementById('educationOtherRow')!.style.display = target.getAttribute('value') === 'other' ? '' : 'none'
  })

  // Other income specify conditional
  const otherIncomeCheckbox = document.querySelector('nys-checkbox[name="otherIncome_other"]')
  if (otherIncomeCheckbox) {
    otherIncomeCheckbox.addEventListener('change', () => {
      document.getElementById('otherIncomeSpecifyRow')!.style.display =
        otherIncomeCheckbox.hasAttribute('checked') ? '' : 'none'
    })
  }

  // Financial stressors conditional
  document.getElementById('hasFinancialStressors')?.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement
    document.getElementById('financialStressorsRow')!.style.display = target.getAttribute('value') === 'yes' ? '' : 'none'
  })

  // Add employment
  document.getElementById('addEmploymentBtn')?.addEventListener('nys-click', () => {
    collectCurrentData()
    const history = currentState.employmentHistory || []
    if (history.length >= 3) return
    const last = history[history.length - 1]
    if (last && !last.employer) return

    const id = generateId()
    currentState.employmentHistory = [...history, {
      id,
      employer: '',
      startDate: '',
      endDate: '',
      position: '',
      hoursPerWeek: '',
      reasonForLeaving: '',
    }]
    rerender()
    setTimeout(async () => {
      const newItem = document.querySelector(`[data-item-id="${id}"]`)
      const firstInput = newItem?.querySelector('nys-textinput, nys-datepicker, nys-select') as HTMLElement
      if (firstInput) await focusNysInput(firstInput)
    }, 0)
  })

  // Remove employment buttons
  document.querySelectorAll('.remove-employment-btn').forEach(btn => {
    btn.addEventListener('nys-click', (e) => {
      const itemId = (e.currentTarget as HTMLElement).getAttribute('data-item-id')
      if (itemId) {
        collectCurrentData()
        currentState.employmentHistory = (currentState.employmentHistory || []).filter(emp => emp.id !== itemId)
        rerender()
      }
    })
  })
}

export const step7Config: StepConfig = {
  label: 'Financial',
  title: 'Employment History, Education & Financial Information',

  render(container: HTMLElement, formState: FormState): void {
    currentState = { ...formState }
    const employmentHistory = formState.employmentHistory || []
    const otherIncomeSources = formState.otherIncomeSources || []
    const expenses = formState.monthlyExpenses || {
      rentMortgage: '',
      utilities: '',
      carPayments: '',
      carInsurance: '',
      otherInsurance: '',
      loansDebts: '',
      foodClothing: '',
    }

    container.innerHTML = `
      <!-- Employment History -->
      <div class="form-section">
        <h2 class="form-section-title">Employment History</h2>
        <p>List up to 3 previous employers.</p>

        <div id="employmentHistory-items">
          ${employmentHistory.length === 0
            ? '<p class="repeatable-empty">No employment history added.</p>'
            : employmentHistory.map((e, i) => renderEmploymentItem(e, i)).join('')
          }
        </div>

        ${employmentHistory.length < 3 ? `
          <nys-button
            type="button"
            id="addEmploymentBtn"
            label="Add Previous Employer"
            variant="outline"
            size="sm"
            prefixIcon="add"
          ></nys-button>
        ` : '<p><em>Maximum of 3 previous employers reached.</em></p>'}
      </div>

      <!-- Education -->
      <div class="form-section">
        <h2 class="form-section-title">Education History</h2>

        <nys-radiogroup
          id="educationLevel"
          name="educationLevel"
          label="Highest education completed"
          required
        >
          <nys-radiobutton name="educationLevel" value="grade_school" label="Grade School" ${formState.educationLevel === 'grade_school' ? 'checked' : ''}></nys-radiobutton>
          <nys-radiobutton name="educationLevel" value="high_school" label="High School" ${formState.educationLevel === 'high_school' ? 'checked' : ''}></nys-radiobutton>
          <nys-radiobutton name="educationLevel" value="ged" label="GED" ${formState.educationLevel === 'ged' ? 'checked' : ''}></nys-radiobutton>
          <nys-radiobutton name="educationLevel" value="associates" label="Associates Degree" ${formState.educationLevel === 'associates' ? 'checked' : ''}></nys-radiobutton>
          <nys-radiobutton name="educationLevel" value="bachelors" label="Bachelor's Degree" ${formState.educationLevel === 'bachelors' ? 'checked' : ''}></nys-radiobutton>
          <nys-radiobutton name="educationLevel" value="masters" label="Master's Degree" ${formState.educationLevel === 'masters' ? 'checked' : ''}></nys-radiobutton>
          <nys-radiobutton name="educationLevel" value="phd" label="Ph.D." ${formState.educationLevel === 'phd' ? 'checked' : ''}></nys-radiobutton>
          <nys-radiobutton name="educationLevel" value="other" label="Other" ${formState.educationLevel === 'other' ? 'checked' : ''}></nys-radiobutton>
        </nys-radiogroup>

        <div id="educationOtherRow" class="form-row" ${formState.educationLevel !== 'other' ? 'style="display: none;"' : ''}>
          <nys-textinput
            id="educationOther"
            name="educationOther"
            label="Please specify"
            value="${formState.educationOther || ''}"
          ></nys-textinput>
        </div>
      </div>

      <!-- Financial Information -->
      <div class="form-section">
        <h2 class="form-section-title">Financial Information</h2>

        <div class="form-row">
          <nys-textinput
            id="incomeFromEmployment"
            name="incomeFromEmployment"
            label="Income from employment (verified by W-2 or 1040)"
            value="${formState.incomeFromEmployment || ''}"
            placeholder="$"
          ></nys-textinput>
        </div>

        <nys-checkboxgroup
          label="Other income and source"
          optional
        >
          <nys-checkbox name="otherIncome_pa" label="PA" ${otherIncomeSources.includes('pa') ? 'checked' : ''}></nys-checkbox>
          <nys-checkbox name="otherIncome_ssi" label="SSI" ${otherIncomeSources.includes('ssi') ? 'checked' : ''}></nys-checkbox>
          <nys-checkbox name="otherIncome_ssd" label="SSD" ${otherIncomeSources.includes('ssd') ? 'checked' : ''}></nys-checkbox>
          <nys-checkbox name="otherIncome_disability" label="Disability" ${otherIncomeSources.includes('disability') ? 'checked' : ''}></nys-checkbox>
          <nys-checkbox name="otherIncome_child_support" label="Child Support" ${otherIncomeSources.includes('child_support') ? 'checked' : ''}></nys-checkbox>
          <nys-checkbox name="otherIncome_other" label="Other" ${otherIncomeSources.includes('other') ? 'checked' : ''}></nys-checkbox>
        </nys-checkboxgroup>

        <div id="otherIncomeSpecifyRow" class="form-row" ${!otherIncomeSources.includes('other') ? 'style="display: none;"' : ''}>
          <nys-textinput
            id="otherIncomeSpecify"
            name="otherIncomeSpecify"
            label="Specify other income"
            value="${formState.otherIncomeSpecify || ''}"
          ></nys-textinput>
        </div>

        <div class="form-row">
          <nys-textinput
            id="totalMonthlyIncome"
            name="totalMonthlyIncome"
            label="Total monthly income"
            value="${formState.totalMonthlyIncome || ''}"
            placeholder="$"
            required
          ></nys-textinput>
        </div>
      </div>

      <!-- Expenses -->
      <div class="form-section">
        <h2 class="form-section-title">Monthly Expenses</h2>

        <div class="form-row">
          <nys-textinput id="expense_rentMortgage" name="expense_rentMortgage" label="Rent/Mortgage" value="${expenses.rentMortgage || ''}" placeholder="$"></nys-textinput>
          <nys-textinput id="expense_utilities" name="expense_utilities" label="Utilities" value="${expenses.utilities || ''}" placeholder="$"></nys-textinput>
        </div>
        <div class="form-row">
          <nys-textinput id="expense_carPayments" name="expense_carPayments" label="Car Payments" value="${expenses.carPayments || ''}" placeholder="$"></nys-textinput>
          <nys-textinput id="expense_carInsurance" name="expense_carInsurance" label="Car Insurance" value="${expenses.carInsurance || ''}" placeholder="$"></nys-textinput>
        </div>
        <div class="form-row">
          <nys-textinput id="expense_otherInsurance" name="expense_otherInsurance" label="Other Insurance" value="${expenses.otherInsurance || ''}" placeholder="$"></nys-textinput>
          <nys-textinput id="expense_loansDebts" name="expense_loansDebts" label="Loans/Debts" value="${expenses.loansDebts || ''}" placeholder="$"></nys-textinput>
        </div>
        <div class="form-row">
          <nys-textinput id="expense_foodClothing" name="expense_foodClothing" label="Food, Clothing, etc." value="${expenses.foodClothing || ''}" placeholder="$"></nys-textinput>
          <nys-textinput id="totalMonthlyExpenses" name="totalMonthlyExpenses" label="Total Monthly Expenses" value="${formState.totalMonthlyExpenses || ''}" placeholder="$" required></nys-textinput>
        </div>
      </div>

      <!-- Adoption Only -->
      <div class="form-section">
        <h2 class="form-section-title">For Adoption Only</h2>

        <nys-radiogroup
          id="hasMedicalInsurance"
          name="hasMedicalInsurance"
          label="Does your family have medical insurance coverage?"
        >
          <nys-radiobutton name="hasMedicalInsurance" value="no" label="No" ${formState.hasMedicalInsurance === false ? 'checked' : ''}></nys-radiobutton>
          <nys-radiobutton name="hasMedicalInsurance" value="yes" label="Yes" ${formState.hasMedicalInsurance === true ? 'checked' : ''}></nys-radiobutton>
        </nys-radiogroup>

        <nys-radiogroup
          id="hasFinancialStressors"
          name="hasFinancialStressors"
          label="Is your family experiencing any financial stressors (i.e. foreclosure, bankruptcy, etc.)?"
        >
          <nys-radiobutton name="hasFinancialStressors" value="no" label="No" ${formState.hasFinancialStressors === false ? 'checked' : ''}></nys-radiobutton>
          <nys-radiobutton name="hasFinancialStressors" value="yes" label="Yes" ${formState.hasFinancialStressors === true ? 'checked' : ''}></nys-radiobutton>
        </nys-radiogroup>

        <div id="financialStressorsRow" class="form-row" ${formState.hasFinancialStressors !== true ? 'style="display: none;"' : ''}>
          <nys-textarea
            id="financialStressorsExplanation"
            name="financialStressorsExplanation"
            label="Please explain"
            value="${formState.financialStressorsExplanation || ''}"
          ></nys-textarea>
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

    if (!data.educationLevel) {
      errors.push({ fieldId: 'educationLevel', message: 'Education level is required' })
    }
    if (!data.totalMonthlyIncome) {
      errors.push({ fieldId: 'totalMonthlyIncome', message: 'Total monthly income is required' })
    }
    if (!data.totalMonthlyExpenses) {
      errors.push({ fieldId: 'totalMonthlyExpenses', message: 'Total monthly expenses is required' })
    }

    return errors
  },

  renderConfirmation(formState: FormState): string {
    const employmentHistory = formState.employmentHistory || []
    const otherIncomeSources = formState.otherIncomeSources || []
    const expenses = formState.monthlyExpenses || {
      rentMortgage: '',
      utilities: '',
      carPayments: '',
      carInsurance: '',
      otherInsurance: '',
      loansDebts: '',
      foodClothing: '',
    }

    const educationLabels: Record<string, string> = {
      grade_school: 'Grade School',
      high_school: 'High School',
      ged: 'GED',
      associates: 'Associates Degree',
      bachelors: 'Bachelor\'s Degree',
      masters: 'Master\'s Degree',
      phd: 'Ph.D.',
      other: `Other: ${formState.educationOther}`,
    }

    const incomeSourceLabels: Record<string, string> = {
      pa: 'PA',
      ssi: 'SSI',
      ssd: 'SSD',
      disability: 'Disability',
      child_support: 'Child Support',
      other: `Other: ${formState.otherIncomeSpecify}`,
    }

    return `
      <h3>Employment History</h3>
      ${employmentHistory.length === 0 ? '<p>None</p>' : employmentHistory.map((e, i) => `
        <div class="confirmation-field">
          <span class="confirmation-field-label">Employer ${i + 1}</span>
          <span class="confirmation-field-value">${e.employer} - ${e.position} (${e.startDate} to ${e.endDate})</span>
        </div>
      `).join('')}

      <h3>Education</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Highest education</span>
        <span class="confirmation-field-value">${educationLabels[formState.educationLevel || ''] || 'Not specified'}</span>
      </div>

      <h3>Income</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Employment income</span>
        <span class="confirmation-field-value">${formState.incomeFromEmployment || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Other income sources</span>
        <span class="confirmation-field-value">${otherIncomeSources.length > 0 ? otherIncomeSources.map(s => incomeSourceLabels[s]).join(', ') : 'None'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Total monthly income</span>
        <span class="confirmation-field-value">${formState.totalMonthlyIncome || 'Not provided'}</span>
      </div>

      <h3>Monthly Expenses</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Rent/Mortgage</span>
        <span class="confirmation-field-value">${expenses.rentMortgage || '-'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Utilities</span>
        <span class="confirmation-field-value">${expenses.utilities || '-'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Car Payments</span>
        <span class="confirmation-field-value">${expenses.carPayments || '-'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Total monthly expenses</span>
        <span class="confirmation-field-value">${formState.totalMonthlyExpenses || 'Not provided'}</span>
      </div>

      <h3>Adoption Information</h3>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Medical insurance</span>
        <span class="confirmation-field-value">${formState.hasMedicalInsurance === true ? 'Yes' : formState.hasMedicalInsurance === false ? 'No' : 'Not answered'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Financial stressors</span>
        <span class="confirmation-field-value">${formState.hasFinancialStressors === true ? `Yes - ${formState.financialStressorsExplanation}` : formState.hasFinancialStressors === false ? 'No' : 'Not answered'}</span>
      </div>
    `
  },
}
