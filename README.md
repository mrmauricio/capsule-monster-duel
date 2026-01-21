# Capsule Monsters Game

Um jogo tático por turnos estilo Yu-Gi-Oh Capsule Monsters Coliseum, simplificado e desenvolvido com Angular + PixiJS.

## Características

- Jogo por turnos (Player vs CPU)
- Tabuleiro 8x8
- 4 peças de cada lado com diferentes tipos e habilidades
- Sistema de combate com cálculo de dano
- IA básica para o oponente CPU
- Interface visual com PixiJS

## Tecnologias

- **Angular 19**: Framework frontend
- **PixiJS 8**: Engine de renderização 2D
- **TypeScript**: Linguagem de programação
- **RxJS**: Gerenciamento de estado reativo

## Estrutura do Projeto

```
src/app/
├── core/           # Serviços core (engine, state, events)
├── board/          # Lógica e renderização do tabuleiro
├── pieces/         # Gerenciamento e renderização de peças
├── battle/          # Sistema de combate e turnos
├── ai/             # Lógica de IA para CPU
├── ui/              # Componentes de interface
├── game/            # Componente principal do jogo
└── utils/           # Utilitários e constantes
```

## Como Jogar

1. Selecione uma peça clicando nela
2. Clique em um tile válido (azul) para mover
3. Clique em uma peça inimiga (vermelho) para atacar
4. Use o botão "End Turn" para passar o turno
5. Elimine todas as peças inimigas para vencer!

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
