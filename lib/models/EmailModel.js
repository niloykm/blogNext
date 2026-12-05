import mongoose from "mongoose";

const { model, models, Schema } = mongoose;

const emailSchema = new Schema({
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const EmailModel = models.email || model("email", emailSchema);

export default EmailModel;
