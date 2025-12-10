import dotenv from "dotenv";
dotenv.config();
import jwt from "jsonwebtoken";
import { UserModel } from "../model/userModel.js";

const AuthCheck = (req, res, next) => {
  //   const token = req?.cookies?.token;
  const token = req?.body?.token || req?.query?.token || req?.headers["x-access-token"];
  if (!token) {
    return res.status(400).json({
      message: "Token is required for access this page",
    });
  }
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
    console.log("before login data", req.user);
    req.user = decoded;
    console.log("afetr login data", req.user);
  } catch (err) {
    return res.status(400).json({
      message: "Invalid token",
    });
  }
  return next();
};


export default AuthCheck

export const AuthCheckBlockUser = async (req, res, next) => {
  const token =
    req.body?.token ||
    req.query?.token ||
    req.headers["x-access-token"];

  if (!token) {
    return res.status(400).json({
      message: "Token is required to access this page",
    });
  }

  try {
    // Decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    
    console.log("before login data", req.user);
    const user = await UserModel.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

 
    if (user.role === "user" && user.status === "blocked") {
      return res.status(403).json({
        message: "You are blocked. You cannot add, update or delete content.",
      });
    }
    next();

  } catch (err) {
    console.log("JWT Error:", err.message);
    return res.status(400).json({
      message: "Invalid or expired token",
    });
  }
};
