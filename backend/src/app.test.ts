import "dotenv/config";
import request from "supertest";
import mongoose from "mongoose";
import { beforeAll, afterAll, describe, expect, it } from "vitest";

import { app } from "./app.js";
import { connectDB } from "./config/db.js";
import { Board } from "./models/Board.js";

beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe("Board API", () => {
  it("creates a board", async () => {
    const response = await request(app).post("/boards").send({
      name: "Test Board",
    });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe("Test Board");
    expect(response.body.publicId).toBeDefined();

    await Board.deleteOne({
      _id: response.body._id,
    });
  });

  it("gets a board by public ID", async () => {
    const createResponse = await request(app).post("/boards").send({
      name: "Test Board",
    });

    const response = await request(app).get(
      `/boards/${createResponse.body.publicId}`,
    );

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Test Board");
    expect(response.body.cards).toEqual([]);

    await Board.deleteOne({
      _id: createResponse.body._id,
    });
  });

  it("returns 404 for unknown board", async () => {
    const response = await request(app).get(
      "/boards/board-that-does-not-exist",
    );

    expect(response.status).toBe(404);
  });
});
