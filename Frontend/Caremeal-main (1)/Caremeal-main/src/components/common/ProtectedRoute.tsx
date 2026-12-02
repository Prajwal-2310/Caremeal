import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import type { UserRole } from "../../types/auth.types";
import { normalizeRole, ROLE_DASHBOARD_ROUTES } from "../../utils/constants";
import Loader from "./Loader";

interface ProtectedRouteProps {
  allowedRoles?: Array<UserRole>;
  children?: ReactNode;
}

const ProtectedRoute = ({ allowedRoles, children }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return <Loader fullScreen message="Verifying your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userRole = normalizeRole(user.role);

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    const homeDashboard = ROLE_DASHBOARD_ROUTES[userRole] || "/";
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #EFF6FF 0%, #FFFFFF 100%)",
          p: 3,
        }}
      >
        <Card sx={{ maxWidth: 440, width: "100%", textAlign: "center", p: 2 }}>
          <CardContent>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                backgroundColor: "#FEE2E2",
                color: "#DC2626",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2,
              }}
            >
              <ShieldAlert size={32} />
            </Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              Access Denied
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              You are signed in as <strong>{userRole}</strong>, which does not
              have permission to access this portal.
            </Typography>
            <Button
              variant="contained"
              startIcon={<ArrowLeft size={16} />}
              onClick={() => navigate(homeDashboard, { replace: true })}
            >
              Return to {userRole} Dashboard
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
