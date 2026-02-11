import { expect, test, vi } from "vitest";
import SuperTest from "supertest";
import { createSettings } from "../../setup/factories";
import { app, lobbyService } from "../../../src/start";
import { GameMode } from "../../../../shared/game/model";
import { CreateResponse, ErrorResponse, SettingsRequest } from "../../../../shared/game/api";
import { MIN_ROUNDS } from "../../../../shared/constants";

const request = SuperTest(app);

// Happy Paths
test("/game/settings correctly updates settings and broadcast them", async () => {
    const res1 = await request.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const broadcastSpy = vi.spyOn(lobbyService["broadcaster"], "sendToRoom");

    const settings = createSettings({ roundCount: 21, roundDurationSeconds: 45 });
    const mode = GameMode.Interval;
    const settingsRequest: SettingsRequest = { hostId: body1.hostId, mode, settings };

    const res2 = await request.post(`/game/settings/${body1.code}`).send(settingsRequest);

    expect(res2.status).toBe(200);
    expect(broadcastSpy).toHaveBeenCalledOnce();
    expect(broadcastSpy).toHaveBeenCalledWith(body1.code, "settings-updated", mode, settings);
});

// Error Paths
test("/game/settings returns 404 if game is not found", async () => {
    const res1 = await request.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const settings = createSettings();
    const mode = GameMode.Interval;
    const settingsRequest: SettingsRequest = { hostId: body1.hostId, mode, settings };

    const invalidCode = "1111";
    const res2 = await request.post(`/game/settings/${invalidCode}`).send(settingsRequest);

    expect(res2.status).toBe(404);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/settings returns 403 if hostId is wrong", async () => {
    const res1 = await request.post("/game/create").send();
    const body1 = res1.body as CreateResponse;

    const settings = createSettings();
    const mode = GameMode.Interval;
    const wrongHostId = "1111";
    const settingsRequest: SettingsRequest = { hostId: wrongHostId, mode, settings };

    const res2 = await request.post(`/game/settings/${body1.code}`).send(settingsRequest);

    expect(res2.status).toBe(403);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});

test("/game/settings returns 400 if settings are invalid", async () => {
    const res1 = await request.post("/game/create").send();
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

    const res2 = await request.post(`/game/settings/${body1.code}`).send(settingsRequest);

    expect(res2.status).toBe(400);
    expect((res2.body as ErrorResponse).error).toBeDefined();
});
