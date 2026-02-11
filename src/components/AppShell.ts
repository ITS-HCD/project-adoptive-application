import { FormWizard } from './FormWizard'

export function renderApp(container: HTMLElement): void {
  container.innerHTML = `
    <!-- Demo Warning Banner -->
    <div class="demo-warning-banner">
      <strong>DEMO ONLY</strong> — This is a prototype for demonstration purposes. Do not enter real personal information.
    </div>

    <!-- Skip Navigation -->
    <nys-skipnav></nys-skipnav>

    <!-- NYS Universal Header -->
    <nys-unavheader></nys-unavheader>

    <!-- Agency Global Header -->
    <nys-globalheader
      appName="Foster-Adoptive Parent Application"
      agencyName="Office of Children and Family Services"
      homepageLink="https://ocfs.ny.gov/">
    </nys-globalheader>

    <!-- Content Area -->
    <div id="form-container"></div>

    <!-- Back to Top Button -->
    <nys-backtotop></nys-backtotop>

    <!-- Footer Section -->
    <footer>
      <nys-globalfooter
        agencyName="Office of Children and Family Services"
        homepageLink="https://ocfs.ny.gov/">
      </nys-globalfooter>

      <nys-unavfooter></nys-unavfooter>
    </footer>
  `

  // Initialize the form wizard
  const formContainer = document.getElementById('form-container')
  if (formContainer) {
    const wizard = new FormWizard(formContainer)
    wizard.render()
  }
}
