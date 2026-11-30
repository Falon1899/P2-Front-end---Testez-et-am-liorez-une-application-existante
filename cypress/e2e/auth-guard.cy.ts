
describe('E2E-07 - Contrôle des accès aux pages protégées', () => {

  // Définit les routes protégées de l'application.
  const protectedRoutes = [
    '/students',
    '/students/1',
    '/students/1/edit'
  ];

  // Génère un test indépendant pour chaque route protégée.
  protectedRoutes.forEach((route) => {

    it(`should redirect unauthenticated users from ${route} to login`, () => {

      // Prépare un espion pour détecter les éventuelles
      // requêtes de récupération des étudiants.
      const requestSpy = cy.stub();

      // Intercepte les requêtes vers les ressources protégées.
      cy.intercept('GET', /\/api\/(users|students)(\/.*)?$/, (req) => {

        requestSpy();

        req.reply({
          statusCode: 401
        });

      });

      // Tente d'accéder directement à la route protégée.
      cy.visit(route, {
        onBeforeLoad(win) {

          // S'assure qu'aucun token n'est présent
          // avant le démarrage de l'application Angular.
          win.sessionStorage.removeItem('token');

        }
      });

      // Vérifie la redirection vers la page de connexion.
      cy.location('pathname').should('eq', '/login');

      // Vérifie que le formulaire de connexion est affiché.
      cy.contains('h2', 'Connexion').should('be.visible');

      cy.get('#login').should('be.visible');
      cy.get('#password').should('be.visible');

      // Vérifie qu'aucune requête de récupération
      // des étudiants n'a été déclenchée.
      cy.wrap(requestSpy).should('not.have.been.called');

    });

  });

  it('should allow authenticated users to access the students page', () => {

    // Définit un token fictif.
    const fakeToken = 'fake-jwt-token';

    // Définit les données retournées par le backend.
    const mockStudents = [
      {
        id: 1,
        firstName: 'Test',
        lastName: 'User',
        login: 'testUser'
      }
    ];

    // Intercepte la récupération de la liste des étudiants.
    cy.intercept('GET', '/api/users', {
      statusCode: 200,
      body: mockStudents
    }).as('studentsRequest');

    // Accède à la page protégée avec un token.
    cy.visit('/students', {
      onBeforeLoad(win) {

        win.sessionStorage.setItem('token', fakeToken);

      }
    });

    // Vérifie que l'accès est autorisé.
    cy.location('pathname').should('eq', '/students');

    // Vérifie la transmission du token au backend.
    cy.wait('@studentsRequest').then((interception) => {

      expect(interception.request.headers['authorization'])
        .to.equal(`Bearer ${fakeToken}`);

    });

    // Vérifie que la page protégée est affichée.
    cy.contains('h1', 'Liste des étudiants')
      .should('be.visible');

    // Vérifie que les données sont accessibles.
    cy.contains('tbody tr', 'testUser')
      .should('be.visible');

  });

});
