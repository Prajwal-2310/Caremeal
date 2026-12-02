import React from "react";
import { Alert, Button } from "@mui/material";
import { RefreshCw } from "lucide-react";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, onRetry }) => {
  return (
    <Alert
      severity="error"
      sx={{
        borderRadius: 2.5,
        alignItems: "center",
        border: "1px solid #FECACA",
      }}
      action={
        onRetry ? (
          <Button
            color="error"
            size="small"
            variant="outlined"
            startIcon={<RefreshCw size={14} />}
            onClick={onRetry}
          >
            Retry
          </Button>
        ) : undefined
      }
    >
      {message}
    </Alert>
  );
};

export default ErrorBanner;

