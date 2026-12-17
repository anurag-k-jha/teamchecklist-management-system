import cookieParser from "cookie-parser"
import cors from "cors"
import dotenv from "dotenv"
import express from "express"
import morgan from "morgan"
import { errorHandler, routeNotFound } from "./middlewares/errorMiddleware.js"
import { dbConnection } from "./utils/index.js"
import routes from "./routes/index.js"

dotenv.config()

dbConnection()

const PORT = process.env.PORT || 5000

const app = express()

app.use(
  cors({
    origin: ["http://localhost:3000", "https://teamchecklist-management-system.vercel.app"],
    credentials: true,
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(cookieParser())

app.use(morgan("dev"))

// Backend health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: true,
        message: "TeamChecklist backend is running",
        environment: process.env.NODE_ENV || "development",
    })
})

app.use("/api", routes)

app.use(routeNotFound)
app.use(errorHandler)

app.listen(PORT, () => console.log(`Server listening on ${PORT}`))
