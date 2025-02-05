import { model, models, Schema } from "mongoose";

const emailSchema = Schema({
  email: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now(),
  },
});

const EmailModel = models.email || model("email", emailSchema);

export default EmailModel;
