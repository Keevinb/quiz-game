describe("Create game", () => {
    it("should create a game and move to the lobby", () => {
        cy.createGame();
        cy.url().should("include", "/lobby/");
        cy.contains("Start Game").should("be.visible");
    });
});
