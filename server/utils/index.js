import jwt from "jsonwebtoken"
import mongoose from "mongoose"

export const dbConnection = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            return
        }

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
        })

        console.log("MongoDB connected successfully.")
    } catch (error) {
        console.error("MongoDB connection failed:", error.message)
        throw error
    }
}

export const createJWT = (res, userId) => {
    const token = jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
        maxAge: 24 * 60 * 60 * 1000,
    })
}
