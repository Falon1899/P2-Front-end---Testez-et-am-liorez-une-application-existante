
describe('E2E-02 - Connexion d’un utilisateur', () => {

  it('should log in and display the students page', () => {

    // Définit les identifiants fictifs de connexion.
    const credentials = {
      login: 'testUser',
      password: 'Password123!'
    };

    // Définit un token JWT fictif.
    const fakeToken = 'fake-jwt-token';

    // Définit les étudiants retournés par le backend simulé.
    const mockStudents = [
      {
        id: 1,
        firstName: 'Test',
        lastName: 'User',
        login: 'testUser'
      }
    ];

    // Simule une authentification réussie.
    cy.intercept('POST', '/api/login', {
      statusCode: 200,
      headers: {
        'content-type': 'text/plain'
      },
      body: fakeToken
    }).as('loginRequest');

    // Simule la récupération de la liste des étudiants.
    cy.intercept('GET', '/api/users', {
      statusCode: 200,
      body: mockStudents
    }).as('studentsRequest');

    // Accède à la page d'accueil.
    cy.visit('/');

    // Clique sur le bouton de connexion.
    cy.contains('button', 'Se connecter').click();

    // Vérifie la navigation vers la page de connexion.
    cy.location('pathname').should('eq', '/login');

    // Vérifie que le formulaire de connexion est affiché.
    cy.contains('h2', 'Connexion').should('be.visible');

    // Renseigne les identifiants de connexion.
    cy.get('#login').type(credentials.login);
    cy.get('#password').type(credentials.password);

    // Soumet le formulaire.
    cy.get('button[type="submit"]')
      .should('be.enabled')
      .click();

    // Vérifie les identifiants transmis au backend.
    cy.wait('@loginRequest').then((interception) => {

      expect(interception.request.body)
        .to.deep.equal(credentials);

      expect(interception.response?.statusCode)
        .to.equal(200);
    });

    // Vérifie que le token est enregistré dans la session.
    cy.window().then((win) => {

      expect(win.sessionStorage.getItem('token'))
        .to.equal(fakeToken);
    });

    // Vérifie la redirection vers la liste des étudiants.
    cy.location('pathname').should('eq', '/students');

    // Vérifie que le token est transmis dans la requête.
    cy.wait('@studentsRequest').then((interception) => {

      expect(interception.request.headers['authorization'])
        .to.equal(`Bearer ${fakeToken}`);
    });

    // Vérifie que la page des étudiants est affichée.
    cy.contains('h1', 'Liste des étudiants')
      .should('be.visible');

    // Vérifie que l'étudiant retourné est visible.
    cy.contains('tbody tr', 'testUser')
      .should('be.visible');

  });

});
