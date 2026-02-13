import { expect, test, vi } from "vitest";
import SuperTest from "supertest";
import { createSettings } from "../../setup/factories";
import { app, lobbyService } from "../../../src/start";
import { GameMode } from "../../../../shared/game/model";
import { CreateResponse, ErrorResponse, SettingsRequest } from "../../../../shared/game/api";
import { MIN_ROUNDS } from "../../../../shared/constants";

// Happy Paths
test("/game/settings correctly updates settings and broadcast them", async () => {
    const agent = SuperTest.agent(app);

    // create a game with the agent which saves the id the agents' session
    const res1 = await agent.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const broadcastSpy = vi.spyOn(lobbyService["broadcaster"], "sendToRoom");

    const settings = createSettings({ roundCount: 21, roundDurationSeconds: 45 });
    const mode = GameMode.Interval;
    const settingsRequest: SettingsRequest = { hostId: body1.hostId, mode, settings };

    // change setting using the same agent which will have the hosts' id stored in it's session
    const res2 = await agent.post(`/game/settings/${body1.code}`).send(settingsRequest);

    expect(res2.status).toBe(200);
    expect(broadcastSpy).toHaveBeenCalledOnce();
    expect(broadcastSpy).toHaveBeenCalledWith(body1.code, "settings-updated", mode, settings);
});

// Error Paths
test("/game/settings returns 404 if game is not found", async () => {
    const agent = SuperTest.agent(app);

    const res1 = await agent.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const settings = createSettings();
    const mode = GameMode.Interval;
    const settingsRequest: SettingsRequest = { hostId: body1.hostId, mode, settings };

    const invalidCode = "1111";
    const res2 = await agent.post(`/game/settings/${invalidCode}`).send(settingsRequest);

    expect(res2.status).toBe(404);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/settings returns 403 if hostId is wrong", async () => {
    const hostAgent = SuperTest.agent(app);

    // create a game with host agent
    const res1 = await hostAgent.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const settings = createSettings();
    const mode = GameMode.Interval;
    const wrongHostId = "1111";
    const settingsRequest: SettingsRequest = { hostId: wrongHostId, mode, settings };

    // join the game with player agent
    const playerAgent = SuperTest.agent(app);
    await playerAgent.post(`/game/join/${body1.code}`).send({ playerName: "Kevin" });

    // try to start the game with player agent which will use the players' session and the playerId stored in their session
    const res2 = await playerAgent.post(`/game/settings/${body1.code}`).send(settingsRequest);

    expect(res2.status).toBe(403);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/settings returns 400 if settings are invalid", async () => {
    const agent = SuperTest.agent(app);

    const res1 = await agent.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const invalidSettings = createSettings({
        roundCount: MIN_ROUNDS - 1,
    });
    const mode = GameMode.Interval;
    const settingsRequest: SettingsRequest = {
        hostId: body1.hostId,
        mode,
        settings: invalidSettings,
    };

    const res2 = await agent.post(`/game/settings/${body1.code}`).send(settingsRequest);

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});
