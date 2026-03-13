// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

Cypress.Commands.add("createGame", () => {
    cy.visit("/");
    cy.contains("Create Game").click();
    cy.url().should("include", "/lobby/");
});

Cypress.Commands.add("setupHostPlayer", (name: string) => {
    cy.get(".pi-user").click();
    cy.get("input").type(name);
    cy.contains("Continue").click();
    cy.contains("span", name).should("be.visible");
});

Cypress.Commands.add("setupHostPresenter", () => {
    cy.get(".pi-desktop").click();
});

Cypress.Commands.add("configureSettings", () => {
    // go to 6 questions
    cy.get(".pi-question-circle").parent().find(".pi-caret-left").click();
    cy.get(".pi-question-circle").parent().find(".pi-caret-left").click();
    cy.get(".pi-question-circle").parent().find(".pi-caret-left").click();

    // go to 15 seconds
    cy.get(".pi-stopwatch").parent().find(".pi-caret-left").click();
    cy.get(".pi-stopwatch").parent().find(".pi-caret-left").click();
    cy.get(".pi-stopwatch").parent().find(".pi-caret-left").click();
});

Cypress.Commands.add("adminLogin", () => {
    cy.visit("/login");
    //Have to use this deprecated Cypress.env because it won't work without it.
    const username = Cypress.env("ADMIN_USERNAME");
    const password = Cypress.env("ADMIN_PASSWORD");
    cy.get("input#username").type(username);
    cy.get("input#password").type(password);
    cy.get("button").contains("Login").click();
});

Cypress.Commands.add("startGame", () => {
    cy.contains("Start Game").click();
    cy.url().should("include", "/game/");
});

Cypress.Commands.add("submitAnswer", () => {
    cy.contains("Lock in answer").should("be.visible").click();
    cy.contains("Next Round").should("be.visible");
});

Cypress.Commands.add("nextRound", () => {
    cy.contains("Next Round").should("be.visible").click();
});

Cypress.Commands.add("playAllRounds", (rounds: number) => {
    for (let i = 0; i < rounds; i++) {
        cy.submitAnswer();
        cy.nextRound();
    }
});
