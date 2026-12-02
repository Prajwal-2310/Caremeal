import React, { type ReactNode } from "react";
import { Box, Card, CardContent, Typography } from "@mui/material";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  subtitle?: string;
  accentBg?: string;
  accentColor?: string;
  badge?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  subtitle,
  accentBg = "#E3F2FD",
  accentColor = "#1976D2",
  badge,
}) => {
  return (
    <Card
      sx={{
        height: "100%",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 10px 24px rgba(25, 118, 210, 0.1)",
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 2.5,
              backgroundColor: accentBg,
              color: accentColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </Box>
          {badge && (
            <Typography
              variant="caption"
              sx={{
                px: 1.2,
                py: 0.4,
                borderRadius: 99,
                backgroundColor: "#EFF6FF",
                color: "#1976D2",
                fontWeight: 600,
              }}
            >
              {badge}
            </Typography>
          )}
        </Box>
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          {title}
        </Typography>
        <Typography variant="h4" fontWeight={800} color="text.primary" mt={0.5}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;

