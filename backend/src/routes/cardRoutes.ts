import { Router } from "express";
import {
  createCard,
  deleteCard,
  updateCard,
} from "../controllers/cardController.js";

const router = Router();

router.post("/:boardId/cards", createCard);
router.patch("/cards/:cardId", updateCard);
router.delete("/cards/:cardId", deleteCard);

export default router;
