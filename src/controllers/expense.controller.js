const httpStatus = require("http-status");
const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const Joi = require("joi");
const { Customer, Expense } = require("../models");
const {
    uploadToCloudinary,
    deleteFromCloudinary,
} = require("../utils/cloudinaryUpload");

const createExpense = {
    validation: {
        body: Joi.object().keys({
            customerId: Joi.string().required(),
            expense_purpose: Joi.string().allow(""),
            date: Joi.date().required(),
            amount: Joi.number().min(0).required(),
            image: Joi.string().uri().allow("").optional(),
        }),
    },

    handler: async (req, res) => {
        try {
            const { customerId } = req.body;

            // 🔍 Check customer exists
            const customer = await Customer.findById(customerId);
            if (!customer) {
                throw new ApiError(httpStatus.BAD_REQUEST, "Customer not found");
            }

            let image = null;

            if (req.file) {
                const uploadResult = await uploadToCloudinary(req.file.path, "uploads");

                image = {
                    url: uploadResult.secure_url,
                    public_id: uploadResult.public_id,
                };
            }

            const expense = await Expense.create({ ...req.body, image });

            return res.status(httpStatus.CREATED).json({
                success: true,
                message: "Expense created successfully!",
                data: expense,
            });
        } catch (error) {
            return res.status(error.statusCode || 500).json({
                success: false,
                message: error.message || "Failed to create expense",
            });
        }
    },
};

const updateExpense = {
    validation: {
        body: Joi.object().keys({
            customerId: Joi.string().required(),
            expense_purpose: Joi.string().allow(""),
            date: Joi.date().required(),
            amount: Joi.number().min(0).required(),
            image: Joi.string().uri().allow("").optional(),
        }),
    },

    handler: async (req, res) => {
        try {
            const { id } = req.params;

            const { customerId } = req.body;

            const expense = await Expense.findById(id);
            if (!expense) {
                throw new ApiError(httpStatus.NOT_FOUND, "Expense not found");
            }

            const customer = await Customer.findById(customerId);
            if (!customer) {
                throw new ApiError(httpStatus.BAD_REQUEST, "Customer not found");
            }

            if (req.file) {
                if (expense.image?.public_id) {
                    await deleteFromCloudinary(expense.image.public_id);
                }

                const uploadResult = await uploadToCloudinary(req.file.path, "uploads");
                req.body.image = {
                    url: uploadResult.secure_url,
                    public_id: uploadResult.public_id,
                };
            }

            const updatedExpense = await Expense.findByIdAndUpdate(
                id,
                { $set: req.body },
                { new: true }
            );

            return res.status(httpStatus.OK).json({
                success: true,
                message: "Expense updated successfully!",
                data: updatedExpense,
            });
        } catch (error) {
            return res.status(error.statusCode || 500).json({
                success: false,
                message: error.message || "Failed to update expense",
            });
        }
    }
};

const getAllExpense = {
    handler: async (req, res) => {
        try {
            const expense = await Expense.find()
                .populate("customerId")
                .sort({ createdAt: -1 });

            return res.status(httpStatus.OK).json({
                success: true,
                message: "Expense fetched successfully!",
                data: expense,
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch expense",
            });
        }
    },
};

const getExpenseById = {
    validation: {
        params: Joi.object().keys({
            id: Joi.string().required(),
        }),
    },

    handler: async (req, res) => {
        try {
            const { id } = req.params;

            const expense = await Expense.findById(id)
                .populate("customerId")

            if (!expense) {
                throw new ApiError(httpStatus.NOT_FOUND, "Expense not found");
            }

            return res.status(httpStatus.OK).json({
                success: true,
                message: "Expense fetched successfully!",
                data: expense,
            });
        } catch (error) {
            return res.status(error.statusCode || 500).json({
                success: false,
                message: error.message || "Failed to fetch expense",
            });
        }
    },
};

const deleteExpense = {
    handler: async (req, res) => {
        try {
            const { id } = req.params;
            const expense = await Expense.findById(id);

            if (!expense) {
                return res.status(404).send({ message: "Expense not found" });
            }

            await Expense.findByIdAndDelete(id);
            res.status(200).send({ message: "Expense deleted successfully" });
        } catch (error) {
            console.error(error);
            res.status(500).send({ message: "Error deleting Expense" });
        }
    },
};

module.exports = {
    createExpense,
    updateExpense,
    getAllExpense,
    getExpenseById,
    deleteExpense,
};