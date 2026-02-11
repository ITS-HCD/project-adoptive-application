// Import NYSDS styles (full bundle includes reset, typography, and utilities)
// @ts-ignore - CSS import
import '@nysds/styles/full'

// Import all NYSDS components
import '@nysds/components'

// Import application styles
import './style.css'

// Import application modules
import { initApp } from './app'

// Initialize the application
initApp()
