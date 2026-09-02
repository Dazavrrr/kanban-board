import express from "express";
import cors from "cors";
import boardRoutes from "./routes/boardRoutes.js";
import cardRoutes from "./routes/cardRoutes.js";

export const app = express();

app.use(cors());
app.use(express.json());

app.use("/boards", boardRoutes);
app.use("/boards", cardRoutes);
