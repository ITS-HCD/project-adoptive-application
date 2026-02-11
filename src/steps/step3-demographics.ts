import type { StepConfig, ValidationError } from './index'
import type { FormState } from '../utils/formState'

export const step3Config: StepConfig = {
  label: 'Demographics',
  title: 'Demographics',

  render(container: HTMLElement, formState: FormState): void {
    container.innerHTML = `
      <nys-alert type="info" heading="Optional Information">
        You have the right to decline to answer questions in this section without any impact to your application.
        All fields on this page are optional.
      </nys-alert>

      <!-- Sex & Gender Identity -->
      <div class="form-section">
        <h2 class="form-section-title">Sex & Gender Identity</h2>

        <div class="form-row">
          <nys-radiogroup
            id="sex"
            name="sex"
            label="Sex"
            description="Refers to a person's biological and physiological characteristics."
            optional
          >
            <nys-radiobutton
              name="sex"
              value="female"
              label="Female"
              ${formState.sex === 'female' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="sex"
              value="male"
              label="Male"
              ${formState.sex === 'male' ? 'checked' : ''}
            ></nys-radiobutton>
          </nys-radiogroup>
        </div>

        <div class="form-row">
          <nys-radiogroup
            id="genderIdentity"
            name="genderIdentity"
            label="Gender Identity"
            description="Refers to a person's internal sense of themselves, regardless of anatomy."
            optional
          >
            <nys-radiobutton
              name="genderIdentity"
              value="female"
              label="Female"
              ${formState.genderIdentity === 'female' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="genderIdentity"
              value="male"
              label="Male"
              ${formState.genderIdentity === 'male' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="genderIdentity"
              value="transgender"
              label="Transgender"
              ${formState.genderIdentity === 'transgender' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="genderIdentity"
              value="gender_non_conforming"
              label="Gender non-conforming"
              ${formState.genderIdentity === 'gender_non_conforming' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="genderIdentity"
              value="other"
              label="Other"
              ${formState.genderIdentity === 'other' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="genderIdentity"
              value="decline"
              label="Decline to answer"
              ${formState.genderIdentity === 'decline' ? 'checked' : ''}
            ></nys-radiobutton>
          </nys-radiogroup>
        </div>

        <div class="form-row">
          <nys-radiogroup
            id="sexualOrientation"
            name="sexualOrientation"
            label="Sexual Orientation"
            description="Refers to a person's emotional, romantic and sexual attraction to other persons."
            optional
          >
            <nys-radiobutton
              name="sexualOrientation"
              value="straight"
              label="Straight/Heterosexual"
              ${formState.sexualOrientation === 'straight' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="sexualOrientation"
              value="gay_lesbian"
              label="Gay or Lesbian"
              ${formState.sexualOrientation === 'gay_lesbian' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="sexualOrientation"
              value="bisexual"
              label="Bisexual"
              ${formState.sexualOrientation === 'bisexual' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="sexualOrientation"
              value="questioning"
              label="Questioning/Don't know"
              ${formState.sexualOrientation === 'questioning' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="sexualOrientation"
              value="other"
              label="Other"
              ${formState.sexualOrientation === 'other' ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="sexualOrientation"
              value="decline"
              label="Decline to answer"
              ${formState.sexualOrientation === 'decline' ? 'checked' : ''}
            ></nys-radiobutton>
          </nys-radiogroup>
        </div>
      </div>

      <!-- Race, Ethnicity & Religion -->
      <div class="form-section">
        <h2 class="form-section-title">Race, Ethnicity & Religion</h2>

        <div class="form-row">
          <nys-textinput
            id="race"
            name="race"
            label="Race"
            value="${formState.race || ''}"
            optional
          ></nys-textinput>

          <nys-textinput
            id="ethnicity"
            name="ethnicity"
            label="Ethnicity"
            value="${formState.ethnicity || ''}"
            optional
          ></nys-textinput>

          <nys-textinput
            id="religiousAffiliation"
            name="religiousAffiliation"
            label="Religious Affiliation"
            value="${formState.religiousAffiliation || ''}"
            optional
          ></nys-textinput>
        </div>
      </div>

      <!-- Languages -->
      <div class="form-section">
        <h2 class="form-section-title">Languages</h2>

        <div class="form-row">
          <nys-textinput
            id="languagesSpoken"
            name="languagesSpoken"
            label="Languages Spoken"
            value="${formState.languagesSpoken || ''}"
            placeholder="e.g., English, Spanish"
            optional
          ></nys-textinput>
        </div>
      </div>

      <!-- Native American Status -->
      <div class="form-section">
        <h2 class="form-section-title">Native American Status</h2>

        <div class="form-row">
          <nys-radiogroup
            id="isNativeAmerican"
            name="isNativeAmerican"
            label="Are you Native American?"
            optional
          >
            <nys-radiobutton
              name="isNativeAmerican"
              value="no"
              label="No"
              ${formState.isNativeAmerican === false ? 'checked' : ''}
            ></nys-radiobutton>
            <nys-radiobutton
              name="isNativeAmerican"
              value="yes"
              label="Yes"
              ${formState.isNativeAmerican === true ? 'checked' : ''}
            ></nys-radiobutton>
          </nys-radiogroup>
        </div>

        <div class="form-row" id="tribalAffiliationRow" ${formState.isNativeAmerican !== true ? 'style="display: none;"' : ''}>
          <nys-textinput
            id="tribalAffiliation"
            name="tribalAffiliation"
            label="Tribal Affiliation"
            value="${formState.tribalAffiliation || ''}"
            optional
          ></nys-textinput>
        </div>
      </div>
    `
  },

  attachListeners(_formState: FormState, _updateState: (updates: Partial<FormState>) => void): void {
    // Show/hide tribal affiliation based on Native American selection
    const nativeAmericanGroup = document.getElementById('isNativeAmerican')
    const tribalRow = document.getElementById('tribalAffiliationRow')

    if (nativeAmericanGroup && tribalRow) {
      nativeAmericanGroup.addEventListener('change', (e: Event) => {
        const target = e.target as HTMLElement
        const value = target.getAttribute('value')
        tribalRow.style.display = value === 'yes' ? '' : 'none'
      })
    }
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

    const nativeAmericanValue = getRadioValue('isNativeAmerican')

    return {
      sex: getRadioValue('sex') as FormState['sex'],
      genderIdentity: getRadioValue('genderIdentity') as FormState['genderIdentity'],
      sexualOrientation: getRadioValue('sexualOrientation') as FormState['sexualOrientation'],
      race: getValue('race'),
      ethnicity: getValue('ethnicity'),
      religiousAffiliation: getValue('religiousAffiliation'),
      languagesSpoken: getValue('languagesSpoken'),
      isNativeAmerican: nativeAmericanValue === 'yes' ? true : nativeAmericanValue === 'no' ? false : null,
      tribalAffiliation: getValue('tribalAffiliation'),
    }
  },

  validate(_formState: FormState): ValidationError[] {
    // All fields are optional, no validation required
    return []
  },

  renderConfirmation(formState: FormState): string {
    const sexLabels: Record<string, string> = {
      female: 'Female',
      male: 'Male',
    }

    const genderLabels: Record<string, string> = {
      female: 'Female',
      male: 'Male',
      transgender: 'Transgender',
      gender_non_conforming: 'Gender non-conforming',
      other: 'Other',
      decline: 'Declined to answer',
    }

    const orientationLabels: Record<string, string> = {
      straight: 'Straight/Heterosexual',
      gay_lesbian: 'Gay or Lesbian',
      bisexual: 'Bisexual',
      questioning: 'Questioning/Don\'t know',
      other: 'Other',
      decline: 'Declined to answer',
    }

    return `
      <div class="confirmation-field">
        <span class="confirmation-field-label">Sex</span>
        <span class="confirmation-field-value">${sexLabels[formState.sex || ''] || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Gender Identity</span>
        <span class="confirmation-field-value">${genderLabels[formState.genderIdentity || ''] || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Sexual Orientation</span>
        <span class="confirmation-field-value">${orientationLabels[formState.sexualOrientation || ''] || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Race</span>
        <span class="confirmation-field-value">${formState.race || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Ethnicity</span>
        <span class="confirmation-field-value">${formState.ethnicity || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Religious Affiliation</span>
        <span class="confirmation-field-value">${formState.religiousAffiliation || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Languages Spoken</span>
        <span class="confirmation-field-value">${formState.languagesSpoken || 'Not provided'}</span>
      </div>
      <div class="confirmation-field">
        <span class="confirmation-field-label">Native American</span>
        <span class="confirmation-field-value">${formState.isNativeAmerican === true ? `Yes - ${formState.tribalAffiliation || 'Tribal affiliation not provided'}` : formState.isNativeAmerican === false ? 'No' : 'Not provided'}</span>
      </div>
    `
  },
}
