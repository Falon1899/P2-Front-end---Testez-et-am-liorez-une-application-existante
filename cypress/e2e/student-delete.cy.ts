
describe('E2E-06 - Suppression d’un étudiant', () => {

  it('should delete a student and display the updated list', () => {

    // Définit un token fictif pour simuler une authentification.
    const fakeToken = 'fake-jwt-token';

    // Définit la liste initiale des étudiants.
    let mockStudents = [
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

    // Intercepte les demandes de récupération de la liste.
    cy.intercept('GET', '/api/users', (req) => {

      req.reply({
        statusCode: 200,
        body: mockStudents
      });

    }).as('studentsRequest');

    // Intercepte la récupération du premier étudiant.
    cy.intercept('GET', '/api/students/1', {
      statusCode: 200,
      body: mockStudents[0]
    }).as('studentDetailRequest');

    // Intercepte la demande de suppression.
    cy.intercept('DELETE', '/api/students/1', (req) => {

      // Simule la suppression de l'étudiant dans la base.
      mockStudents = mockStudents.filter(
        student => student.id !== 1
      );

      // Retourne une réponse HTTP 204 sans contenu.
      req.reply({
        statusCode: 204
      });

    }).as('deleteStudentRequest');

    // Accède à la liste avec une session authentifiée.
    cy.visit('/students', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('token', fakeToken);
      }
    });

    // Attend le chargement de la liste initiale.
    cy.wait('@studentsRequest');

    // Vérifie que les deux étudiants sont présents.
    cy.get('tbody tr').should('have.length', 2);

    // Accède à la fiche de l'étudiant à supprimer.
    cy.contains('tbody tr', 'testUser').within(() => {

      cy.contains('button', 'Voir').click();

    });

    // Vérifie la navigation vers la bonne fiche.
    cy.location('pathname').should('eq', '/students/1');

    // Attend le chargement des informations.
    cy.wait('@studentDetailRequest');

    // Vérifie l'identité de l'étudiant sélectionné.
    cy.contains('p', 'Identifiant : testUser')
      .should('be.visible');

    // Intercepte la fenêtre de confirmation.
    // Vérifie son contenu et simule un clic sur OK.
    cy.on('window:confirm', (message) => {

      expect(message).to.equal(
        'Voulez-vous vraiment supprimer Test User ?'
      );

      return true;

    });

    // Prépare la vérification du message de réussite.
    const alertSpy = cy.stub();

    cy.on('window:alert', alertSpy);

    // Clique sur le bouton de suppression.
    cy.contains('button', 'Supprimer').click();

    // Vérifie la requête HTTP de suppression.
    cy.wait('@deleteStudentRequest').then((interception) => {

      // Vérifie la transmission du token.
      expect(interception.request.headers['authorization'])
        .to.equal(`Bearer ${fakeToken}`);

      // Vérifie le statut de la réponse.
      expect(interception.response?.statusCode)
        .to.equal(204);

    });

    // Vérifie le message de confirmation.
    cy.wrap(alertSpy).should(
      'have.been.calledOnceWith',
      'Étudiant supprimé avec succès !'
    );

    // Vérifie le retour vers la liste des étudiants.
    cy.location('pathname').should('eq', '/students');

    // Attend le chargement de la liste actualisée.
    cy.wait('@studentsRequest');

    // Vérifie qu'il ne reste qu'un seul étudiant.
    cy.get('tbody tr').should('have.length', 1);

    // Vérifie que l'étudiant supprimé n'est plus affiché.
    cy.contains('tbody tr', 'testUser')
      .should('not.exist');

    // Vérifie que l'autre étudiant est toujours présent.
    cy.contains('tbody tr', 'user123')
      .should('be.visible');

  });

});
