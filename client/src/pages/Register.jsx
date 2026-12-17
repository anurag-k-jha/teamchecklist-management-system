
import React, { useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { useSelector, useDispatch } from "react-redux"
import { toast } from "sonner"

import Textbox from "../components/Textbox"
import Button from "../components/Button"
import Loading from "../components/Loader"

import { useRegisterMutation } from "../redux/slices/api/authApiSlice"
import { setCredentials } from "../redux/slices/authSlice"

const Register = () => {
    const { user } = useSelector((state) => state.auth)

    const navigate = useNavigate()
    const dispatch = useDispatch()

    const [registerUser, { isLoading }] = useRegisterMutation()

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm()

    const password = watch("password")

    
const submitHandler = async (data) => {
    try {
        if (data.password !== data.confirmPassword) {
            toast.error("Passwords do not match")
            return
        }

        const result = await registerUser(data).unwrap()

        dispatch(setCredentials(result))
        toast.success("Account created successfully")
        navigate("/dashboard")

    } catch (error) {
        console.error("REGISTRATION ERROR:", error)

        const message =
            error?.data?.message ||
            error?.error ||
            error?.message ||
            `Registration failed (${error?.status || "unknown error"})`

        toast.error(message)
    }
}

    useEffect(() => {
        if (user) {
            navigate("/dashboard", { replace: true })
        }
    }, [user, navigate])

    return (
        <div className="w-full min-h-screen flex items-center justify-center flex-col lg:flex-row bg-[#f3f4f6]">

            {/* Left side */}
            <div className="w-full lg:w-2/3 flex flex-col items-center justify-center p-6">

                <div className="w-full max-w-2xl flex flex-col items-center justify-center gap-6">

                    <span className="py-2 px-4 border rounded-full text-sm text-gray-600 border-gray-300">
                        Start collaborating with your team today!
                    </span>

                    <h1 className="text-4xl md:text-6xl font-black text-center text-blue-700">
                        Join TeamChecklist
                    </h1>

                    <p className="text-center text-gray-600 text-base md:text-lg">
                        Organize tasks, manage checklists and
                        collaborate with your team in one place.
                    </p>

                    <div className="cell">
                        <div className="circle rotate-in-up-left"></div>
                    </div>

                </div>
            </div>

            {/* Right side - Registration form */}
            <div className="w-full lg:w-1/3 p-4 flex flex-col justify-center items-center">

                <form
                    onSubmit={handleSubmit(submitHandler)}
                    className="form-container w-full md:w-[400px] flex flex-col gap-y-6 bg-white px-8 pt-10 pb-10"
                >

                    <div>
                        <p className="text-blue-600 text-3xl font-bold text-center">
                            Create Account
                        </p>

                        <p className="text-center text-gray-700 text-sm mt-2">
                            Register to access your workspace.
                        </p>
                    </div>

                    <div className="flex flex-col gap-y-4">

                        <Textbox
                            placeholder="Your full name"
                            type="text"
                            name="name"
                            label="Full Name"
                            className="w-full rounded-full"
                            register={register("name", {
                                required: "Full name is required.",
                                minLength: {
                                    value: 2,
                                    message: "Name must have at least 2 characters.",
                                },
                            })}
                            error={errors.name?.message || ""}
                        />

                        <Textbox
                            placeholder="email@example.com"
                            type="email"
                            name="email"
                            label="Email Address"
                            className="w-full rounded-full"
                            register={register("email", {
                                required: "Email address is required.",
                            })}
                            error={errors.email?.message || ""}
                        />

                        <Textbox
                            placeholder="Your designation"
                            type="text"
                            name="title"
                            label="Job Title / Designation"
                            className="w-full rounded-full"
                            register={register("title", {
                                required: "Job title is required.",
                            })}
                            error={errors.title?.message || ""}
                        />

                        <Textbox
                            placeholder="Your team role"
                            type="text"
                            name="role"
                            label="Team Role"
                            className="w-full rounded-full"
                            register={register("role", {
                                required: "Team role is required.",
                            })}
                            error={errors.role?.message || ""}
                        />

                        <Textbox
                            placeholder="Create a password"
                            type="password"
                            name="password"
                            label="Password"
                            className="w-full rounded-full"
                            register={register("password", {
                                required: "Password is required.",
                                minLength: {
                                    value: 8,
                                    message: "Password must have at least 8 characters.",
                                },
                            })}
                            error={errors.password?.message || ""}
                        />

                        <Textbox
                            placeholder="Confirm your password"
                            type="password"
                            name="confirmPassword"
                            label="Confirm Password"
                            className="w-full rounded-full"
                            register={register("confirmPassword", {
                                required: "Please confirm your password.",
                                validate: (value) =>
                                    value === password ||
                                    "Passwords do not match.",
                            })}
                            error={errors.confirmPassword?.message || ""}
                        />

                        {isLoading ? (
                            <Loading />
                        ) : (
                            <Button
                                type="submit"
                                label="Create Account"
                                className="w-full h-10 bg-blue-700 text-white rounded-full"
                            />
                        )}

                        <p className="text-center text-sm text-gray-600">
                            Already have an account?{" "}
                            <Link
                                to="/log-in"
                                className="text-blue-600 font-semibold hover:underline"
                            >
                                Sign in
                            </Link>
                        </p>

                    </div>
                </form>
            </div>
        </div>
    )
}

export default Register
