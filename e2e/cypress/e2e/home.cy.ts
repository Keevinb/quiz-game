describe("HomeView", () => {
    it("should create a game and move to the lobby when pressing Create Game button", () => {
        cy.createGame();
        cy.contains("Start Game").should("be.visible");
    });

    it("should join game when clicking Join Game button and filling in valid name and code", () => {
        cy.request("POST", "http://dat076.cse.chalmers.se:5025/game/create").then((res) => {
            const code = res.body.code;

            cy.visit("/");
            cy.contains("Join Game").click();

            cy.get("input#playername").type("Kevin");
            cy.get("input#code").clear().type(`${code}`);

            cy.get(".p-dialog-footer").contains("Join").click();
            cy.contains("span", "Kevin").should("be.visible");
        });
    });

    it("should not join game when filling in wrong code", () => {
        // There is an extremely tiny chance this test fails because the code exists when running against live version
        cy.visit("/");
        cy.contains("Join Game").click();

        cy.get("input#playername").type("Kevin");
        cy.get("input#code").clear().type("2345");

        cy.get(".p-dialog-footer").contains("Join").click();

        cy.get(".p-toast").should("be.visible");
        cy.get(".p-toast").should("contain", "Error");
    });
});
