
describe('E2E-05 - Modification d’un étudiant', () => {

  it('should update a student and display the updated details', () => {

    // Définit un token fictif pour simuler une authentification.
    const fakeToken = 'fake-jwt-token';

    // Définit les informations initiales de l'étudiant.
    let mockStudent = {
      id: 1,
      firstName: 'Test',
      lastName: 'User',
      login: 'testUser'
    };

    // Définit les nouvelles informations de l'étudiant.
    const updatedStudent = {
      firstName: 'Updated',
      lastName: 'Student',
      login: 'updatedUser'
    };

    // Intercepte les demandes de récupération de l'étudiant.
    // Retourne son état actuel, avant ou après modification.
    cy.intercept('GET', '/api/students/1', (req) => {

      req.reply({
        statusCode: 200,
        body: mockStudent
      });

    }).as('studentDetailRequest');

    // Intercepte la requête de modification de l'étudiant.
    cy.intercept('PUT', '/api/students/1', (req) => {

      // Simule la mise à jour des informations en base
      // tout en conservant l'identifiant de l'étudiant.
      mockStudent = {
        ...mockStudent,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        login: req.body.login
      };

      // Retourne les informations actualisées.
      req.reply({
        statusCode: 200,
        body: mockStudent
      });

    }).as('updateStudentRequest');

    // Accède à la fiche avec une session authentifiée.
    cy.visit('/students/1', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('token', fakeToken);
      }
    });

    // Attend la récupération des informations initiales.
    cy.wait('@studentDetailRequest');

    // Vérifie que la fiche de l'étudiant est affichée.
    cy.contains('h1', "Détails de l'étudiant")
      .should('be.visible');

    cy.contains('p', 'Identifiant : testUser')
      .should('be.visible');

    // Accède au formulaire de modification.
    cy.contains('button', 'Modifier').click();

    // Vérifie la navigation.
    cy.location('pathname')
      .should('eq', '/students/1/edit');

    // Attend le chargement des données dans le formulaire.
    cy.wait('@studentDetailRequest');

    // Vérifie que la page de modification est affichée.
    cy.contains('h1', 'Modifier un étudiant')
      .should('be.visible');

    // Vérifie que les champs sont correctement préremplis.
    cy.get('#firstName').should('have.value', 'Test');
    cy.get('#lastName').should('have.value', 'User');
    cy.get('#login').should('have.value', 'testUser');

    // Efface les anciennes valeurs et saisit les nouvelles.
    cy.get('#firstName')
      .clear()
      .type(updatedStudent.firstName);

    cy.get('#lastName')
      .clear()
      .type(updatedStudent.lastName);

    cy.get('#login')
      .clear()
      .type(updatedStudent.login);

    // Prépare la vérification du message de confirmation.
    const alertSpy = cy.stub();

    cy.on('window:alert', alertSpy);

    // Enregistre les modifications.
    cy.contains('button', 'Enregistrer les modifications')
      .should('be.enabled')
      .click();

    // Vérifie la requête de modification.
    cy.wait('@updateStudentRequest').then((interception) => {

      // Vérifie les informations transmises au backend.
      expect(interception.request.body)
        .to.deep.equal(updatedStudent);

      // Vérifie la présence du token d'authentification.
      expect(interception.request.headers['authorization'])
        .to.equal(`Bearer ${fakeToken}`);

      // Vérifie le statut de la réponse.
      expect(interception.response?.statusCode)
        .to.equal(200);

    });

    // Vérifie le message de confirmation.
    cy.wrap(alertSpy).should(
      'have.been.calledOnceWith',
      'Étudiant modifié avec succès !'
    );

    // Vérifie le retour vers la fiche de l'étudiant.
    cy.location('pathname').should('eq', '/students/1');

    // Attend la récupération des informations actualisées.
    cy.wait('@studentDetailRequest');

    // Vérifie que l'identifiant numérique est conservé.
    cy.contains('p', 'ID : 1').should('be.visible');

    // Vérifie l'affichage des nouvelles informations.
    cy.contains('p', 'Prénom : Updated').should('be.visible');
    cy.contains('p', 'Nom : Student').should('be.visible');
    cy.contains('p', 'Identifiant : updatedUser')
      .should('be.visible');

    // Vérifie que l'ancien login n'est plus affiché.
    cy.contains('p', 'Identifiant : testUser')
      .should('not.exist');

  });

});
