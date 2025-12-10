import { PostModel } from "../model/postModel.js";

class LikeController {
    async createLike(req, res) {
        try {
            const { postId } = req.params;
            const userId = req.user._id; 

            const post = await PostModel.findById(postId);
            if (!post) return res.status(404).json({ message: "Post not found" });

            const alreadyLiked = post.likedBy.includes(userId);

            if (alreadyLiked) {
                post.likedBy.pull(userId);
                post.likes = post.likedBy.length;
                await post.save();

                return res.status(200).json({
                    success: true,
                    message: "Post unliked",
                    likes: post.likes
                });
            } else {
                post.likedBy.push(userId);
                post.likes = post.likedBy.length;
                await post.save();

                return res.status(200).json({
                    success: true,
                    message: "Post liked",
                    likes: post.likes
                });
            }

        } catch (error) {
            return res.status(500).json({ error: error.message });
        }

    }
}

export default new LikeController();