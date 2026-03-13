describe("Create a question as admin", () => {
    it("should create a question", () => {
        cy.adminLogin();
        cy.get(".pi-plus").click();
        cy.get(".p-dialog").should("be.visible");
        cy.get("textarea").focus().type("test123");
        cy.get("input").focus().type("10");
        cy.get("div#difficulty").click();
        cy.get(".p-select-overlay").contains("hard").click();
        cy.get("button").contains("Save").click();
        cy.get(".p-dialog").should("not.exist");
    });

    //Error paths
    it("should fail to create a question because text is to short", () => {
        cy.adminLogin();
        cy.get(".pi-plus").click();
        cy.get(".p-dialog").should("be.visible");
        cy.get("textarea").focus().type("test");
        cy.get("input").focus().type("10");
        cy.get("button").contains("Save").click();
        cy.get(".p-message").should("be.visible");
        cy.get(".p-message").should("contain", "Question length must be longer than 4 characters");
    });
    it("should fail to create question because answer is invalid", () => {
        cy.adminLogin();
        cy.get(".pi-plus").click();
        cy.get(".p-dialog").should("be.visible");
        cy.get("textarea").focus().type("test123");
        cy.get("input").focus().press(Cypress.Keyboard.Keys.BACKSPACE);
        cy.get("button").contains("Save").click();
        cy.get(".p-message").should("be.visible");
        cy.get(".p-message").should("contain", "Answer is required");
    });
});

describe("Edit a question as admin", () => {
    it("should edit a question", () => {
        cy.adminLogin();
        cy.contains("test123").parent().find(".pi-pen-to-square").click();
        cy.get(".p-dialog").should("be.visible");
        cy.get("textarea").focus().clear().type("Edited test question", { force: true });
        cy.get("input").focus().clear().type("20");
        cy.get("div#difficulty").click();
        cy.get(".p-select-overlay").contains("easy").click();
        cy.get("button").contains("Save").click();
        cy.get(".p-dialog").should("not.exist");
        cy.contains("test123").should("not.exist");
        cy.contains("Edited test question").should("be.visible");
    });
    //Error paths already covered in create question use case since it uses the same dialog
});

describe("Delete a question as admin", () => {
    it("should delete a question", () => {
        cy.adminLogin();
        cy.contains("Edited test question").parent().find(".pi-trash").click();
        cy.get(".p-confirmdialog").should("be.visible");
        cy.get("button").contains("Yes").click();
        cy.contains("Edited test question").should("not.exist");
    });
});
