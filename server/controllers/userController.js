import { response } from "express"
import User from "../models/user.js"
import { createJWT } from "../utils/index.js"
import Notice from "../models/notification.js"


export const registerUser = async (req, res) => {
    try {
        const { name, email, password, title, role } = req.body

        if (!name || !email || !password || !title || !role) {
            return res.status(400).json({
                status: false,
                message: "Please fill in all required fields.",
            })
        }

        if (password.length < 8) {
            return res.status(400).json({
                status: false,
                message: "Password must contain at least 8 characters.",
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const existingUser = await User.findOne({
            email: normalizedEmail,
        })

        if (existingUser) {
            return res.status(409).json({
                status: false,
                message: "An account with this email already exists.",
            })
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            title: title.trim(),
            role: role.trim(),
            isAdmin: false,
        })

        createJWT(res, user._id)

        const safeUser = user.toObject()
        delete safeUser.password

        return res.status(201).json(safeUser)

    } catch (error) {
        console.error("REGISTER CONTROLLER ERROR:", error)

        return res.status(500).json({
            status: false,
            message: "Registration failed. Please try again.",
        })
    }
}


export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                status: false,
                message: "Email and password are required.",
            })
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase(),
        })

        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({
                status: false,
                message: "Invalid email or password.",
            })
        }

        if (!user.isActive) {
            return res.status(401).json({
                status: false,
                message: "Your account has been deactivated.",
            })
        }

        createJWT(res, user._id)

        const safeUser = user.toObject()
        delete safeUser.password

        return res.status(200).json(safeUser)

    } catch (error) {
        console.error("LOGIN ERROR:", error)

        return res.status(500).json({
            status: false,
            message: "Login failed. Please try again.",
        })
    }
}

export const logoutUser = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            path: "/",
        })

        return res.status(200).json({
            status: true,
            message: "Logout successful",
        })
    } catch (error) {
        console.error("LOGOUT ERROR:", error)

        return res.status(500).json({
            status: false,
            message: "Logout failed.",
        })
    }
}

export const getTeamList = async (req, res) => {
    try {
        const users = await User.find().select("name title role email isActive")

        res.status(200).json(users)
    } catch (error) {
        console.log(error)
        return res.status(400).json({ status: false, message: error.message })
    }
}

export const getNotificationsList = async (req, res) => {
    try {
        const { userId } = req.user

        const notice = await Notice.find({
            team: userId,
            isRead: { $nin: [userId] },
        }).populate("task", "title")

        res.status(201).json(notice)
    } catch (error) {
        console.log(error)
        return res.status(400).json({ status: false, message: error.message })
    }
}

export const updateUserProfile = async (req, res) => {
    try {
        const { userId, isAdmin } = req.user
        const { _id } = req.body

        const id =
            isAdmin && userId === _id
                ? userId
                : isAdmin && userId !== _id
                ? _id
                : userId

        const user = await User.findById(id)

        if (user) {
            user.name = req.body.name || user.name
            user.title = req.body.title || user.title
            user.role = req.body.role || user.role

            const updatedUser = await user.save()

            user.password = undefined

            res.status(201).json({
                status: true,
                message: "Profile Updated Successfully.",
                user: updatedUser,
            })
        } else {
            res.status(404).json({ status: false, message: "User not found" })
        }
    } catch (error) {
        console.log(error)
        return res.status(400).json({ status: false, message: error.message })
    }
}

export const markNotificationRead = async (req, res) => {
    try {
        const { userId } = req.user

        const { isReadType, id } = req.query

        if (isReadType === "all") {
            await Notice.updateMany(
                { team: userId, isRead: { $nin: [userId] } },
                { $push: { isRead: userId } },
                { new: true }
            )
        } else {
            await Notice.findOneAndUpdate(
                { _id: id, isRead: { $nin: [userId] } },
                { $push: { isRead: userId } },
                { new: true }
            )
        }

        res.status(201).json({ status: true, message: "Done" })
    } catch (error) {
        console.log(error)
        return res.status(400).json({ status: false, message: error.message })
    }
}

export const changeUserPassword = async (req, res) => {
    try {
        const { userId } = req.user

        const user = await User.findById(userId)

        if (user) {
            user.password = req.body.password

            await user.save()

            user.password = undefined

            res.status(201).json({
                status: true,
                message: `Password chnaged successfully.`,
            })
        } else {
            res.status(404).json({ status: false, message: "User not found" })
        }
    } catch (error) {
        console.log(error)
        return res.status(400).json({ status: false, message: error.message })
    }
}

export const activateUserProfile = async (req, res) => {
    try {
        const { id } = req.params

        const user = await User.findById(id)

        if (user) {
            user.isActive = req.body.isActive //!user.isActive

            await user.save()

            res.status(201).json({
                status: true,
                message: `User account has been ${
                    user?.isActive ? "activated" : "disabled"
                }`,
            })
        } else {
            res.status(404).json({ status: false, message: "User not found" })
        }
    } catch (error) {
        console.log(error)
        return res.status(400).json({ status: false, message: error.message })
    }
}

export const deleteUserProfile = async (req, res) => {
    try {
        const { id } = req.params

        await User.findByIdAndDelete(id)

        res.status(200).json({
            status: true,
            message: "User deleted successfully",
        })
    } catch (error) {
        console.log(error)
        return res.status(400).json({ status: false, message: error.message })
    }
}
