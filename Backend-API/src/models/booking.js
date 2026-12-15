import mongoose from "mongoose";
import paginate from "mongoose-paginate-v2";

const bookingSchema = new mongoose.Schema(
  {
    id: String,
    clientId: String,
    eventId: String,
    date: String,
    guests: Number,
    amount: Number,
    payment: String,
    status: String,
    createdAt: String,
    updatedAt: String,
  },
 { timestamps: true} 
);

bookingSchema.plugin(paginate);

export default mongoose.model("Booking", bookingSchema);
