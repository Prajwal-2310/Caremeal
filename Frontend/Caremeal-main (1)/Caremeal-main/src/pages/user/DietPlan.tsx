import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Divider,
  MenuItem,
  TextField,
} from "@mui/material";
import {
  Assignment as DietIcon,
  Person as PersonIcon,
  MedicalServices as DoctorIcon,
  Block as RestrictionIcon,
  Event as CalendarIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import dietService from "../../services/dietService";
import patientService from "../../services/patientService";
import type {
  DietPlan as DietPlanType,
  Patient,
} from "../../types/patient.types";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import EmptyState from "../../components/common/EmptyState";
import { extractApiErrorMessage } from "../../utils/validation";

export const DietPlan: React.FC = () => {
  const [dietPlans, setDietPlans] = useState<DietPlanType[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([dietService.getMyDietPlans(), patientService.getMyPatients()])
      .then(([plansData, patientsData]) => {
        if (!active) return;
        setDietPlans(plansData);
        setPatients(patientsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load diet plans."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const patientMap = new Map<number, string>();
  patients.forEach((p) => patientMap.set(p.patient_id, p.patient_name));

  const filteredPlans = dietPlans.filter((plan) =>
    selectedPatientId === "all"
      ? true
      : String(plan.patient_id) === selectedPatientId
  );

  return (
    <Box>
      <PageHeader
        title="Prescribed Diet Plans"
        subtitle="Review physician and dietitian instructions, food restrictions, and clinical diets"
        actions={
          <>
            {patients.length > 0 && (
              <TextField
                select
                size="small"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                sx={{ minWidth: 180, backgroundColor: "#FFFFFF" }}
                aria-label="Filter diet plans by patient"
              >
                <MenuItem value="all">All Patients</MenuItem>
                {patients.map((p) => (
                  <MenuItem key={p.patient_id} value={String(p.patient_id)}>
                    {p.patient_name}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={fetchData}
              disabled={loading}
            >
              Refresh
            </Button>
          </>
        }
      />

      {error && (
        <Box mb={3}>
          <ErrorBanner message={error} onRetry={fetchData} />
        </Box>
      )}

      {loading ? (
        <Loader message="Loading diet prescriptions..." />
      ) : filteredPlans.length === 0 ? (
        <EmptyState
          icon={<DietIcon sx={{ fontSize: 34 }} />}
          title="No Diet Plans Prescribed"
          description="There are currently no active diet plans prescribed for the selected patient(s). Diet plans appear here once entered by hospital dietitians."
        />
      ) : (
        <Grid container spacing={3}>
          {filteredPlans.map((plan) => (
            <Grid size={{ xs: 12, md: 6 }} key={plan.diet_id}>
              <Card
                sx={{
                  height: "100%",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 10px 24px rgba(25, 118, 210, 0.12)",
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    mb={2}
                  >
                    <Box>
                      <Typography variant="h6" fontWeight={700}>
                        {plan.diet_type}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight={500}
                      >
                        Plan ID: #{plan.diet_id}
                      </Typography>
                    </Box>
                    <Chip
                      label="Clinical Diet"
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: "0.75rem",
                        backgroundColor: "#EFF6FF",
                        color: "#1976D2",
                        border: "1px solid #BFDBFE",
                      }}
                    />
                  </Box>

                  <Divider sx={{ mb: 2 }} />

                  <Box display="flex" flexDirection="column" gap={1.5}>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <PersonIcon fontSize="small" sx={{ color: "#1976D2" }} />
                      <Typography variant="body2">
                        <strong>Patient:</strong>{" "}
                        {patientMap.get(plan.patient_id) ||
                          `Patient #${plan.patient_id}`}
                      </Typography>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1.5}>
                      <DoctorIcon fontSize="small" sx={{ color: "#0288D1" }} />
                      <Typography variant="body2">
                        <strong>Prescribed By:</strong> {plan.prescribed_by}
                      </Typography>
                    </Box>

                    {plan.food_restrictions && (
                      <Box display="flex" alignItems="flex-start" gap={1.5}>
                        <RestrictionIcon
                          fontSize="small"
                          sx={{ color: "#DC2626", mt: 0.3 }}
                        />
                        <Typography variant="body2">
                          <strong>Restrictions:</strong> {plan.food_restrictions}
                        </Typography>
                      </Box>
                    )}

                    {plan.instructions && (
                      <Box
                        sx={{
                          mt: 1,
                          p: 2,
                          borderRadius: 2,
                          backgroundColor: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                        }}
                      >
                        <Typography
                          variant="caption"
                          fontWeight={700}
                          color="text.secondary"
                          display="block"
                          gutterBottom
                        >
                          DIETARY INSTRUCTIONS
                        </Typography>
                        <Typography variant="body2" color="text.primary">
                          {plan.instructions}
                        </Typography>
                      </Box>
                    )}

                    <Box display="flex" alignItems="center" gap={1.5} mt={1}>
                      <CalendarIcon
                        fontSize="small"
                        sx={{ color: "#64748B" }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        Valid: {new Date(plan.start_date).toLocaleDateString()}{" "}
                        {plan.end_date
                          ? `to ${new Date(plan.end_date).toLocaleDateString()}`
                          : "(Ongoing)"}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default DietPlan;
