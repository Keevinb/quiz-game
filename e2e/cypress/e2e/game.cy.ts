describe("GameView", () => {
    it("player should be able to submit an answer", () => {
        cy.createGame();
        cy.setupHostPlayer("Kevin");
        cy.configureSettings();
        cy.startGame();
        cy.submitAnswer();
    });

    it("host should be able to advance to next round", () => {
        cy.createGame();
        cy.setupHostPlayer("Jesper");
        cy.configureSettings();
        cy.startGame();
        cy.submitAnswer();
        cy.nextRound();
        cy.contains("Lock in answer").should("be.visible");
    });

    it("game should show finished phase after all rounds", () => {
        cy.createGame();
        cy.setupHostPlayer("Fred");
        cy.configureSettings();
        cy.startGame();
        cy.playAllRounds(6);
        cy.get("#first-place").should("exist");
    });

    it("user should be able to play again after finishing", () => {
        cy.createGame();
        cy.setupHostPlayer("Carl");
        cy.configureSettings();
        cy.startGame();
        cy.playAllRounds(6);
        cy.contains("Play Again").should("be.visible").click();
        cy.url().should("include", "/lobby/");
        cy.contains("Start Game").should("be.visible");
    });

    it("user should be able to go home after finishing", () => {
        cy.createGame();
        cy.setupHostPlayer("Carl");
        cy.configureSettings();
        cy.startGame();
        cy.playAllRounds(6);
        cy.contains("Home").should("be.visible").click();
        cy.url().should("eq", Cypress.config().baseUrl + "/");
        cy.contains("Create Game").should("be.visible");
    });
});
