import type { Request, Response } from "express";
import { Board } from "../models/Board.js";
import { Card } from "../models/Card.js";

export const createCard = async (req: Request, res: Response) => {
  try {
    const { boardId } = req.params;
    const { title, description } = req.body;

    if (typeof boardId !== "string") {
      return res.status(400).json({ message: "Invalid board ID" });
    }

    if (typeof title !== "string" || title === "") {
      return res.status(400).json({ message: "Invalid card title" });
    }

    const board = await Board.findOne({
      publicId: boardId,
    });

    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }

    const order = await Card.countDocuments({
      boardId: board._id,
      status: "todo",
    });

    const card = await Card.create({
      boardId: board._id,
      title,
      description,
      order,
    });

    return res.status(201).json(card);
  } catch {
    return res.status(500).json({ message: "Failed to create card" });
  }
};

export const deleteCard = async (req: Request, res: Response) => {
  try {
    const { cardId } = req.params;

    if (typeof cardId !== "string") {
      return res.status(400).json({ message: "Invalid card ID" });
    }

    const card = await Card.findByIdAndDelete(cardId);

    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }

    return res.status(200).json({
      message: "Card deleted",
    });
  } catch {
    return res.status(500).json({ message: "Failed to delete card" });
  }
};

export const updateCard = async (req: Request, res: Response) => {
  try {
    const { cardId } = req.params;
    const { title, description, status, order } = req.body;

    if (typeof cardId !== "string") {
      return res.status(400).json({ message: "Invalid card ID" });
    }

    const card = await Card.findByIdAndUpdate(
      cardId,
      {
        title,
        description,
        status,
        order,
      },
      {
        new: true,
      },
    );

    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }

    return res.status(200).json(card);
  } catch {
    return res.status(500).json({
      message: "Failed to update card",
    });
  }
};
