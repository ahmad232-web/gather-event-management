import mongoose from "mongoose";
import paginate from "mongoose-paginate-v2";

const taskSchema = new mongoose.Schema(
  {
    id: String,
    eventId: String,
    workerId: String,
    title: String,
    description: String,
    due: String,
    startTime: String,
    priority: String,
    status: String,
    owner: String,
    createdAt: String,
    updatedAt: String,
  },
  { timestamps: true }
);

taskSchema.plugin(paginate);

export default mongoose.model("Task", taskSchema);
