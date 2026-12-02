import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  Snackbar,
  Divider,
} from "@mui/material";
import {
  Add as AddIcon,
  People as PatientsIcon,
  LocalHospital as HospitalIcon,
  MeetingRoom as RoomIcon,
  CalendarMonth as CalendarIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import patientService from "../../services/patientService";
import type { Patient, Hospital } from "../../types/patient.types";

interface PatientFormData {
  hospital_id: number | "";
  patient_name: string;
  room_number: string;
  admission_date: string;
  discharge_date: string;
}

const initialFormData: PatientFormData = {
  hospital_id: "",
  patient_name: "",
  room_number: "",
  admission_date: new Date().toISOString().split("T")[0],
  discharge_date: "",
};

export const PatientProfile: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Add / Edit Dialog state
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [editingPatientId, setEditingPatientId] = useState<number | null>(null);
  const [formData, setFormData] = useState<PatientFormData>(initialFormData);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Delete Dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const [reloadTick, setReloadTick] = useState<number>(0);

  // Load hospitals & patient list
  const loadData = useCallback(() => {
    setIsLoading(true);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      patientService.getMyPatients(),
      patientService.getHospitals(),
    ])
      .then(([patientsData, hospitalsData]) => {
        if (!active) return;
        setPatients(patientsData);
        setHospitals(hospitalsData);
      })
      .catch((err: unknown) => {
        if (active) {
          const msg =
            err instanceof Error
              ? err.message
              : "Failed to load patient records.";
          setFeedback({ type: "error", message: msg });
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  // Open Dialog for Add
  const handleOpenAddDialog = () => {
    setEditingPatientId(null);
    setFormData({
      hospital_id: hospitals.length > 0 ? hospitals[0].hospital_id : "",
      patient_name: "",
      room_number: "",
      admission_date: new Date().toISOString().split("T")[0],
      discharge_date: "",
    });
    setFormError(null);
    setDialogOpen(true);
  };

  // Open Dialog for Edit
  const handleOpenEditDialog = (patient: Patient) => {
    setEditingPatientId(patient.patient_id);
    setFormData({
      hospital_id: patient.hospital_id,
      patient_name: patient.patient_name,
      room_number: patient.room_number || "",
      admission_date: patient.admission_date
        ? patient.admission_date.split("T")[0]
        : "",
      discharge_date: patient.discharge_date
        ? patient.discharge_date.split("T")[0]
        : "",
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (!isSubmitting) {
      setDialogOpen(false);
      setFormError(null);
    }
  };

  // Handle Form Input Change
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "hospital_id" ? (value === "" ? "" : Number(value)) : value,
    }));
  };

  // Handle Form Submit (Add or Edit)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const { hospital_id, patient_name, room_number, admission_date, discharge_date } =
      formData;

    if (!patient_name.trim()) {
      setFormError("Patient name is required.");
      return;
    }

    if (!hospital_id) {
      setFormError("Please select a hospital.");
      return;
    }

    if (!admission_date) {
      setFormError("Admission date is required.");
      return;
    }

    if (discharge_date && discharge_date < admission_date) {
      setFormError("Discharge date cannot be prior to admission date.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingPatientId) {
        // Update existing patient
        await patientService.updatePatient(editingPatientId, {
          hospital_id: Number(hospital_id),
          patient_name: patient_name.trim(),
          room_number: room_number.trim() || null,
          admission_date,
          discharge_date: discharge_date || null,
        });
        setFeedback({
          type: "success",
          message: "Patient profile updated successfully.",
        });
      } else {
        // Register new patient
        await patientService.createPatient({
          hospital_id: Number(hospital_id),
          patient_name: patient_name.trim(),
          room_number: room_number.trim() || null,
          admission_date,
          discharge_date: discharge_date || null,
        });
        setFeedback({
          type: "success",
          message: "Patient registered successfully.",
        });
      }

      setDialogOpen(false);
      await loadData();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "An error occurred while saving patient.";
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Delete Confirmation Dialog
  const handleOpenDeleteDialog = (patient: Patient) => {
    setPatientToDelete(patient);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    if (!isDeleting) {
      setDeleteDialogOpen(false);
      setPatientToDelete(null);
    }
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!patientToDelete) return;
    setIsDeleting(true);
    try {
      await patientService.deletePatient(patientToDelete.patient_id);
      setFeedback({
        type: "success",
        message: `Patient ${patientToDelete.patient_name} removed successfully.`,
      });
      setDeleteDialogOpen(false);
      setPatientToDelete(null);
      await loadData();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete patient record.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDateDisplay = (dateString?: string | null) => {
    if (!dateString) return "N/A";
    const dateObj = new Date(dateString);
    if (isNaN(dateObj.getTime())) return dateString;
    return dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Box>
      {/* Header Section */}
      <Box
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        gap={2}
        mb={3.5}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>
            My Patients
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage patient profiles, assigned rooms, and admission status
          </Typography>
        </Box>

        <Box display="flex" gap={1.5} width={{ xs: "100%", sm: "auto" }}>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<RefreshIcon />}
            onClick={loadData}
            disabled={isLoading}
            sx={{ borderRadius: 2 }}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleOpenAddDialog}
            sx={{
              borderRadius: 2,
              px: 3,
              boxShadow: "0 4px 12px rgba(25, 118, 210, 0.25)",
              background: "linear-gradient(135deg, #1976D2 0%, #1565C0 100%)",
            }}
          >
            Add Patient
          </Button>
        </Box>
      </Box>

      {/* Loading State */}
      {isLoading ? (
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          py={12}
        >
          <CircularProgress size={44} sx={{ color: "#1976D2", mb: 2 }} />
          <Typography variant="body2" color="text.secondary">
            Loading your patients...
          </Typography>
        </Box>
      ) : patients.length === 0 ? (
        /* Empty State */
        <Card
          sx={{
            borderRadius: 3,
            boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
            border: "1px dashed rgba(25, 118, 210, 0.3)",
            backgroundColor: "#FAFDFE",
            py: 8,
            px: 3,
            textAlign: "center",
          }}
        >
          <Box display="flex" flexDirection="column" alignItems="center">
            <Box
              sx={{
                width: 70,
                height: 70,
                borderRadius: "50%",
                backgroundColor: "#E3F2FD",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
              }}
            >
              <PatientsIcon sx={{ fontSize: 36, color: "#1976D2" }} />
            </Box>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              No Patients Registered Yet
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ maxWidth: 460, mb: 3 }}
            >
              Add a family member or patient admitted to a hospital to start
              scheduling clinical meals and tracking diet plans.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenAddDialog}
              sx={{ borderRadius: 2 }}
            >
              Register First Patient
            </Button>
          </Box>
        </Card>
      ) : (
        /* Patient Cards Grid */
        <Grid container spacing={3}>
          {patients.map((patient) => {
            const isDischarged = Boolean(patient.discharge_date);

            return (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={patient.patient_id}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 3,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    border: "1px solid rgba(0,0,0,0.08)",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-3px)",
                      boxShadow: "0 8px 20px rgba(25, 118, 210, 0.12)",
                    },
                  }}
                >
                  <CardContent sx={{ p: 3, flexGrow: 1 }}>
                    {/* Header: Name and Status Chip */}
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="flex-start"
                      mb={2}
                    >
                      <Box>
                        <Typography variant="h6" fontWeight={700} color="#1E293B">
                          {patient.patient_name}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontWeight: 500 }}
                        >
                          Patient ID: #{patient.patient_id}
                        </Typography>
                      </Box>
                      <Chip
                        label={isDischarged ? "Discharged" : "Admitted"}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: "0.75rem",
                          backgroundColor: isDischarged ? "#F1F5F9" : "#E8F5E9",
                          color: isDischarged ? "#64748B" : "#2E7D32",
                          border: `1px solid ${
                            isDischarged ? "#CBD5E1" : "#A5D6A7"
                          }`,
                        }}
                      />
                    </Box>

                    <Divider sx={{ mb: 2, opacity: 0.6 }} />

                    {/* Details List */}
                    <Box display="flex" flexDirection="column" gap={1.2}>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <HospitalIcon fontSize="small" sx={{ color: "#1976D2" }} />
                        <Typography variant="body2" color="#334155">
                          <strong>Hospital:</strong>{" "}
                          {patient.hospital_name || `Hospital ID #${patient.hospital_id}`}
                          {patient.city ? ` (${patient.city})` : ""}
                        </Typography>
                      </Box>

                      <Box display="flex" alignItems="center" gap={1.5}>
                        <RoomIcon fontSize="small" sx={{ color: "#26A69A" }} />
                        <Typography variant="body2" color="#334155">
                          <strong>Room:</strong>{" "}
                          {patient.room_number ? `Room ${patient.room_number}` : "Not Assigned"}
                        </Typography>
                      </Box>

                      <Box display="flex" alignItems="center" gap={1.5}>
                        <CalendarIcon fontSize="small" sx={{ color: "#78909C" }} />
                        <Typography variant="body2" color="#334155">
                          <strong>Admitted:</strong>{" "}
                          {formatDateDisplay(patient.admission_date)}
                        </Typography>
                      </Box>

                      {patient.discharge_date && (
                        <Box display="flex" alignItems="center" gap={1.5}>
                          <CalendarIcon fontSize="small" sx={{ color: "#EF5350" }} />
                          <Typography variant="body2" color="#334155">
                            <strong>Discharged:</strong>{" "}
                            {formatDateDisplay(patient.discharge_date)}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </CardContent>

                  <Divider sx={{ opacity: 0.6 }} />

                  {/* Actions */}
                  <CardActions sx={{ px: 2.5, py: 1.5, justifyContent: "flex-end", gap: 1 }}>
                    <Button
                      size="small"
                      startIcon={<EditIcon fontSize="small" />}
                      onClick={() => handleOpenEditDialog(patient)}
                      sx={{ color: "#1976D2" }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      startIcon={<DeleteIcon fontSize="small" />}
                      onClick={() => handleOpenDeleteDialog(patient)}
                    >
                      Delete
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Add / Edit Patient Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3, p: 1 },
        }}
      >
        <DialogTitle sx={{ pb: 1, fontWeight: 700, color: "#1976D2" }}>
          {editingPatientId ? "Edit Patient Profile" : "Register New Patient"}
        </DialogTitle>

        <form onSubmit={handleSubmitForm} noValidate>
          <DialogContent>
            {formError && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                {formError}
              </Alert>
            )}

            <Box display="flex" flexDirection="column" gap={2.5}>
              <TextField
                label="Patient Full Name"
                name="patient_name"
                required
                fullWidth
                value={formData.patient_name}
                onChange={handleInputChange}
                placeholder="e.g. Robert Smith"
                autoFocus
              />

              <TextField
                label="Assigned Hospital"
                name="hospital_id"
                select
                required
                fullWidth
                value={formData.hospital_id}
                onChange={handleInputChange}
                helperText="Select the hospital where the patient is admitted"
              >
                {hospitals.map((h) => (
                  <MenuItem key={h.hospital_id} value={h.hospital_id}>
                    {h.hospital_name} — {h.city}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Room / Ward Number (Optional)"
                name="room_number"
                fullWidth
                value={formData.room_number}
                onChange={handleInputChange}
                placeholder="e.g. Ward 4B, Room 204"
              />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Admission Date"
                    name="admission_date"
                    type="date"
                    required
                    fullWidth
                    value={formData.admission_date}
                    onChange={handleInputChange}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Discharge Date (Optional)"
                    name="discharge_date"
                    type="date"
                    fullWidth
                    value={formData.discharge_date}
                    onChange={handleInputChange}
                    slotProps={{ inputLabel: { shrink: true } }}
                    helperText="Leave empty if actively admitted"
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
            <Button
              onClick={handleCloseDialog}
              disabled={isSubmitting}
              sx={{ color: "text.secondary" }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              sx={{
                px: 3,
                borderRadius: 2,
                background: "linear-gradient(135deg, #1976D2 0%, #1565C0 100%)",
              }}
            >
              {isSubmitting ? (
                <Box display="flex" alignItems="center" gap={1}>
                  <CircularProgress size={18} color="inherit" />
                  <span>Saving...</span>
                </Box>
              ) : editingPatientId ? (
                "Update Patient"
              ) : (
                "Save Patient"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#D32F2F" }}>
          Confirm Patient Removal
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to remove{" "}
            <strong>{patientToDelete?.patient_name}</strong>?
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
            This action cannot be undone. Associated historical orders will be preserved.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleCloseDeleteDialog}
            disabled={isDeleting}
            sx={{ color: "text.secondary" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            sx={{ borderRadius: 2 }}
          >
            {isDeleting ? (
              <Box display="flex" alignItems="center" gap={1}>
                <CircularProgress size={18} color="inherit" />
                <span>Deleting...</span>
              </Box>
            ) : (
              "Delete Patient"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Toast */}
      <Snackbar
        open={Boolean(feedback)}
        autoHideDuration={4000}
        onClose={() => setFeedback(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        {feedback ? (
          <Alert
            onClose={() => setFeedback(null)}
            severity={feedback.type}
            variant="filled"
            sx={{ width: "100%", borderRadius: 2 }}
          >
            {feedback.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
};

export default PatientProfile;

