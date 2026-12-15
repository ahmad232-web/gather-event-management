import mongoose from "mongoose";
import paginate from "mongoose-paginate-v2";

const clientSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    email: String,
    phone: String,
    company: String,
    address: String,
    isActive: { type: Boolean, default: true },
    createdAt: String,
    updatedAt: String,
  },
  { timestamps: true }
);

clientSchema.plugin(paginate);

export default mongoose.model("Client", clientSchema);
