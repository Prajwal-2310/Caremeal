import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Divider,
  MenuItem,
  TextField,
} from "@mui/material";
import {
  EventNote as ScheduleIcon,
  Person as PersonIcon,
  AccessTime as TimeIcon,
  CalendarToday as DateIcon,
  Refresh as RefreshIcon,
  Restaurant as MealIcon,
  ShoppingBag as OrderIcon,
} from "@mui/icons-material";
import dietService from "../../services/dietService";
import patientService from "../../services/patientService";
import type { MealScheduleItem, Patient } from "../../types/patient.types";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import EmptyState from "../../components/common/EmptyState";
import StatusChip from "../../components/common/StatusChip";
import { extractApiErrorMessage } from "../../utils/validation";

export type { MealScheduleItem };

export const MealSchedule: React.FC = () => {
  const [schedules, setSchedules] = useState<MealScheduleItem[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const navigate = useNavigate();

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      dietService.getMealSchedules(),
      patientService.getMyPatients(),
    ])
      .then(([schedulesData, patientsData]) => {
        if (!active) return;
        setSchedules(schedulesData);
        setPatients(patientsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Failed to load meal schedules.")
          );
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

  const filteredSchedules = schedules.filter((s) =>
    selectedPatientId === "all"
      ? true
      : String(s.patient_id) === selectedPatientId
  );

  return (
    <Box>
      <PageHeader
        title="Patient Meal Schedules"
        subtitle="Track daily clinical meal timetables across breakfast, lunch, and dinner"
        actions={
          <>
            {patients.length > 0 && (
              <TextField
                select
                size="small"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                sx={{ minWidth: 180, backgroundColor: "#FFFFFF" }}
                aria-label="Filter schedules by patient"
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
        <Loader message="Loading scheduled meal slots..." />
      ) : filteredSchedules.length === 0 ? (
        <EmptyState
          icon={<ScheduleIcon sx={{ fontSize: 34 }} />}
          title="No Meal Schedules Found"
          description="There are currently no active meal schedules assigned for the selected patient(s). Schedules appear here once planned by hospital nutrition staff."
        />
      ) : (
        <Grid container spacing={3}>
          {filteredSchedules.map((schedule) => {
            const canOrder =
              (schedule.schedule_status || "").toLowerCase() === "scheduled" &&
              !schedule.order_id;

            return (
              <Grid
                size={{ xs: 12, md: 6, lg: 4 }}
                key={schedule.schedule_id}
              >
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-3px)",
                      boxShadow: "0 10px 24px rgba(25, 118, 210, 0.12)",
                    },
                  }}
                >
                  <CardContent
                    sx={{
                      p: 3,
                      flexGrow: 1,
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="flex-start"
                      mb={2}
                    >
                      <Box>
                        <Typography
                          variant="h6"
                          fontWeight={700}
                          sx={{ textTransform: "capitalize" }}
                        >
                          {schedule.meal_type}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          fontWeight={500}
                        >
                          Schedule ID: #{schedule.schedule_id}
                        </Typography>
                      </Box>
                      <StatusChip
                        status={schedule.schedule_status || "scheduled"}
                      />
                    </Box>

                    <Divider sx={{ mb: 2 }} />

                    <Box
                      display="flex"
                      flexDirection="column"
                      gap={1.5}
                      flexGrow={1}
                    >
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <PersonIcon
                          fontSize="small"
                          sx={{ color: "#1976D2" }}
                        />
                        <Typography variant="body2">
                          <strong>Patient:</strong>{" "}
                          {patientMap.get(schedule.patient_id) ||
                            `Patient #${schedule.patient_id}`}
                        </Typography>
                      </Box>

                      <Box display="flex" alignItems="center" gap={1.5}>
                        <DateIcon fontSize="small" sx={{ color: "#0288D1" }} />
                        <Typography variant="body2">
                          <strong>Date:</strong>{" "}
                          {new Date(
                            schedule.scheduled_date
                          ).toLocaleDateString()}
                        </Typography>
                      </Box>

                      <Box display="flex" alignItems="center" gap={1.5}>
                        <TimeIcon fontSize="small" sx={{ color: "#64748B" }} />
                        <Typography variant="body2">
                          <strong>Time:</strong> {schedule.scheduled_time}
                        </Typography>
                      </Box>

                      {schedule.order_id && (
                        <Box display="flex" alignItems="center" gap={1.5}>
                          <MealIcon
                            fontSize="small"
                            sx={{ color: "#15803D" }}
                          />
                          <Typography
                            variant="body2"
                            color="success.main"
                            fontWeight={600}
                          >
                            Linked Order: #CM{schedule.order_id}
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {canOrder && (
                      <Box mt={2.5} pt={2} borderTop="1px solid #F1F5F9">
                        <Button
                          fullWidth
                          variant="contained"
                          size="small"
                          startIcon={<OrderIcon fontSize="small" />}
                          onClick={() => navigate("/user/food-menu")}
                        >
                          Select Meal for Slot
                        </Button>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default MealSchedule;
