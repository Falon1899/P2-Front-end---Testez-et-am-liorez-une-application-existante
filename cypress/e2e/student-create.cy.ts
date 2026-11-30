
describe('E2E-04 - Création d’un étudiant', () => {

  it('should create a student and return to the students list', () => {

    // Définit un token fictif pour simuler une authentification.
    const fakeToken = 'fake-jwt-token';

    // Définit la liste initiale des étudiants.
    const mockStudents = [
      {
        id: 1,
        firstName: 'Test',
        lastName: 'User',
        login: 'testUser'
      }
    ];

    // Définit les données du nouvel étudiant.
    const newStudent = {
      firstName: 'New',
      lastName: 'Student',
      login: 'newStudent',
      password: 'Password123!'
    };

    // Intercepte les demandes de récupération de la liste.
    // La réponse dépend du contenu actuel de mockStudents.
    cy.intercept('GET', '/api/users', (req) => {

      req.reply({
        statusCode: 200,
        body: mockStudents
      });

    }).as('studentsRequest');

    // Intercepte la requête de création d'un étudiant.
    cy.intercept('POST', '/api/register', (req) => {

      // Simule l'ajout du nouvel étudiant dans la base.
      // Le mot de passe n'est pas retourné dans la liste.
      mockStudents.push({
        id: 2,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        login: req.body.login
      });

      // Simule une réponse positive du backend.
      req.reply({
        statusCode: 201,
        body: {
          message: 'Inscription réussie'
        }
      });

    }).as('createStudentRequest');

    // Accède à la liste avec une session authentifiée.
    cy.visit('/students', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('token', fakeToken);
      }
    });

    // Attend le chargement de la liste initiale.
    cy.wait('@studentsRequest');

    // Vérifie qu'un seul étudiant est présent.
    cy.get('tbody tr').should('have.length', 1);

    // Vérifie que le nouvel étudiant n'existe pas encore.
    cy.contains('tbody tr', newStudent.login)
      .should('not.exist');

    // Clique sur le bouton d'ajout d'un étudiant.
    cy.contains('button', 'Ajouter un étudiant').click();

    // Vérifie la navigation vers le formulaire.
    cy.location('pathname').should('eq', '/register');

    // Vérifie le paramètre permettant de déterminer
    // la destination après la création.
    cy.location('search').should('eq', '?from=students');

    // Renseigne le formulaire.
    cy.get('input[formControlName="firstName"]')
      .type(newStudent.firstName);

    cy.get('input[formControlName="lastName"]')
      .type(newStudent.lastName);

    cy.get('input[formControlName="login"]')
      .type(newStudent.login);

    cy.get('input[formControlName="password"]')
      .type(newStudent.password);

    // Prépare la vérification du message de confirmation.
    const alertSpy = cy.stub();

    cy.on('window:alert', alertSpy);

    // Soumet le formulaire.
    cy.contains('button', 'Register').click();

    // Vérifie les données envoyées au backend.
    cy.wait('@createStudentRequest').then((interception) => {

      expect(interception.request.body)
        .to.deep.equal(newStudent);

      expect(interception.response?.statusCode)
        .to.equal(201);

    });

    // Vérifie le message de confirmation.
    cy.wrap(alertSpy).should(
      'have.been.calledOnceWith',
      'Inscription réussie !'
    );

    // Vérifie le retour vers la liste des étudiants.
    cy.location('pathname').should('eq', '/students');

    // Attend la récupération de la liste actualisée.
    cy.wait('@studentsRequest');

    // Vérifie que la liste contient désormais deux étudiants.
    cy.get('tbody tr').should('have.length', 2);

    // Vérifie les informations du nouvel étudiant.
    cy.contains('tbody tr', newStudent.login)
      .should('be.visible')
      .and('contain.text', newStudent.firstName)
      .and('contain.text', newStudent.lastName);

  });

});
