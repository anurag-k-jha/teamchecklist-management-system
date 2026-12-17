
import jwt from "jsonwebtoken"
import User from "../models/user.js"

const protectRoute = async (req, res, next) => {
    try {
        const token = req.cookies?.token

        if (!token) {
            return res.status(401).json({
                status: false,
                message: "Not authorized. Please login again.",
            })
        }

        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        const user = await User.findById(decodedToken.userId).select(
            "isAdmin email isActive"
        )

        if (!user || !user.isActive) {
            return res.status(401).json({
                status: false,
                message: "User not found or account inactive.",
            })
        }

        req.user = {
            email: user.email,
            isAdmin: user.isAdmin,
            userId: user._id,
        }

        next()
    } catch (error) {
        console.error("Authentication error:", error.message)

        return res.status(401).json({
            status: false,
            message: "Not authorized. Please login again.",
        })
    }
}

const isAdminRoute = (req, res, next) => {
    if (req.user && req.user.isAdmin) {
        return next()
    }

    return res.status(403).json({
        status: false,
        message: "Administrator access required.",
    })
}

export { isAdminRoute, protectRoute }
