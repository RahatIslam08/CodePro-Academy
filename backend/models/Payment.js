const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    /* Link to User and Course */
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    /* Payment Details */
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "BDT",
    },
    status: {
      type: String,
      enum: ["Pending", "Success", "Failed", "Cancelled"],
      default: "Pending",
    },

    /* Amaarpay Specific Fields */
    transactionId: {
      type: String,
      required: true,
      unique: true, // This matches Amaarpay's 'tran_id'
    },
    validationId: {
      type: String, // Amaarpay's 'val_id' (received after success)
    },
    gatewayResponse: {
      type: Object, // Store the full callback JSON for debugging
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);