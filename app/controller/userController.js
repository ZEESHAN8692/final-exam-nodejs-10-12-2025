import dotenv from "dotenv";
dotenv.config();
import { UserModel, userValidation } from "../model/userModel.js";
import EmailVerificationModel from "../model/otpModel.js";
import sendEmailVerificationOTP from "../helper/sendMailOtp.js";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

class UserController {
    async signup(req, res) {
        try {
            const { error } = userValidation.validate(req.body);
            if (error) {
                return res.status(400).json({ error: error.details[0].message });
            }
            const { name, email, bio, password, role } = req.body;

            const existingUser = await UserModel.findOne({ email });
            if (existingUser) {
                return res.status(400).json({ error: "User already exists" });
            }
            const hash = await bcrypt.hash(password, 10);
            const user = new UserModel({ name, email, bio, password: hash, role });
            await user.save();

            // send OTP Mail
            await sendEmailVerificationOTP(user)

            return res.status(201).json({ message: "User registered successfully , OTP sent to email", data: user });

        } catch (error) {
            return res.status(500).json({ error: "Internal server error" });
        }

    }

    async verifyEmail(req, res) {
        try {
            const { otp } = req.body;
            const emailVerification = await EmailVerificationModel.findOne({ otp });
            if (!emailVerification) {
                return res.status(400).json({ error: "Invalid OTP" });
            }
            const user = await UserModel.findById(emailVerification.userId);
            if (!user) {
                return res.status(400).json({ error: "User not found" });
            }
            user.isVerified = true;
            await user.save();
            return res.status(200).json({ message: "Email verified successfully" });
        } catch (error) {
            return res.status(500).json({ error: "Internal server error" });
        }
    }

    async login(req, res) {
        const { email, password } = req.body

        const user = await UserModel.findOne({ email })
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(400).json({ message: "Password is incorrect" })
        }

        const token = jwt.sign({ _id: user._id, name: user.name, email: user.email, role: user.role }, process.env.JWT_SECRET)

        return res.status(200).json({ message: "Login successful", data: user, token: token })


    }

    async logout(req, res) {
        try {
            res.clearCookie("token")
            res.status(200).json({ message: "Logout successfully" })
        } catch (error) {
            console.error("Logout Error:", error);
            res.status(500).json({ message: "Internal Server Error" });
        }


    }

    async updateProfile(req, res) {
        try {
            const { name, email, bio } = req.body;
            const user = await UserModel.findById(req.user._id);
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }
            const updatedUser = await UserModel.findByIdAndUpdate(req.user._id, { name, email, bio }, { new: true });



            return res.status(200).json({ message: "Profile updated successfully", data: user });
        } catch (error) {
            return res.status(500).json({ message: "Internal Server Error" });
        }


    }

    async getProfile(req, res) {
        try {
            const User = await UserModel.findById(req.user._id).select("-password");
            if (!User) {
                return res.status(404).json({ message: "User not found" });
            }
            return res.status(200).json({ message: "User found", data: User });

        } catch (error) {

        }

    }
}

export default new UserController()