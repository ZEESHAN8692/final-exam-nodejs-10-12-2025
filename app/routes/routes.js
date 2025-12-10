import express from "express";
import userController from "../controller/userController.js";
import AuthCheck, { AuthCheckBlockUser } from "../middleware/authCheck.js";
import CategoryController from "../controller/CategoryController.js";
import postController from "../controller/postController.js";
import commentController from "../controller/commentController.js";
import upload from "../middleware/uploadImage.js";
import likeController from "../controller/likeController.js";

const router = express.Router();
// Authentication
router.post("/signup", userController.signup)
router.post("/verify-email", userController.verifyEmail)
router.post("/login", userController.login)
router.post("/logout",AuthCheck, userController.logout)
router.post("/update-profile",AuthCheck, userController.updateProfile)
router.get("/profile",AuthCheck, userController.getProfile)

// Category
router.get("/categories", AuthCheck, CategoryController.getAllCategories)
router.get("/category/:id", AuthCheck, CategoryController.getCategoryById)
router.post("/create-category", AuthCheck,AuthCheckBlockUser, CategoryController.createCategory)
router.put("/update-category/:id", AuthCheck,AuthCheckBlockUser,  CategoryController.updateCategory)
router.delete("/category/:id", AuthCheck,AuthCheckBlockUser,  CategoryController.deleteCategory)

// Post 
router.post("/create-post", AuthCheck,upload.single("image"), postController.createPost)
router.get("/posts", AuthCheck, AuthCheckBlockUser,   postController.getAllPosts)
router.get("/post/:id", AuthCheck, postController.getPostById)
router.put("/update-post/:id", AuthCheck, AuthCheckBlockUser, upload.single("image"), postController.updatePost)
router.delete("/delete-post/:id", AuthCheck, AuthCheckBlockUser,  postController.deletePost)

// Comment

router.post("/create-comment", AuthCheck, commentController.createComment)
router.get("/comments", AuthCheck, commentController.getAllComments)
router.get("/comment/:id", AuthCheck, commentController.getCommentById)
router.put("/update-comment/:id", AuthCheck, commentController.updateComment)
router.delete("/comment/:id", AuthCheck, commentController.deleteComment)

//Like 
router.post("/create-like/:postId", AuthCheck, likeController.createLike)

export default router;