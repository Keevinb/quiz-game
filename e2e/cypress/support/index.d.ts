declare namespace Cypress {
    interface Chainable {
        createGame(): Chainable<void>;
    }
}
