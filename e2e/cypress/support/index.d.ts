declare namespace Cypress {
    interface Chainable {
        createGame(): Chainable<void>;
        adminLogin(): Chainable<void>;
        setupHostPlayer(name: string): Chainable<void>;
        setupHostPresenter(): Chainable<void>;
        configureSettings(): Chainable<void>;
        startGame(): Chainable<void>;
        submitAnswer(): Chainable<void>;
        nextRound(): Chainable<void>;
        playAllRounds(rounds: number): Chainable<void>;
    }
}
