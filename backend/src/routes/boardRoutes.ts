import { Router } from "express";
import {
  createBoard,
  getBoard,
  updateBoard,
  deleteBoard,
} from "../controllers/boardController.js";

const router = Router();

router.post("/", createBoard);
router.get("/:id", getBoard);
router.patch("/:id", updateBoard);
router.delete("/:id", deleteBoard);

export default router;
