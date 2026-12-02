import { useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../../assets/images/caremeal-logo.png";
import { useAuth } from "../../hooks/useAuth";
import { ROLE_DASHBOARD_ROUTES, normalizeRole } from "../../utils/constants";

const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "Services", path: "/services" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const dashboardPath = user
    ? ROLE_DASHBOARD_ROUTES[normalizeRole(user.role)]
    : "/login";

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: "rgba(255, 255, 255, 0.94)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid #E2E8F0",
        color: "#1E293B",
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 72 }, gap: 2 }}>
          {/* Brand Logo */}
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
              flexGrow: 1,
              gap: 1.2,
            }}
          >
            <Box
              component="img"
              src={logo}
              alt="CareMeal Logo"
              sx={{
                height: 40,
                width: "auto",
                objectFit: "contain",
              }}
            />
            <Box>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-0.5px",
                  background: "linear-gradient(135deg, #1976D2 0%, #0D47A1 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  lineHeight: 1.1,
                }}
              >
                CareMeal
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  display: { xs: "none", sm: "block" },
                  color: "#64748B",
                  fontSize: "0.68rem",
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                }}
              >
                CLINICAL NUTRITION PLATFORM
              </Typography>
            </Box>
          </Box>

          {/* Desktop Links */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              gap: 1,
            }}
          >
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Button
                  key={item.path}
                  component={RouterLink}
                  to={item.path}
                  sx={{
                    px: 2,
                    py: 1,
                    color: isActive ? "#1976D2" : "#475569",
                    backgroundColor: isActive ? "#EFF6FF" : "transparent",
                    fontWeight: isActive ? 700 : 500,
                    "&:hover": {
                      backgroundColor: "#EFF6FF",
                      color: "#1976D2",
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>

          {/* Desktop Auth CTA */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              gap: 1.5,
              ml: 1,
            }}
          >
            {user ? (
              <>
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={() => navigate(dashboardPath)}
                >
                  Dashboard
                </Button>
                <Button
                  variant="text"
                  color="error"
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  component={RouterLink}
                  to="/register"
                  variant="outlined"
                  color="primary"
                >
                  Register
                </Button>
                <Button
                  component={RouterLink}
                  to="/login"
                  variant="contained"
                  color="primary"
                  sx={{ px: 3 }}
                >
                  Login
                </Button>
              </>
            )}
          </Box>

          {/* Mobile Hamburger Button */}
          <IconButton
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            sx={{ display: { xs: "flex", md: "none" }, color: "#1976D2" }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </Container>

      {/* Mobile Navigation Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 280, p: 2 } }}
      >
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          mb={1}
        >
          <Typography variant="h6" fontWeight={800} color="primary.main">
            CareMeal
          </Typography>
          <IconButton
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider sx={{ mb: 1.5 }} />
        <List disablePadding>
          {NAV_LINKS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItemButton
                key={item.path}
                component={RouterLink}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  "&.Mui-selected": {
                    backgroundColor: "#EFF6FF",
                    color: "#1976D2",
                  },
                }}
              >
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontWeight: isActive ? 700 : 500 }}
                />
              </ListItemButton>
            );
          })}
        </List>
        <Divider sx={{ my: 2 }} />
        <Box display="flex" flexDirection="column" gap={1.5}>
          {user ? (
            <>
              <Button
                variant="contained"
                fullWidth
                onClick={() => {
                  setMobileOpen(false);
                  navigate(dashboardPath);
                }}
              >
                Go to Dashboard
              </Button>
              <Button
                variant="outlined"
                color="error"
                fullWidth
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                  navigate("/login");
                }}
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                fullWidth
                onClick={() => setMobileOpen(false)}
              >
                Login
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                variant="outlined"
                fullWidth
                onClick={() => setMobileOpen(false)}
              >
                Create Account
              </Button>
            </>
          )}
        </Box>
      </Drawer>
    </AppBar>
  );
}
