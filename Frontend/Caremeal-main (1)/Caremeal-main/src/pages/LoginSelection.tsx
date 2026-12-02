import { useNavigate } from "react-router-dom";
import { Box, Card, CardContent, Typography, Button } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import DeliveryDiningRoundedIcon from "@mui/icons-material/DeliveryDiningRounded";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

interface PortalCard {
  title: string;
  description: string;
  icon: React.ReactNode;
  loginPath: string;
  loginLabel: string;
  registerPath?: string;
  registerLabel?: string;
}

const PORTAL_CARDS: PortalCard[] = [
  {
    title: "Customer",
    description:
      "Manage patient profiles, view diet plans, browse meals, and track orders.",
    icon: <PersonIcon sx={{ fontSize: 32, color: "#1976D2" }} />,
    loginPath: "/user-login",
    loginLabel: "Customer Login",
    registerPath: "/register",
    registerLabel: "Register Account",
  },
  {
    title: "Admin",
    description:
      "Oversee hospitals, approve partner kitchens, manage users, and monitor orders.",
    icon: <AdminPanelSettingsIcon sx={{ fontSize: 32, color: "#1976D2" }} />,
    loginPath: "/admin-login",
    loginLabel: "Admin Login",
  },
  {
    title: "Kitchen",
    description:
      "Manage kitchen profile, menu items, availability, and incoming patient orders.",
    icon: <RestaurantIcon sx={{ fontSize: 32, color: "#1976D2" }} />,
    loginPath: "/kitchen-login",
    loginLabel: "Kitchen Login",
    registerPath: "/kitchen-register",
    registerLabel: "Register Kitchen",
  },
  {
    title: "Delivery",
    description:
      "View assigned hospital room deliveries and update live fulfillment status.",
    icon: <DeliveryDiningRoundedIcon sx={{ fontSize: 32, color: "#1976D2" }} />,
    loginPath: "/delivery-login",
    loginLabel: "Delivery Login",
    registerPath: "/delivery-register",
    registerLabel: "Join as Delivery Staff",
  },
];

function LoginSelection() {
  const navigate = useNavigate();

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
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          px: { xs: 2, sm: 4 },
          py: 6,
        }}
      >
        <Typography
          variant="overline"
          sx={{ color: "#1976D2", fontWeight: 700, letterSpacing: 1.5 }}
        >
          CareMeal Access Portals
        </Typography>

        <Typography
          variant="h3"
          fontWeight={800}
          textAlign="center"
          color="text.primary"
          gutterBottom
        >
          Welcome to CareMeal
        </Typography>

        <Typography
          variant="body1"
          color="text.secondary"
          textAlign="center"
          maxWidth={540}
          mb={5}
        >
          Select your role below to sign in to your CareMeal workspace or create
          a new account.
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(4, 1fr)",
            },
            gap: 3,
            maxWidth: 1180,
            width: "100%",
          }}
        >
          {PORTAL_CARDS.map((portal) => (
            <Card
              key={portal.title}
              sx={{
                display: "flex",
                flexDirection: "column",
                textAlign: "center",
                p: 1.5,
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 14px 30px rgba(25, 118, 210, 0.12)",
                  borderColor: "#93C5FD",
                },
              }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  flexGrow: 1,
                  p: 2.5,
                }}
              >
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 3,
                    backgroundColor: "#EFF6FF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  {portal.icon}
                </Box>

                <Typography variant="h5" fontWeight={700} gutterBottom>
                  {portal.title}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 3, flexGrow: 1 }}
                >
                  {portal.description}
                </Typography>

                <Box display="flex" flexDirection="column" gap={1.2}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => navigate(portal.loginPath)}
                  >
                    {portal.loginLabel}
                  </Button>

                  {portal.registerPath && (
                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={() => navigate(portal.registerPath!)}
                    >
                      {portal.registerLabel}
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Box>

      <Footer />
    </Box>
  );
}

export default LoginSelection;
