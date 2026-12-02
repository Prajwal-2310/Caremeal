import { useState, useEffect, type FormEvent } from "react";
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
import PersonIcon from "@mui/icons-material/Person";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import DeliveryDiningRoundedIcon from "@mui/icons-material/DeliveryDiningRounded";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../common/Navbar";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import type { UserRole } from "../../types/auth.types";
import { ROLE_DASHBOARD_ROUTES } from "../../utils/constants";
import { extractApiErrorMessage, validateEmail } from "../../utils/validation";

type LoginFormProps = {
  role: UserRole;
};

const ROLE_META: Record<
  UserRole,
  {
    title: string;
    subtitle: string;
    registerLink?: { text: string; label: string; to: string };
  }
> = {
  User: {
    title: "Customer Login",
    subtitle: "Sign in to manage patients, meal schedules, and clinical orders",
    registerLink: {
      text: "New to CareMeal?",
      label: "Create a customer account",
      to: "/register",
    },
  },
  Admin: {
    title: "Admin Portal Login",
    subtitle: "Sign in to oversee hospitals, kitchens, users, and orders",
  },
  Delivery: {
    title: "Delivery Partner Login",
    subtitle: "Sign in to view assigned hospital deliveries and update status",
    registerLink: {
      text: "Want to join our delivery team?",
      label: "Register as Delivery Staff",
      to: "/delivery-register",
    },
  },
  Kitchen: {
    title: "Partner Kitchen Login",
    subtitle: "Sign in to manage incoming meal orders and kitchen menus",
    registerLink: {
      text: "Partnering with CareMeal?",
      label: "Register your kitchen",
      to: "/kitchen-register",
    },
  },
};

function renderRoleIcon(role: UserRole) {
  const iconSx = { fontSize: 36, color: "#1976D2" };
  switch (role) {
    case "Admin":
      return <AdminPanelSettingsIcon sx={iconSx} />;
    case "Delivery":
      return <DeliveryDiningRoundedIcon sx={iconSx} />;
    case "Kitchen":
      return <RestaurantIcon sx={iconSx} />;
    default:
      return <PersonIcon sx={iconSx} />;
  }
}

export function LoginForm({ role }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { user, login } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.role === role) {
      navigate(ROLE_DASHBOARD_ROUTES[role], { replace: true });
    }
  }, [user, role, navigate]);

  const meta = ROLE_META[role];

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password, role);
      showSuccess(`Welcome back, ${loggedInUser.name}!`);
      navigate(ROLE_DASHBOARD_ROUTES[loggedInUser.role] || ROLE_DASHBOARD_ROUTES[role], {
        replace: true,
      });
    } catch (err: unknown) {
      setError(
        extractApiErrorMessage(err, "Invalid credentials or login failed.")
      );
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
            maxWidth: 440,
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
            All Portals
          </Button>

          <Box textAlign="center" mb={3}>
            <Box
              sx={{
                width: 68,
                height: 68,
                borderRadius: "20px",
                backgroundColor: "#EFF6FF",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
              }}
            >
              {renderRoleIcon(role)}
            </Box>

            <Typography variant="h4" fontWeight={800} color="primary.main">
              {meta.title}
            </Typography>

            <Typography variant="body2" color="text.secondary" mt={1}>
              {meta.subtitle}
            </Typography>
          </Box>

          <Box
            component="form"
            onSubmit={handleLogin}
            noValidate
            sx={{ display: "flex", flexDirection: "column", gap: 2.2 }}
          >
            {error && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <TextField
              label="Email Address"
              type="email"
              fullWidth
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              fullWidth
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={submitting}
              sx={{ py: 1.4, fontSize: "1rem", mt: 0.5 }}
            >
              {submitting ? (
                <Box display="flex" alignItems="center" gap={1.2}>
                  <CircularProgress size={18} color="inherit" />
                  <span>Signing In...</span>
                </Box>
              ) : (
                `Sign In as ${role}`
              )}
            </Button>

            {meta.registerLink && (
              <Typography
                textAlign="center"
                mt={1}
                variant="body2"
                color="text.secondary"
              >
                {meta.registerLink.text}{" "}
                <Link
                  to={meta.registerLink.to}
                  style={{
                    color: "#1976D2",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  {meta.registerLink.label}
                </Link>
              </Typography>
            )}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

export default LoginForm;
