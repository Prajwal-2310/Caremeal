import React from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

interface LoaderProps {
  message?: string;
  fullScreen?: boolean;
}

export const Loader: React.FC<LoaderProps> = ({
  message = "Loading...",
  fullScreen = false,
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        py: fullScreen ? 0 : 10,
        minHeight: fullScreen ? "100vh" : "auto",
      }}
    >
      <CircularProgress size={40} thickness={4} sx={{ color: "#1976D2" }} />
      <Typography variant="body2" color="text.secondary" fontWeight={500}>
        {message}
      </Typography>
    </Box>
  );
};

export default Loader;
