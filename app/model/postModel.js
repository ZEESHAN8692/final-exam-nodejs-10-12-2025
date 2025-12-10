import mongoose from "mongoose";
import joi from "joi";


const postValidation = joi.object({
    title: joi.string().required(),
    content: joi.string().required(),
    categoryId: joi.string().required(),
    tags: joi.alternatives().try(
        joi.string(),
        joi.array().items(joi.string())
    ).optional()
});

const PostSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    image: { type: String, default: "" },
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true
    },
    tags: {
        type: [String],
        default: []
    },

    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", },

    likes: { type: Number, default: 0 },
    likedBy: [ 
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const PostModel = mongoose.model("Post", PostSchema);
export { PostModel, postValidation };

