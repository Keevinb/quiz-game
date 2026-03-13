describe("Login as admin", () => {
    
    it("should write the correct credentials and succeed to login", () => {
        cy.visit("/login");
        //Have to use this deprecated Cypress.env because it won't work without it.
        const username = Cypress.env('ADMIN_USERNAME');
        const password = Cypress.env('ADMIN_PASSWORD');
        cy.get("input#username").type(username);
        cy.get("input#password").type(password);
        cy.get("button").contains("Login").click();
        cy.url().should("include", "/admin");
    });
    it("should not write the correct credentials and fail to login", () => {
        cy.visit("/login");
        cy.get("input#username").type("Kevin");
        cy.get("input#password").type("1234");
        cy.get("button").contains("Login").click();
        cy.get(".p-toast").should("be.visible");
        cy.get(".p-toast").should("contain", "Error");
        cy.url().should("include", "/login");
    });
});
