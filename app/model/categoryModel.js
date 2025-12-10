import mongoose from "mongoose";
import Joi from "joi";

const categoryValidation = Joi.object({
    name: Joi.string().required(),
    description: Joi.string().required(),
});


const CategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const CategoryModel = mongoose.model("Category", CategorySchema);
export {CategoryModel, categoryValidation};
