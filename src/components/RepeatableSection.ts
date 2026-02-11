import { generateId } from '../utils/formState'

export interface RepeatableSectionConfig<T> {
  containerId: string
  title: string
  itemLabel: string
  minItems?: number
  maxItems?: number
  createEmptyItem: () => T
  renderItem: (item: T, index: number) => string
  getItemsFromDOM: () => T[]
}

export class RepeatableSection<T extends { id: string }> {
  private config: RepeatableSectionConfig<T>
  private items: T[]
  private onChangeCallback?: (items: T[]) => void

  constructor(config: RepeatableSectionConfig<T>, initialItems: T[] = []) {
    this.config = config
    this.items = initialItems.length > 0 ? initialItems : []
  }

  onChange(callback: (items: T[]) => void): void {
    this.onChangeCallback = callback
  }

  render(): string {
    const { title, itemLabel, maxItems } = this.config
    const canAddMore = !maxItems || this.items.length < maxItems

    return `
      <div class="repeatable-section" id="${this.config.containerId}">
        <div class="repeatable-section-header">
          <h3 class="form-section-title">${title}</h3>
        </div>

        <div class="repeatable-items" id="${this.config.containerId}-items">
          ${this.items.length === 0
            ? `<p class="repeatable-empty">No ${itemLabel.toLowerCase()}s added yet.</p>`
            : this.items.map((item, index) => this.renderItemWrapper(item, index)).join('')
          }
        </div>

        ${canAddMore ? `
          <nys-button
            id="${this.config.containerId}-add"
            label="Add ${itemLabel}"
            variant="outline"
            size="sm"
            prefixIcon="add"
          ></nys-button>
        ` : ''}
      </div>
    `
  }

  private renderItemWrapper(item: T, index: number): string {
    const { itemLabel, minItems } = this.config
    const canRemove = !minItems || this.items.length > minItems

    return `
      <div class="repeatable-item" data-item-id="${item.id}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-number">${itemLabel} ${index + 1}</span>
          ${canRemove ? `
            <nys-button
              class="remove-item-btn"
              data-item-id="${item.id}"
              label="Remove"
              variant="ghost"
              size="sm"
              prefixIcon="close"
            ></nys-button>
          ` : ''}
        </div>
        <div class="repeatable-item-content">
          ${this.config.renderItem(item, index)}
        </div>
      </div>
    `
  }

  attachListeners(): void {
    // Add button
    const addBtn = document.getElementById(`${this.config.containerId}-add`)
    if (addBtn) {
      addBtn.addEventListener('click', () => this.addItem())
    }

    // Remove buttons
    this.attachRemoveListeners()
  }

  private attachRemoveListeners(): void {
    const container = document.getElementById(`${this.config.containerId}-items`)
    if (container) {
      container.querySelectorAll('.remove-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const itemId = (e.currentTarget as HTMLElement).getAttribute('data-item-id')
          if (itemId) {
            this.removeItem(itemId)
          }
        })
      })
    }
  }

  private addItem(): void {
    const newItem = {
      ...this.config.createEmptyItem(),
      id: generateId(),
    }
    this.items.push(newItem)
    this.rerender()
    this.notifyChange()
  }

  private removeItem(itemId: string): void {
    this.items = this.items.filter(item => item.id !== itemId)
    this.rerender()
    this.notifyChange()
  }

  private rerender(): void {
    const container = document.getElementById(this.config.containerId)
    if (container) {
      container.outerHTML = this.render()
      this.attachListeners()
    }
  }

  private notifyChange(): void {
    if (this.onChangeCallback) {
      this.onChangeCallback(this.items)
    }
  }

  getItems(): T[] {
    // Collect current values from DOM
    if (this.config.getItemsFromDOM) {
      return this.config.getItemsFromDOM()
    }
    return this.items
  }

  setItems(items: T[]): void {
    this.items = items
  }
}

/**
 * Helper to get input value from a field within a repeatable item
 */
export function getRepeatableFieldValue(
  containerId: string,
  itemId: string,
  fieldName: string
): string {
  const selector = `#${containerId}-items [data-item-id="${itemId}"] [name="${fieldName}"]`
  const field = document.querySelector(selector) as HTMLInputElement | null
  return field?.value || ''
}

/**
 * Helper to get all items with their current DOM values
 */
export function collectRepeatableItems<T>(
  containerId: string,
  fieldNames: string[],
  transform: (id: string, values: Record<string, string>) => T
): T[] {
  const items: T[] = []
  const container = document.getElementById(`${containerId}-items`)

  if (container) {
    container.querySelectorAll('.repeatable-item').forEach(itemEl => {
      const itemId = itemEl.getAttribute('data-item-id')
      if (itemId) {
        const values: Record<string, string> = {}
        fieldNames.forEach(fieldName => {
          const field = itemEl.querySelector(`[name="${fieldName}"]`) as HTMLInputElement | null
          values[fieldName] = field?.value || ''
        })
        items.push(transform(itemId, values))
      }
    })
  }

  return items
}
