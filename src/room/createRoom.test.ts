import { describe, it, expect } from "vitest";
import { MAX_NAME_LENGTH, ROOM_CODE_LENGTH } from "@/constants";
import { host } from "@fixtures";
import { RoomError, type PlayerConfig } from "@types";
import { createRoom } from "./createRoom";

const playerConfig: PlayerConfig = { name: host.name, color: host.color };

describe("createRoom", () => {
  it("creates a room waiting to start with its creator as host", () => {
    const { room, error } = createRoom({ playerConfig, token: host.token });

    expect(error).toBeNull();
    expect(room).toMatchObject({
      hostToken: host.token,
      members: [host],
      game: null,
      logs: [],
    });
  });

  it.each([
    { roll: "lowest", randomValue: 0, character: "A" },
    { roll: "highest", randomValue: 0.999, character: "9" },
  ])(
    "builds the code with the $roll random value",
    ({ randomValue, character }) => {
      const { room } = createRoom({
        playerConfig,
        token: host.token,
        random: () => randomValue,
      });

      expect(room?.code).toBe(character.repeat(ROOM_CODE_LENGTH));
    },
  );

  it("removes the spaces around the name", () => {
    const { room } = createRoom({
      playerConfig: { ...playerConfig, name: `  ${host.name}  ` },
      token: host.token,
    });

    expect(room?.members[0].name).toBe(host.name);
  });

  it.each([
    { reason: "an empty name", name: "   " },
    { reason: "a long name", name: "a".repeat(MAX_NAME_LENGTH + 1) },
  ])("rejects $reason", ({ name }) => {
    expect(
      createRoom({ playerConfig: { ...playerConfig, name }, token: host.token }),
    ).toEqual({ room: null, error: RoomError.invalidName });
  });

  it("rejects a color that is not in the list", () => {
    expect(
      createRoom({
        playerConfig: { ...playerConfig, color: "#000000" },
        token: host.token,
      }),
    ).toEqual({ room: null, error: RoomError.invalidColor });
  });
});
