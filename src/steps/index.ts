import { FormState } from '../utils/formState'
import { step1Config } from './step1-personal'
import { step2Config } from './step2-address'
import { step3Config } from './step3-demographics'
import { step4Config } from './step4-household'
import { step5Config } from './step5-experience'
import { step6Config } from './step6-transportation'
import { step7Config } from './step7-financial'
import { step8Config } from './step8-sworn'

export interface ValidationError {
  fieldId: string
  message: string
}

export interface StepConfig {
  label: string
  title: string
  render: (container: HTMLElement, formState: FormState) => void
  attachListeners?: (
    formState: FormState,
    updateState: (updates: Partial<FormState>) => void
  ) => void
  collectData?: () => Partial<FormState>
  validate?: (formState: FormState) => ValidationError[]
  renderConfirmation?: (formState: FormState) => string
}

export const STEPS: StepConfig[] = [
  step1Config,
  step2Config,
  step3Config,
  step4Config,
  step5Config,
  step6Config,
  step7Config,
  step8Config,
]
