describe("Login as admin", () => {
    
    it("should write the correct credentials and succeed to login", () => {
        cy.visit("/login");
        //Have to use this deprecated Cypress.env because it won't work without it.
        const username = Cypress.env('ADMIN_USERNAME');
        const password = Cypress.env('ADMIN_PASSWORD');
        cy.get("input#username").type(username);
        cy.get("input#password").type(password);
        cy.get("button").contains("Login").click();
    });
});
