describe("Join game", () => {
    it("should join game with a valid code", () => {
        cy.request("POST", "http://dat076.cse.chalmers.se:5025/game/create").then((res) => {
            const code = res.body.code;

            cy.visit("/");
            cy.contains("Join Game").click();

            cy.get("input#playername").type("Kevin");
            cy.get("input#code").type(`${code}`);

            cy.get(".p-dialog-footer").contains("Join").click();
        });
    });

    it("should not join game with wrong code", () => {
        cy.request("POST", "http://dat076.cse.chalmers.se:5025/game/create").then((_res) => {
            cy.visit("/");
            cy.contains("Join Game").click();

            cy.get("input#playername").type("Kevin");
            cy.get("input#code").type("2345");

            cy.get(".p-dialog-footer").contains("Join").click();

            cy.get(".p-toast").should("be.visible");
            cy.get(".p-toast").should("contain", "Error");
        });
    });
});
