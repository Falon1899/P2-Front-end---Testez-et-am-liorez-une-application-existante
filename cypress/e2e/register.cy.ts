
describe('E2E-01 - Inscription d’un utilisateur', () => {

  it('should register a user and redirect to login', () => {

    // Définit les données fictives de l'utilisateur à inscrire.
    const testUser = {
      firstName: 'Test',
      lastName: 'User',
      login: 'testUser',
      password: 'Password123!'
    };

    // Intercepte la requête HTTP d'inscription.
    // Simule une réponse positive du backend sans utiliser
    // le véritable serveur ni la base de données.
    cy.intercept('POST', '/api/register', {
      statusCode: 201,
      body: {
        message: 'Inscription réussie'
      }
    }).as('registerRequest');

    // Accède à la page d'accueil.
    cy.visit('/');

    // Vérifie que la page d'accueil est affichée.
    cy.contains('h1', 'Gestion des étudiants')
      .should('be.visible');

    // Clique sur le bouton d'inscription.
    cy.contains('button', "S'inscrire").click();

    // Vérifie la navigation vers le formulaire d'inscription.
    cy.location('pathname').should('eq', '/register');

    // Vérifie que le formulaire est affiché.
    cy.contains('Registration Form').should('be.visible');

    // Renseigne les quatre champs du formulaire.
    cy.get('input[formControlName="firstName"]')
      .type(testUser.firstName);

    cy.get('input[formControlName="lastName"]')
      .type(testUser.lastName);

    cy.get('input[formControlName="login"]')
      .type(testUser.login);

    cy.get('input[formControlName="password"]')
      .type(testUser.password);

    // Prépare un espion pour vérifier le message de confirmation.
    const alertSpy = cy.stub();

    cy.on('window:alert', alertSpy);

    // Soumet le formulaire d'inscription.
    cy.contains('button', 'Register').click();

    // Attend la requête HTTP interceptée et vérifie
    // les données réellement envoyées par l'application.
    cy.wait('@registerRequest').then((interception) => {

      expect(interception.request.body)
        .to.deep.equal(testUser);

      expect(interception.response?.statusCode)
        .to.equal(201);
    });

    // Vérifie que l'application redirige vers la connexion.
    cy.location('pathname').should('eq', '/login');

    // Vérifie que le message de confirmation a été affiché.
    cy.wrap(alertSpy).should(
      'have.been.calledOnceWith',
      'Inscription réussie !'
    );

  });

});
