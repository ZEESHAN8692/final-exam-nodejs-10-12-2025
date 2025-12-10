import CommentModel from "../model/commentSchema.js";


class CommentController {
    async createComment(req, res) {
        try {
            const { postId, authorId, comment } = req.body;

            const newComment = new CommentModel({
                postId,
                authorId,
                comment,
                createdAt: new Date()
            });

            await newComment.save();

            return res.status(201).json({
                success: true,
                data: newComment,
                message: "Comment created successfully"
            });

        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async getAllComments(req, res) {
        try {
            const comments = await CommentModel.aggregate([
                {
                    $lookup: {
                        from: "users",
                        localField: "authorId",
                        foreignField: "_id",
                        as: "author"
                    }
                },
                { $unwind: "$author" },

                {
                    $lookup: {
                        from: "posts",
                        localField: "postId",
                        foreignField: "_id",
                        as: "post"
                    }
                },
                { $unwind: "$post" },

                {
                    $project: {
                        comment: 1,
                        createdAt: 1,
                        "author._id": 1,
                        "author.name": 1,
                        "author.email": 1,
                        "post._id": 1,
                        "post.title": 1
                    }
                }
            ]);

            return res.status(200).json({
                success: true,
                message: "Comments fetched successfully",
                data: comments
            });

        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async getCommentById(req, res) {
        try {
            const id = req.params.id;

            if (!mongoose.isValidObjectId(id))
                return res.status(400).json({ error: "Invalid comment ID" });

            const commentId = new mongoose.Types.ObjectId(id);

            const comment = await CommentModel.aggregate([
                { $match: { _id: commentId } },

                {
                    $lookup: {
                        from: "users",
                        localField: "authorId",
                        foreignField: "_id",
                        as: "author"
                    }
                },
                { $unwind: "$author" },

                {
                    $lookup: {
                        from: "posts",
                        localField: "postId",
                        foreignField: "_id",
                        as: "post"
                    }
                },
                { $unwind: "$post" },

                {
                    $project: {
                        comment: 1,
                        createdAt: 1,
                        "author._id": 1,
                        "author.name": 1,
                        "author.email": 1,
                        "post._id": 1,
                        "post.title": 1
                    }
                }
            ]);

            if (!comment.length)
                return res.status(404).json({ error: "Comment not found" });

            return res.status(200).json({
                success: true,
                message: "Comment fetched successfully",
                data: comment[0]
            });

        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async updateComment(req, res) {
        try {
            const id = req.params.id;

            if (!mongoose.isValidObjectId(id))
                return res.status(400).json({ error: "Invalid comment ID" });

            const updated = await CommentModel.findByIdAndUpdate(
                id,
                req.body,
                { new: true }
            );

            if (!updated)
                return res.status(404).json({ error: "Comment not found" });

            return res.status(200).json({
                message: "Comment updated successfully",
                data: updated
            });

        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async deleteComment(req, res) {
        try {
            const id = req.params.id;

            if (!mongoose.isValidObjectId(id))
                return res.status(400).json({ error: "Invalid comment ID" });

            const deleted = await CommentModel.findByIdAndDelete(id);

            if (!deleted)
                return res.status(404).json({ error: "Comment not found" });

            return res.status(200).json({
                message: "Comment deleted successfully"
            });

        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
}

export default new CommentController();
