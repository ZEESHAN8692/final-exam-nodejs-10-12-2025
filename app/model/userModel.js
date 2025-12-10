import Joi from "joi";
import mongoose from "mongoose";

const userValidation = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().required(),
    role: Joi.string().valid("user","author","admin").optional()
 
});


const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    bio: { type: String, default: "" },
    password: { type: String, required: true },
    role: { type: String, enum: ["user","author","admin"], default: "user" },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});


const UserModel = mongoose.model("User", userSchema);

export {
    UserModel,
    userValidation
}