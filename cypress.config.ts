import { defineConfig } from 'cypress';

export default defineConfig({

  e2e: {

    // Adresse de l'application Angular.
    baseUrl: 'http://localhost:4200',

    // Emplacement des fichiers de tests E2E.
    specPattern: 'cypress/e2e/**/*.cy.ts',

    // Fichier de support commun aux tests E2E.
    supportFile: 'cypress/support/e2e.ts',

    // Garantit l'indépendance des tests.
    testIsolation: true,

    // Capture d'écran automatique en cas d'échec.
    screenshotOnRunFailure: true,

    // Enregistrement vidéo des tests.
    video: true,

    // Configuration de la collecte de couverture.
    setupNodeEvents(on, config) {

      // Enregistre les tâches de collecte de couverture.
      require('@cypress/code-coverage/task')(on, config);

      // Retourne la configuration Cypress mise à jour.
      return config;
    },
  },
});