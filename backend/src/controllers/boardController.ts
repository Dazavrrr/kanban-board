import type { Request, Response } from "express";
import { createHash, randomBytes } from "crypto";
import { Board } from "../models/Board.js";
import { Card } from "../models/Card.js";

export const createBoard = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || name === "") {
      return res.status(400).json({ message: "Board name is required" });
    }

    const publicId = createHash("sha256")
      .update(randomBytes(32))
      .digest("hex")
      .slice(0, 32);

    const board = await Board.create({
      name,
      publicId,
    });

    return res.status(201).json(board);
  } catch {
    return res.status(500).json({ message: "Failed to create board" });
  }
};

export const getBoard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      return res.status(400).json({ message: "Invalid board ID" });
    }

    const board = await Board.findOne({
      publicId: id,
    });

    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }

    const cards = await Card.find({
      boardId: board._id,
    }).sort({ order: 1 });

    return res.status(200).json({
      ...board.toObject(),
      cards,
    });
  } catch {
    return res.status(500).json({ message: "Failed to get board" });
  }
};

export const updateBoard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (typeof id !== "string") {
      return res.status(400).json({ message: "Invalid board ID" });
    }

    if (typeof name !== "string" || name === "") {
      return res.status(400).json({ message: "Invalid board name" });
    }

    const board = await Board.findOneAndUpdate(
      { publicId: id },
      { name },
      { new: true },
    );

    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }

    return res.status(200).json(board);
  } catch {
    return res.status(500).json({ message: "Failed to update board" });
  }
};

export const deleteBoard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      return res.status(400).json({ message: "Invalid board ID" });
    }

    const board = await Board.findOneAndDelete({ publicId: id });

    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }

    await Card.deleteMany({ boardId: board._id });

    return res.status(200).json({ message: "Board deleted successfully" });
  } catch {
    return res.status(500).json({ message: "Failed to delete board" });
  }
};
