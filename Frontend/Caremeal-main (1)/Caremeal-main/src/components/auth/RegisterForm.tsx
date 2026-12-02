import { useState, type FormEvent, type ReactNode } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../common/Navbar";
import { register as registerUser } from "../../services/authService";
import { useToast } from "../../hooks/useToast";
import {
  extractApiErrorMessage,
  validateEmail,
  validatePassword,
  validatePhone,
} from "../../utils/validation";

interface RegisterFormProps {
  role: "user" | "delivery" | "kitchen";
  title: string;
  subtitle: string;
  submitLabel: string;
  loginPath: string;
  icon: ReactNode;
  noticeText?: string;
}

export function RegisterForm({
  role,
  title,
  subtitle,
  submitLabel,
  loginPath,
  icon,
  noticeText,
}: RegisterFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { showSuccess } = useToast();

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!validatePhone(phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!validatePassword(password)) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
      });

      showSuccess("Account created successfully! Please sign in.");
      navigate(loginPath);
    } catch (err: unknown) {
      setError(extractApiErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(180deg, #EFF6FF 0%, #FFFFFF 100%)",
      }}
    >
      <Navbar />

      <Box
        sx={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          p: { xs: 2, sm: 4 },
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 480,
            p: { xs: 3, sm: 4 },
            borderRadius: 4,
            border: "1px solid #DBEAFE",
            boxShadow: "0 12px 32px rgba(25, 118, 210, 0.08)",
          }}
        >
          <Button
            component={Link}
            to="/login"
            size="small"
            startIcon={<ArrowBackIcon fontSize="small" />}
            sx={{ mb: 2, color: "text.secondary" }}
          >
            Back to Portals
          </Button>

          <Box textAlign="center" mb={3}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: "20px",
                backgroundColor: "#EFF6FF",
                color: "#1976D2",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
              }}
            >
              {icon}
            </Box>
            <Typography variant="h4" fontWeight={800} color="primary.main">
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
              {subtitle}
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          {noticeText && (
            <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2 }}>
              {noticeText}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleRegister}
            noValidate
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <TextField
              label="Full Name"
              required
              fullWidth
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <TextField
              label="Email Address"
              type="email"
              required
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              label="Phone Number"
              type="tel"
              required
              fullWidth
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              required
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helperText="Minimum 8 characters"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        aria-label="toggle password visibility"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              label="Confirm Password"
              type={showPassword ? "text" : "password"}
              required
              fullWidth
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={submitting}
              sx={{ py: 1.4, mt: 1 }}
            >
              {submitting ? (
                <Box display="flex" alignItems="center" gap={1.2}>
                  <CircularProgress size={18} color="inherit" />
                  <span>Creating Account...</span>
                </Box>
              ) : (
                submitLabel
              )}
            </Button>

            <Typography
              textAlign="center"
              mt={1.5}
              variant="body2"
              color="text.secondary"
            >
              Already have an account?{" "}
              <Link
                to={loginPath}
                style={{
                  color: "#1976D2",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Login here
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

export default RegisterForm;
