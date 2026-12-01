const { createBuilder } = require('@angular-devkit/architect');
const { buildApplication } = require('@angular/build');
const path = require('node:path');

module.exports = createBuilder(async function* (options, context) {

    // Récupération de la configuration Angular dédiée à la couverture.
    const buildOptions = await context.getTargetOptions({
        project: context.target.project,
        target: 'build',
        configuration: 'coverage'
    });

    // Définition du périmètre du code applicatif.
    const sourceRoot = path.resolve(context.workspaceRoot, 'src');

    // Sélection des fichiers à instrumenter.
    const instrumentForCoverage = (filename) => {

        const relativePath = path
            .relative(sourceRoot, path.resolve(filename))
            .replace(/\\/g, '/');

        return (
            !relativePath.startsWith('../') &&
            !path.isAbsolute(relativePath) &&
            relativePath.endsWith('.ts') &&
            !relativePath.endsWith('.spec.ts') &&
            !relativePath.endsWith('.d.ts')
        );
    };

    context.logger.info(
        'Compilation Angular avec instrumentation Istanbul'
    );

    // Compilation avec le mécanisme d'instrumentation Angular.
    yield* buildApplication(
        {
            ...buildOptions,
            instrumentForCoverage
        },
        context
    );
});