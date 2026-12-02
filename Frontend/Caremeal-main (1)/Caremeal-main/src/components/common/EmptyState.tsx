import React, { type ReactNode } from "react";
import { Box, Button, Card, Typography } from "@mui/material";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <Card
      sx={{
        borderRadius: 3,
        border: "1px dashed rgba(25, 118, 210, 0.35)",
        backgroundColor: "#FAFDFE",
        py: 7,
        px: 3,
        textAlign: "center",
        boxShadow: "none",
      }}
    >
      <Box display="flex" flexDirection="column" alignItems="center">
        <Box
          sx={{
            width: 68,
            height: 68,
            borderRadius: "50%",
            backgroundColor: "#E3F2FD",
            color: "#1976D2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 2,
          }}
        >
          {icon}
        </Box>
        <Typography variant="h6" fontWeight={700} color="text.primary" gutterBottom>
          {title}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 460, mb: actionLabel ? 3 : 0 }}
        >
          {description}
        </Typography>
        {actionLabel && onAction && (
          <Button variant="contained" onClick={onAction} sx={{ px: 3 }}>
            {actionLabel}
          </Button>
        )}
      </Box>
    </Card>
  );
};

export default EmptyState;

