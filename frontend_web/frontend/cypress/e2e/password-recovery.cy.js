describe('Recuperación de contraseña por correo', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
    cy.intercept('POST', '**/api/users/forgot-password', {
      statusCode: 200,
      body: {
        success: true,
        message: 'Si el correo está registrado y activo, recibirás un código de recuperación válido por 15 minutos.'
      }
    }).as('requestRecovery')
  })

  it('solicita un código y permite abrir el formulario para ingresarlo', () => {
    const email = 'usuario@sporting.test'
    cy.visit('/forgot-password')
    cy.get('input[name="email"]').type(email)
    cy.contains('button', 'Generar código').click()

    cy.wait('@requestRecovery').its('request.body.email').should('eq', email)
    cy.get('.alert-success').should('contain.text', 'recibirás un código')
    cy.get('body').should('not.contain.text', 'Código de recuperación (válido 15 min)')
    cy.contains('button', 'Ingresar código de recuperación').click()

    cy.location('pathname').should('eq', '/reset-password')
    cy.get('input[name="email"]').should('have.value', email)
  })
})
