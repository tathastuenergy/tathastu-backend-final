const express = require('express');
const validate = require('../../middlewares/validate');
const auth = require('../../middlewares/auth');
const catchAsync = require('../../utils/catchAsync');
const { ExpenseController } = require('../../controllers');
const imageUpload = require('../../middlewares/imageUpload');

const router = express.Router();

router.post('/create', imageUpload.single("image"), validate(ExpenseController.createExpense.validation), catchAsync(ExpenseController.createExpense.handler));
router.put(
    "/update/:id",
    imageUpload.single("image"),
    validate(ExpenseController.updateExpense.validation),
    catchAsync(ExpenseController.updateExpense.handler)
);
router.get('/getall', catchAsync(ExpenseController.getAllExpense.handler));
router.get('/getById/:id', catchAsync(ExpenseController.getExpenseById.handler));
router.delete('/delete/:id', catchAsync(ExpenseController.deleteExpense.handler));

module.exports = router;