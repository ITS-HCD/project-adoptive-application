import { FormState, getFormState, saveFormState, clearFormState } from '../utils/formState'
import { STEPS, StepConfig } from '../steps'

export class FormWizard {
  private container: HTMLElement
  private currentStep: number = 0
  private highestStep: number = 0
  private formState: FormState
  private isConfirmation: boolean = false

  constructor(container: HTMLElement) {
    this.container = container
    this.formState = getFormState()
    this.currentStep = this.formState._currentStep || 0
    this.highestStep = this.formState._highestStep || 0
  }

  render(): void {
    if (this.isConfirmation) {
      this.renderConfirmation()
    } else {
      this.renderForm()
    }
  }

  private renderForm(): void {
    const currentStepConfig = STEPS[this.currentStep]

    this.container.innerHTML = `
      <div class="nys-grid-row">
        <!-- Stepper Sidebar -->
        <nys-stepper
          label="Application Progress"
          class="nys-desktop:nys-grid-col-3"
          id="form-stepper">
          ${this.renderStepElements(true)}
          <div slot="actions">
            <nys-button id="btn-save-exit" label="Save and Exit" variant="outline" size="sm" fullWidth></nys-button>
          </div>
        </nys-stepper>

        <!-- Form Content -->
        <main class="nys-desktop:nys-grid-col-9" id="main-content">
          <form id="step-form" novalidate>
            <div class="nys-padding-x-400">
              <h2 class="step-heading">${currentStepConfig.title}</h2>

              <!-- Error Summary (hidden initially) -->
              <nys-alert
                id="error-summary"
                type="danger"
                heading="Please correct the following errors"
                hidden>
                <ul id="error-list"></ul>
              </nys-alert>

              <!-- Step Content -->
              <div id="step-content"></div>

              <!-- Navigation Buttons -->
              <div class="step-navigation">
                <div class="step-navigation-primary">
                  ${this.currentStep < STEPS.length - 1
                    ? '<nys-button id="btn-next" label="Continue" type="submit"></nys-button>'
                    : '<nys-button id="btn-submit" label="Review Application" type="submit"></nys-button>'}
                </div>
                <div>
                  ${this.currentStep > 0
                    ? '<nys-button id="btn-previous" label="Previous" variant="outline" type="button"></nys-button>'
                    : ''}
                </div>
              </div>
            </div>
          </form>
        </main>
      </div>
    `

    // Render step-specific content
    const stepContent = document.getElementById('step-content')
    if (stepContent && currentStepConfig.render) {
      currentStepConfig.render(stepContent, this.formState)
    }

    this.attachEventListeners()
    this.attachStepEventListeners(currentStepConfig)
  }

  private renderStepElements(includeReview: boolean = false): string {
    let html = STEPS.map((step, index) => {
      const isSelected = !this.isConfirmation && index === this.currentStep
      const isCurrent = index === this.highestStep && !this.isConfirmation
      return `<nys-step
        label="${step.label}"
        ${isSelected ? 'selected' : ''}
        ${isCurrent ? 'current' : ''}
      ></nys-step>`
    }).join('')

    if (includeReview) {
      html += `<nys-step
        label="Review"
        ${this.isConfirmation ? 'selected current' : ''}
      ></nys-step>`
    }

    return html
  }

