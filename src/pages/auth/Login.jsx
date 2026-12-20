import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";

import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { useAuth } from "../../hooks/useAuth";
import { apiClient } from "../../services/api/client";
import { validateEmail } from "../../utils/validators";
import { homePathFor } from "../../utils/roles";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, sessionExpired, clearSessionExpired } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(
    location.state?.message || (sessionExpired ? "Your session ended, please sign in again." : "")
  );

  // The message above was taken from the flag; clear it so it shows once.
  useEffect(() => {
    clearSessionExpired();
  }, [clearSessionExpired]);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Signing in…");
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (!validateEmail(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!form.password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    setLoadingMessage("Signing in…");
    let sendingVerification = false;

    try {
      const email = form.email.trim().toLowerCase();
      const result = await login({
        email,
        password: form.password,
      });

      if (result?.success === false) {
        if (result.status === 403 && /verify your email/i.test(result.message || "")) {
          sendingVerification = true;
          setLoadingMessage("Sending verification code…");
          const verification = await apiClient("/auth/resend-verification", {
            method: "POST",
            body: JSON.stringify({ email }),
          });

          if (!verification.ok) {
            setMessage(
              verification.status === 429
                ? "Too many code requests. Please wait a little before trying again."
                : "We couldn’t send a verification code right now. Please try again later."
            );
            return;
          }

          navigate("/verify-email", {
            replace: true,
            state: { email, message: "A verification code is on its way to your email." },
          });
          return;
        }
        setMessage(result.message || "Invalid email or password.");
        return;
      }

      const fallback = homePathFor(result?.user);
      const requestedPath = typeof location.state?.from === "string"
        ? location.state.from
        : `${location.state?.from?.pathname || ""}${location.state?.from?.search || ""}`;
      const destination = requestedPath.startsWith("/") && !requestedPath.startsWith("//")
        ? requestedPath
        : fallback;
      navigate(destination, { replace: true });
    } catch (error) {
      setMessage(sendingVerification
        ? "We couldn’t send a verification code right now. Please try again later."
        : error.message || "Unable to sign in.");
    } finally {
      setLoading(false);
      setLoadingMessage("Signing in…");
    }
  }

  return (
    <div className="auth-form">
      <div className="auth-heading">
        <span className="auth-icon">
          <LogIn size={25} />
        </span>

        <h1>Welcome back</h1>

        <p>Sign in to continue learning with CodeRise Academy.</p>
      </div>

      {message && (
        <div className="alert alert-error" role="alert">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="Email address"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          error={errors.email}
          autoComplete="email"
          required
        />

        <div className="password-field">
          <Input
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            error={errors.password}
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="form-options">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <Button type="submit" fullWidth loading={loading}>
          {loading ? loadingMessage : "Sign in"}
        </Button>
      </form>

      <p className="auth-switch">
        New to CodeRise Academy? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}
