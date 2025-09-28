// src/pages/AuthPage.jsx
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Textfield from "../../components/forms/Textfield";
import Button from "../../components/forms/Button";
import Toast from "../../components/Toast";
import { registerUser, loginUser } from "../../services/authService";
import { useAuth } from "../../contexts/Authcontexts";

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setCurrentUser } = useAuth();
  const initialTab = location.state?.initialTab === "signup" ? false : true;
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ message: "", type: "error" });
  const [isAnimating, setIsAnimating] = useState(false);
  const initialLoginMode = location.state?.initialTab !== "signup";

  // Login form state
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // Signup form state
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Form errors
  const [loginErrors, setLoginErrors] = useState({
    email: "",
    password: "",
  });

  const [signupErrors, setSignupErrors] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Clear toast after timeout
  useEffect(() => {
    if (toast.message) {
      const timer = setTimeout(() => {
        setToast({ message: "", type: "error" });
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    if (location.state?.initialTab === "signup") {
      setIsLoginMode(false);
    }
  }, [location.state]);

  // Toggle between login and signup
  const toggleAuthMode = () => {
    setIsLoginMode(!isLoginMode);
    setError("");
    setToast({ message: "", type: "error" });

    setTimeout(() => {
      setIsLoginMode(!isLoginMode);
      setIsAnimating(false);
    }, 300);
  };

  // Handle login form change
  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData({ ...loginData, [name]: value });

    if (loginErrors[name]) {
      setLoginErrors({ ...loginErrors, [name]: "" });
    }
  };

  // Handle signup form change
  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    setSignupData({ ...signupData, [name]: value });

    if (signupErrors[name]) {
      setSignupErrors({ ...signupErrors, [name]: "" });
    }
  };

  // Validate login fields
  const validateLoginField = (name, value) => {
    let error = "";

    switch (name) {
      case "email":
        if (!value) {
          error = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          error = "Email is invalid";
        }
        break;

      case "password":
        if (!value) {
          error = "Password is required";
        }
        break;

      default:
        break;
    }

    return error;
  };

  // Validate signup fields
  const validateSignupField = (name, value) => {
    let error = "";

    switch (name) {
      case "name":
        if (!value) {
          error = "Full Name is required";
        } else if (value.length > 50) {
          error = "Full Name cannot exceed 50 characters";
        }
        break;

      case "email":
        if (!value) {
          error = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          error = "Email is invalid";
        } else if (
          !value.endsWith("@student.telkomuniversity.ac.id") &&
          !value.endsWith("@telkomuniversity.ac.id") &&
          !value.endsWith("@adminhelpdesk.ac.id")
        ) {
          error =
            "Email must contain (@student.telkomuniversity.ac.id, @telkomuniversity.ac.id, or @adminhelpdesk.ac.id)";
        }
        break;

      case "password":
        if (!value) {
          error = "Password is required";
        } else if (value.length < 6) {
          error = "Password must be at least 6 characters";
        }
        break;

      case "confirmPassword":
        if (!value) {
          error = "Please confirm your password";
        } else if (value !== signupData.password) {
          error = "Passwords do not match";
        }
        break;

      default:
        break;
    }

    return error;
  };

  // Handle login field blur
  const handleLoginBlur = (e) => {
    const { name, value } = e.target;
    const error = validateLoginField(name, value);

    setLoginErrors({ ...loginErrors, [name]: error });
  };

  // Handle signup field blur
  const handleSignupBlur = (e) => {
    const { name, value } = e.target;
    const error = validateSignupField(name, value);

    setSignupErrors({ ...signupErrors, [name]: error });

    // Show toast for password validation
    if (name === "password" && error) {
      setToast({ message: error, type: "warning" });
    }

    // Show toast for confirmPassword validation
    if (name === "confirmPassword" && error) {
      setToast({ message: error, type: "warning" });
    }
  };

  // Validate login form
  const validateLoginForm = () => {
    const errors = {};
    let isValid = true;

    Object.keys(loginData).forEach((key) => {
      const error = validateLoginField(key, loginData[key]);
      if (error) {
        errors[key] = error;
        isValid = false;
      }
    });

    setLoginErrors(errors);
    return isValid;
  };

  // Validate signup form
  const validateSignupForm = () => {
    const errors = {};
    let isValid = true;

    Object.keys(signupData).forEach((key) => {
      const error = validateSignupField(key, signupData[key]);
      if (error) {
        errors[key] = error;
        isValid = false;
      }
    });

    setSignupErrors(errors);
    return isValid;
  };

  // Handle login submission
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateLoginForm()) {
      setToast({
        message: "Incorrect Email or Password",
        type: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const { email, password } = loginData;
      const result = await loginUser(email, password);

      if (result.success) {
        // Tambahkan log untuk debugging
        console.log("Login successful, user object:", result.user);

        // Set user di context
        setCurrentUser(result.user);

        // Tampilkan pesan sukses
        setToast({
          message: "Login successful!",
          type: "success",
        });

        // PERBAIKAN: Menggunakan path yang benar berdasarkan App.jsx
        setTimeout(() => {
          console.log("Navigating to app/dashboard...");
          navigate("/app/dashboard", { replace: true });
        }, 500);
      } else {
        setError(result.error);
        setToast({
          message: result.error,
          type: "error",
        });
      }
    } catch (error) {
      const errorMsg = "Failed to log in. Please check your credentials.";
      setError(errorMsg);
      setToast({
        message: errorMsg,
        type: "error",
      });
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle signup submission
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateSignupForm()) {
      setToast({
        message: "Please fix the errors in the form",
        type: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const { name, email, password } = signupData;
      const result = await registerUser(email, password, { name });

      if (result.success) {
        setToast({
          message: "Account created successfully!",
          type: "success",
        });
        setCurrentUser(result.user);

        // PERBAIKAN: Path yang benar untuk signup juga
        setTimeout(() => {
          console.log("Account created, navigating to app/dashboard...");
          navigate("/app/dashboard", { replace: true });
        }, 500);
      } else {
        setError(result.error);
        setToast({
          message: result.error,
          type: "error",
        });
      }
    } catch (error) {
      const errorMsg = "Failed to create an account. Please try again.";
      setError(errorMsg);
      setToast({
        message: errorMsg,
        type: "error",
      });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-indigo-400 to-blue-400 rounded-full opacity-10 animate-pulse delay-1000"></div>
        <div className="absolute top-20 left-20 w-32 h-32 bg-gradient-to-br from-purple-300 to-pink-300 rounded-full opacity-20 animate-bounce"></div>
        <div className="absolute bottom-20 right-20 w-24 h-24 bg-gradient-to-br from-blue-300 to-indigo-300 rounded-full opacity-20 animate-bounce delay-500"></div>
      </div>

      <div className="max-w-2xl w-full p-6 sm:p-8 my-4 sm:mt-5 bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 relative z-10 transform hover:scale-[1.02] transition-all duration-300">
        {/* Back Button */}
        <button
          onClick={() => navigate("/")}
          className="absolute top-6 left-6 p-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 group"
          aria-label="Back to home"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 group-hover:animate-pulse"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </button>

        {/* Logo/Brand Section */}
        <div className="text-center mb-8 pt-8 sm:pt-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl mb-4 shadow-lg">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Helpdesk Portal
          </h1>
          <p className="text-gray-600 text-sm">
            {isLoginMode
              ? "Welcome back! Sign in to continue"
              : "Join us today and get started"}
          </p>
        </div>

        {/* Form header */}
        <h2 className="text-xl sm:text-2xl font-bold text-center mb-6 text-gray-800">
          {isLoginMode ? "Sign In" : "Create Account"}
        </h2>

        {/* Enhanced Tab Design */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
          <button
            className={`w-1/2 py-3 text-sm sm:text-base text-center rounded-lg transition-all duration-300 font-medium ${
              isLoginMode
                ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg transform scale-105"
                : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
            }`}
            onClick={() => !isLoginMode && toggleAuthMode()}
            type="button"
            disabled={isAnimating}
          >
            Sign In
          </button>
          <button
            className={`w-1/2 py-3 text-sm sm:text-base text-center rounded-lg transition-all duration-300 font-medium ${
              !isLoginMode
                ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg transform scale-105"
                : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
            }`}
            onClick={() => isLoginMode && toggleAuthMode()}
            type="button"
            disabled={isAnimating}
          >
            Sign Up
          </button>
        </div>

        {/* Toast notifications */}
        {toast.message && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast({ message: "", type: "error" })}
          />
        )}

        {/* Main error display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Form container with animation */}
        <div
          className={`transform transition-all duration-500 ease-in-out ${
            isAnimating
              ? "opacity-0 scale-95 translate-y-4"
              : "opacity-100 scale-100 translate-y-0"
          }`}
        >
          {isLoginMode ? (
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-5">
              <Textfield
                label="Email"
                type="email"
                name="email"
                value={loginData.email}
                onChange={handleLoginChange}
                onBlur={handleLoginBlur}
                error={loginErrors.email}
                required
                placeholder="Enter your email"
              />

              <Textfield
                label="Password"
                type="password"
                name="password"
                value={loginData.password}
                onChange={handleLoginChange}
                onBlur={handleLoginBlur}
                error={loginErrors.password}
                required
                placeholder="Enter your password"
              />

              <Button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 rounded-xl font-semibold transition-all duration-300 w-full py-3 text-base shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Signing In...
                  </div>
                ) : (
                  <span className="flex items-center justify-center">
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                      />
                    </svg>
                    Sign In
                  </span>
                )}
              </Button>
            </form>
          ) : (
            <form
              onSubmit={handleSignupSubmit}
              noValidate
              className="space-y-4"
            >
              {/* Baris pertama - Name dan Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Textfield
                  label="Full Name"
                  name="name"
                  value={signupData.name}
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                  error={signupErrors.name}
                  required
                  maxLength={50}
                  placeholder="Enter your full name"
                />

                <Textfield
                  label="Email"
                  type="email"
                  name="email"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                  error={signupErrors.email}
                  required
                  placeholder="yourname@student.telkomuniversity.ac.id"
                />
              </div>

              {/* Baris kedua - Password dan Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Textfield
                  label="Password"
                  type="password"
                  name="password"
                  value={signupData.password}
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                  error={signupErrors.password}
                  required
                  placeholder="Min. 6 characters"
                />

                <Textfield
                  label="Confirm Password"
                  type="password"
                  name="confirmPassword"
                  value={signupData.confirmPassword}
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                  error={signupErrors.confirmPassword}
                  required
                  placeholder="Re-enter your password"
                />
              </div>

              <div className="mt-4 mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                <div className="flex items-start">
                  <svg
                    className="w-5 h-5 text-blue-500 mt-0.5 mr-3 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div className="text-sm text-blue-700">
                    <p className="font-medium mb-1">Account Requirements:</p>
                    <ul className="space-y-1 text-blue-600">
                      <li>• Password must be at least 6 characters</li>
                      <li>• Valid Telkom University email required</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 rounded-xl font-semibold transition-all duration-300 w-full py-3 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Creating Account...
                  </div>
                ) : (
                  <span className="flex items-center justify-center">
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                      />
                    </svg>
                    Create Account
                  </span>
                )}
              </Button>
            </form>
          )}
        </div>

        {/* Enhanced Footer */}
        <div className="text-center mt-8 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl">
          {isLoginMode ? (
            <p className="text-sm sm:text-base text-gray-700">
              Don't have an account?{" "}
              <button
                onClick={toggleAuthMode}
                className="text-blue-600 hover:text-blue-700 font-semibold hover:underline transition-all duration-300 transform hover:scale-105 inline-block"
                type="button"
                disabled={isAnimating}
              >
                Create an account →
              </button>
            </p>
          ) : (
            <p className="text-sm sm:text-base text-gray-700">
              Already have an account?{" "}
              <button
                onClick={toggleAuthMode}
                className="text-blue-600 hover:text-blue-700 font-semibold hover:underline transition-all duration-300 transform hover:scale-105 inline-block"
                type="button"
                disabled={isAnimating}
              >
                Sign in here →
              </button>
            </p>
          )}
        </div>

        {/* Trust indicators */}
        <div className="mt-6 text-center">
          <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
            <div className="flex items-center">
              <svg
                className="w-4 h-4 text-green-500 mr-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                  clipRule="evenodd"
                />
              </svg>
              Secure
            </div>
            <div className="flex items-center">
              <svg
                className="w-4 h-4 text-blue-500 mr-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              Trusted
            </div>
            <div className="flex items-center">
              <svg
                className="w-4 h-4 text-purple-500 mr-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Fast Setup
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