  private attachEventListeners(): void {
    // Form submit (handles Enter key and submit button clicks)
    const form = document.getElementById('step-form')
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault()
        if (this.currentStep < STEPS.length - 1) {
          this.goToNextStep()
        } else {
          this.showConfirmation()
        }
      })
    }

    // Previous button
    const btnPrevious = document.getElementById('btn-previous')
    if (btnPrevious) {
      btnPrevious.addEventListener('nys-click', () => this.goToPreviousStep())
    }

    // Save and Exit button
    document.getElementById('btn-save-exit')?.addEventListener('nys-click', () => {
      this.collectStepData()
      alert('This feature would need to be connected to a backend service to save your application progress.')
    })

    // Stepper click navigation (any step up to highest reached)
    const stepper = document.getElementById('form-stepper')
    if (stepper) {
      stepper.addEventListener('nys-step-click', ((event: CustomEvent) => {
        // Get the clicked step element and find its index
        const clickedStep = event.target as HTMLElement
        const steps = Array.from(stepper.querySelectorAll('nys-step'))
        const selectedIndex = steps.indexOf(clickedStep)
        if (selectedIndex !== -1 && selectedIndex !== this.currentStep && selectedIndex <= this.highestStep) {
          this.goToStep(selectedIndex)
        }
      }) as EventListener)
    }
  }

  private attachStepEventListeners(stepConfig: StepConfig): void {
    if (stepConfig.attachListeners) {
      stepConfig.attachListeners(this.formState, (updates) => {
        this.formState = { ...this.formState, ...updates }
        saveFormState(this.formState)
      })
    }
  }

  private validateCurrentStep(): boolean {
    const currentStepConfig = STEPS[this.currentStep]
    if (!currentStepConfig.validate) {
      return true
    }

    const errors = currentStepConfig.validate(this.formState)

    if (errors.length > 0) {
      this.showErrors(errors)
      return false
    }

    this.hideErrors()
    return true
  }

  private showErrors(errors: Array<{ fieldId: string; message: string }>): void {
    const errorSummary = document.getElementById('error-summary')
    const errorList = document.getElementById('error-list')

    if (errorSummary && errorList) {
      errorList.innerHTML = errors
        .map(err => `<li><a href="#${err.fieldId}">${err.message}</a></li>`)
        .join('')
      errorSummary.removeAttribute('hidden')
      errorSummary.scrollIntoView({ behavior: 'smooth' })

      // Show inline errors on fields
      errors.forEach(err => {
        const field = document.getElementById(err.fieldId) as HTMLElement & {
          showError?: boolean
          errorMessage?: string
        }
        if (field) {
          field.showError = true
          field.errorMessage = err.message
        }
      })
    }
  }

  private hideErrors(): void {
    const errorSummary = document.getElementById('error-summary')
    if (errorSummary) {
      errorSummary.setAttribute('hidden', '')
    }
  }

  private goToStep(step: number, updateHighest: boolean = false): void {
    // Save current step's data before navigating
    this.collectStepData()

    this.currentStep = step
    this.formState._currentStep = step

    if (updateHighest && step > this.highestStep) {
      this.highestStep = step
      this.formState._highestStep = step
    }

    saveFormState(this.formState)
    this.render()

    // Scroll to top of page
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  private goToPreviousStep(): void {
    if (this.currentStep > 0) {
      this.goToStep(this.currentStep - 1)
    }
  }

  private goToNextStep(): void {
    this.collectStepData()

    if (this.validateCurrentStep()) {
      if (this.currentStep < STEPS.length - 1) {
        this.goToStep(this.currentStep + 1, true)
      }
    }
  }

  private collectStepData(): void {
    const currentStepConfig = STEPS[this.currentStep]
    if (currentStepConfig.collectData) {
      const stepData = currentStepConfig.collectData()
      this.formState = { ...this.formState, ...stepData }
      saveFormState(this.formState)
    }
  }

  private showConfirmation(): void {
    this.collectStepData()

    if (this.validateCurrentStep()) {
      this.isConfirmation = true
      this.render()
    }
  }

  private renderConfirmation(): void {
    this.container.innerHTML = `
      <div class="nys-grid-row">
        <!-- Stepper Sidebar -->
        <nys-stepper
          label="Application Progress"
          class="nys-desktop:nys-grid-col-3"
          id="form-stepper">
          ${this.renderStepElements(true)}
          <div slot="actions">
            <nys-button id="btn-save-exit" label="Save and Exit" variant="outline" size="sm" fullWidth></nys-button>
          </div>
        </nys-stepper>

        <!-- Confirmation Content -->
        <main class="nys-desktop:nys-grid-col-9" id="main-content">
          <div class="nys-padding-x-400">
            <h2 class="step-heading">Application Review</h2>

            <nys-alert type="info">
              Please review your application below. Click "Edit" on any section to make changes, or use the Print button to save a copy for your records.
            </nys-alert>

            <div id="confirmation-content"></div>

            <div class="step-navigation no-print">
              <div class="step-navigation-primary">
                <nys-button id="btn-print" label="Print" variant="outline" prefixIcon="print"></nys-button>
                <nys-button id="btn-start-new" label="Start New Application" prefixIcon="add"></nys-button>
              </div>
              <div>
                <nys-button id="btn-back-to-form" label="Back to Form" variant="outline"></nys-button>
              </div>
            </div>
          </div>
        </main>
      </div>
    `

    // Render confirmation content
    const confirmationContent = document.getElementById('confirmation-content')
    if (confirmationContent) {
      this.renderConfirmationContent(confirmationContent)
    }

    // Attach confirmation event listeners
    document.getElementById('btn-save-exit')?.addEventListener('nys-click', () => {
      alert('This feature would need to be connected to a backend service to save your application progress.')
    })

    document.getElementById('btn-back-to-form')?.addEventListener('nys-click', () => {
      this.isConfirmation = false
      this.render()
    })

    document.getElementById('btn-print')?.addEventListener('nys-click', () => {
      window.print()
    })

    document.getElementById('btn-start-new')?.addEventListener('nys-click', () => {
      if (confirm('Are you sure you want to start a new application? All current data will be cleared.')) {
        clearFormState()
        this.formState = getFormState()
        this.currentStep = 0
        this.highestStep = 0
        this.isConfirmation = false
        this.render()
      }
    })

    // Stepper click navigation back to form steps
    const stepper = document.getElementById('form-stepper')
    if (stepper) {
      stepper.addEventListener('nys-step-click', ((event: CustomEvent) => {
        const clickedStep = event.target as HTMLElement
        const steps = Array.from(stepper.querySelectorAll('nys-step'))
        const selectedIndex = steps.indexOf(clickedStep)
        // Allow clicking any step except "Review" (last one)
        if (selectedIndex !== -1 && selectedIndex < STEPS.length) {
          this.isConfirmation = false
          this.goToStep(selectedIndex)
        }
      }) as EventListener)
    }
  }

  private renderConfirmationContent(container: HTMLElement): void {
    let html = ''

    STEPS.forEach((step, index) => {
      if (step.renderConfirmation) {
        html += `
          <div class="confirmation-section" data-step="${index}">
            <div class="confirmation-section-header">
              <h2 class="confirmation-section-title">
                <nys-icon name="description" size="lg"></nys-icon>
                ${step.title}
              </h2>
              <nys-button
                class="edit-section-btn no-print"
                data-step="${index}"
                label="Edit"
                variant="ghost"
                size="sm"
                prefixIcon="edit_square"
              ></nys-button>
            </div>
            <div class="confirmation-section-content">
              ${step.renderConfirmation(this.formState)}
            </div>
          </div>
        `
      }
    })

    container.innerHTML = html

    // Attach edit button listeners
    container.querySelectorAll('.edit-section-btn').forEach(btn => {
      btn.addEventListener('nys-click', (e) => {
        const stepIndex = parseInt((e.currentTarget as HTMLElement).getAttribute('data-step') || '0', 10)
        this.isConfirmation = false
        this.goToStep(stepIndex)
      })
    })
  }
}
