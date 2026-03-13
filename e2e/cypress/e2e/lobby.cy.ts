describe("LobbyView", () => {
    it("host should be able to switch to player-host", () => {
        cy.createGame();
        cy.setupHostPlayer("Jesper");
        cy.get(".pi-user").should("have.class", "text-emerald-400");
    });

    it("host should be able to switch back to presenter-host", () => {
        cy.createGame();
        cy.setupHostPlayer("Fred");
        cy.setupHostPresenter();
        cy.get(".pi-desktop").should("have.class", "text-sky-400");
    });

    it("host should be able to change round count and time limit", () => {
        cy.createGame();
        cy.configureSettings();
        cy.get(".pi-question-circle").parent().find("span").should("have.text", "6");
        cy.get(".pi-stopwatch").parent().find("span").should("have.text", "15");
    });

    it("host should be able to start the game", () => {
        cy.createGame();
        cy.setupHostPlayer("Fred");
        cy.configureSettings();
        cy.startGame();
        cy.contains("Lock in answer").should("be.visible");
    });

    it("user should be able to leave the lobby", () => {
        cy.createGame();
        cy.contains("Leave").click();
        cy.contains("Are you sure you want to leave?").should("be.visible");
        cy.contains("button", "Yes").click();
        cy.url().should("eq", Cypress.config().baseUrl + "/");
        cy.contains("Create Game").should("be.visible");
    });
});
