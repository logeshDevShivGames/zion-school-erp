"use client";
import { post } from "@/lib/apiClient";
import { setToken, setUser, setUserMenu, setUserType } from "@/redux/slice";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { TbLoader3 } from "react-icons/tb";
import toast from "react-hot-toast";
import FormField from "../ui/FormField";
import TextInput from "../ui/TextInput";

export default function Login() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmittingLoading, setIsSubmittingLoading] = useState(false);
  const [errors, setErrors] = useState({
    email: "",
    password: "",
    general: "",
  });
  const togglePassword = () => setShowPassword((prev) => !prev);
  const websiteLogo = useSelector((state) => state.common.websiteLogo);

  const validate = () => {
    let valid = true;
    const newErrors = { email: "", password: "", general: "" };

    if (!email.trim()) {
      newErrors.email = "Email is required";
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Invalid email format";
      valid = false;
    }

    if (!password) {
      newErrors.password = "Password is required";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      setIsSubmittingLoading(true);
      const response = await post("/api/auth/login-user", { email, password });
      // console.log("Login response:", response);

      const { status, otp, data, message } = response;

      if (status && otp) {
        dispatch(setToken(otp));
        dispatch(setUser(data[0]));
        dispatch(setUserType(data[0]?.role));
        toast.success(message);
      } else {
        toast.error(message || "Login failed");
        setIsSubmittingLoading(false);
        setErrors((prev) => ({
          ...prev,
          general: message || "Login failed. Please try again.",
        }));
      }
    } catch (err) {
      console.error("Login error:", err);
      setIsSubmittingLoading(false);

      const errorMessage =
        err?.response?.data?.message || "Login failed. Please try again.";

      toast.error(errorMessage);

      setErrors((prev) => ({
        ...prev,
        general: errorMessage,
      }));
    }
  };

  return (
    <div
      className="
    h-dvh w-full 
    flex items-center justify-center lg:justify-end 
    bg-[url('/images/bg.png')] 
    bg-cover bg-top bg-no-repeat 
    px-4 md:px-12 2xl:px-20
  ">
      <div className="bg-white shadow-2xl rounded-3xl w-full max-w-sm sm:max-w-md  px-6 py-6 md:px-10 md:py-8 2xl:px-12 2xl:py-10 z-10 flex flex-col">
        <div className=" mb-2 p-2  mx-auto">
          <img src={websiteLogo} className="max-w-50" />
        </div>

        <h2 className="text-md sm:text-lg font-semibold text-gray-800 mb-1">
          Sign In
        </h2>
        <p className="text-xs text-gray-500 mb-6">Access to Dashboard</p>

        <form className="space-y-5" onSubmit={handleLogin} noValidate>
          <FormField id={"email"} label="Email" error={errors.email}>
            <TextInput
              id="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className=" !p-3 border focus:outline-none focus:ring-1 focus:!ring-black focus:border-black  bg-white"
            />
          </FormField>

          {/* Password */}

          <FormField id={"password"} label="Password" error={errors.password}>
            <TextInput
              id="password"
              value={password}
              type="password"
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className=" !p-3 border focus:outline-none focus:ring-1 focus:!ring-black focus:border-black  bg-white"
            />
          </FormField>

          {errors.general && (
            <p className="text-red-500 text-xs text-center">{errors.general}</p>
          )}

          <button
            type="submit"
            className="w-full py-3 mt-4 bg-gradient-to-r from-primary-from to-primary-to text-white rounded-xl hover:from-primary-to hover:to-primary-from transition"
            disabled={isSubmittingLoading}>
            {isSubmittingLoading ? (
              <span className="flex items-center justify-center gap-2">
                <TbLoader3 className="animate-spin text-white w-5 h-5" />
                Signing in...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                SignIn
              </span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-500 font-semibold">
          Powered by{" "}
          <a
            href="https://www.theshivgames.com/"
            className="text-primary hover:underline font-semibold"
            target="_blank">
            Shiv Games
          </a>
        </div>
      </div>
    </div>
  );
}
