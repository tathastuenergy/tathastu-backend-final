const mongoose = require("mongoose");
const { toJSON } = require("./plugins");

const expenseSchema = mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true,
        },
        expense_purpose: {
            type: String,
            trim: true,
        },
        date: {
            type: Date,
            required: true,
            default: Date.now,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        image: {
            url: {
                type: String,
                default: "",
            },
            public_id: {
                type: String,
                default: "",
            },
        },
    },
    {
        timestamps: true,
    }
);

expenseSchema.plugin(toJSON);

const Expense = mongoose.model("Expense", expenseSchema);
module.exports = Expense;