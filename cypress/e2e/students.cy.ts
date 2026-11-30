
describe('E2E-03 - Consultation des étudiants', () => {

  it('should display the students list and student details', () => {

    // Définit un token fictif pour simuler un utilisateur connecté.
    const fakeToken = 'fake-jwt-token';

    // Définit les étudiants retournés par le backend simulé.
    const mockStudents = [
      {
        id: 1,
        firstName: 'Test',
        lastName: 'User',
        login: 'testUser'
      },
      {
        id: 2,
        firstName: 'Second',
        lastName: 'Student',
        login: 'user123'
      }
    ];

    // Intercepte la requête de récupération des étudiants.
    cy.intercept('GET', '/api/users', {
      statusCode: 200,
      body: mockStudents
    }).as('studentsRequest');

    // Intercepte la requête de récupération du premier étudiant.
    cy.intercept('GET', '/api/students/1', {
      statusCode: 200,
      body: mockStudents[0]
    }).as('studentDetailRequest');

    // Accède directement à la liste des étudiants.
    // Enregistre le token avant le démarrage de l'application
    // afin que le guard autorise l'accès à la page.
    cy.visit('/students', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('token', fakeToken);
      }
    });

    // Attend la récupération de la liste des étudiants.
    cy.wait('@studentsRequest');

    // Vérifie que la page attendue est affichée.
    cy.location('pathname').should('eq', '/students');

    cy.contains('h1', 'Liste des étudiants')
      .should('be.visible');

    // Vérifie que le tableau contient exactement deux étudiants.
    cy.get('tbody tr').should('have.length', 2);

    // Vérifie que les deux étudiants sont affichés.
    cy.contains('tbody tr', 'testUser')
      .should('be.visible');

    cy.contains('tbody tr', 'user123')
      .should('be.visible');

    // Recherche la ligne du premier étudiant et clique
    // uniquement sur le bouton Voir de cette ligne.
    cy.contains('tbody tr', 'testUser').within(() => {

      cy.contains('button', 'Voir').click();

    });

    // Vérifie la navigation vers la fiche du premier étudiant.
    cy.location('pathname').should('eq', '/students/1');

    // Attend la récupération des détails et vérifie
    // que le token est transmis au backend.
    cy.wait('@studentDetailRequest').then((interception) => {

      expect(interception.request.headers['authorization'])
        .to.equal(`Bearer ${fakeToken}`);

    });

    // Vérifie que la page de détail est affichée.
    cy.contains('h1', "Détails de l'étudiant")
      .should('be.visible');

    // Vérifie les informations affichées sur la fiche.
    cy.contains('p', 'ID : 1').should('be.visible');
    cy.contains('p', 'Prénom : Test').should('be.visible');
    cy.contains('p', 'Nom : User').should('be.visible');
    cy.contains('p', 'Identifiant : testUser').should('be.visible');

    // Revient à la liste des étudiants.
    cy.contains('button', 'Retour à la liste').click();

    // Vérifie la redirection et le rechargement de la liste.
    cy.location('pathname').should('eq', '/students');

    cy.wait('@studentsRequest');

    // Vérifie que les deux étudiants sont de nouveau affichés.
    cy.get('tbody tr').should('have.length', 2);

  });

});
