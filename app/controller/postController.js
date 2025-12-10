import { PostModel, postValidation } from "../model/postModel.js";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";

class PostController {
    async getAllPosts(req, res) {
        try {
            const posts = await PostModel.aggregate([
                {
                    $lookup: {
                        from: "categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "category",
                    },
                },
                { $unwind: "$category" },

                {
                    $lookup: {
                        from: "users",
                        localField: "authorId",
                        foreignField: "_id",
                        as: "author",
                    },
                },
                { $unwind: "$author" },

                {
                    $project: {
                        title: 1,
                        content: 1,
                        image: 1,
                        tags: 1,
                        likes: 1,
                        createdAt: 1,
                        updatedAt: 1,
                        "category._id": 1,
                        "category.name": 1,
                        "author._id": 1,
                        "author.name": 1,
                        "author.email": 1,
                    }
                }
            ]);

            return res.status(200).json({
                success: true,
                data: posts,
                message: "Posts fetched successfully",
            });
        } catch (err) {
            return res.status(500).json({status: false, error: err.message });
        }

    }

    async getPostById(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id))
                return res.status(400).json({ message: "Invalid ID" });

            const objectId = new mongoose.Types.ObjectId(id);

            const post = await PostModel.aggregate([
                { $match: { _id: objectId } },

                {
                    $lookup: {
                        from: "categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "category",
                    }
                },
                { $unwind: "$category" },

                {
                    $lookup: {
                        from: "users",
                        localField: "authorId",
                        foreignField: "_id",
                        as: "author",
                    }
                },
                { $unwind: "$author" },
            ]);

            if (!post.length)
                return res.status(404).json({ message: "Post not found" });

            return res.status(200).json({ success: true, data: post[0] , message: "Post fetched successfully"});

        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    async createPost(req, res) {
        try {
            const { error } = postValidation.validate(req.body);
            if (error)
                return res.status(400).json({ error: error.details[0].message });

            let imagePath = "";
            if (req.file) {
                imagePath = `/uploads/${req.file.filename}`;
            }

            const post = await PostModel.create({
                ...req.body,
                image: imagePath,
                authorId: req.user._id,
                createdAt: new Date(),
            });

            return res.status(201).json({
                success: true,
                message: "Post created successfully",
                data: post,
            });

        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    async updatePost(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id))
                return res.status(400).json({ message: "Invalid ID" });

            const post = await PostModel.findById(id);
            if (!post) return res.status(404).json({ message: "Post not found" });

            // Delete old image if new uploaded
            if (req.file) {
                if (post.image) {
                    const oldPath = path.join("public", post.image);
                    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
                }
                post.image = `/uploads/${req.file.filename}`;
            }

            post.title = req.body.title || post.title;
            post.content = req.body.content || post.content;
            post.categoryId = req.body.categoryId || post.categoryId;
            post.tags = req.body.tags || post.tags;
            post.updatedAt = new Date();

            await post.save();

            return res.status(200).json({
                success: true,
                message: "Post updated successfully",
                data: post,
            });

        } catch (err) {
            return res.status(500).json({ error: err.message });
        }

    }

    async deletePost(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id))
                return res.status(400).json({ message: "Invalid ID" });

            const post = await PostModel.findById(id);
            if (!post) return res.status(404).json({ message: "Post not found" });

            // delete image file from server
            if (post.image) {
                const imgPath = path.join("public", post.image);
                if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
            }

            await PostModel.findByIdAndDelete(id);

            return res.status(200).json({
                success: true,
                message: "Post deleted successfully",
            });

        } catch (err) {
            return res.status(500).json({ error: err.message });
        }

    }
}

export default new PostController();