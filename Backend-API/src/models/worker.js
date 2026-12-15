import mongoose from "mongoose";
import paginate from "mongoose-paginate-v2";

const workerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    phone: { type: String, trim: true, maxlength: 40 },
    label: { type: String, trim: true, maxlength: 80 },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      sparse: true,
    },
  },
  { timestamps: true },
);

workerSchema.plugin(paginate);

export default mongoose.model("Worker", workerSchema);
