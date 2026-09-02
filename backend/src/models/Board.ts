import mongoose, { Schema } from "mongoose";

const boardSchema = new Schema(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Board = mongoose.model("Board", boardSchema);
