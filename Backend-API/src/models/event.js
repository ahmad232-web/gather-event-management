import mongoose from "mongoose";
import paginate from "mongoose-paginate-v2";

const eventSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    clientId: String,
    date: String,
    time: String,
    venue: String,
    createdAt: String,
    updatedAt: String,
  },
  { timestamps: true }
);

eventSchema.plugin(paginate);

export default mongoose.model("Event", eventSchema);
