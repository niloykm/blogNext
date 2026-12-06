import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

const emailSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const EmailModel = models.email || model("email", emailSchema);
export default EmailModel;
