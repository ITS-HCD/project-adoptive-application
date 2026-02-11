import { renderApp } from './components/AppShell'

export function initApp(): void {
  const appElement = document.getElementById('app')
  if (appElement) {
    renderApp(appElement)
  }
}
