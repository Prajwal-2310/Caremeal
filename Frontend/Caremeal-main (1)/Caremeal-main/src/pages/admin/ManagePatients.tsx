import {
  useState,
  useEffect,
  useCallback,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Users,
  Hospital as HospitalIcon,
  RefreshCw,
} from "lucide-react";
import patientService from "../../services/patientService";
import hospitalService from "../../services/hospitalService";
import type { Hospital, Patient } from "../../types/patient.types";
import { useToast } from "../../hooks/useToast";
import StatCard from "../../components/common/StatCard";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { extractApiErrorMessage } from "../../utils/validation";

const emptyForm = {
  patient_name: "",
  hospital_id: "",
  room_number: "",
  admission_date: new Date().toISOString().slice(0, 10),
  discharge_date: "",
};

function ManagePatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      patientService.getMyPatients(),
      hospitalService.getAllHospitals(),
    ])
      .then(([patientsData, hospitalsData]) => {
        if (!active) return;
        setPatients(patientsData);
        setHospitals(hospitalsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Failed to load patient records.")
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

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      hospital_id: hospitals[0] ? String(hospitals[0].hospital_id) : "",
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleEdit = (p: Patient) => {
    setEditingId(p.patient_id);
    setFormData({
      patient_name: p.patient_name || "",
      hospital_id: String(p.hospital_id || ""),
      room_number: p.room_number || "",
      admission_date: p.admission_date ? p.admission_date.slice(0, 10) : "",
      discharge_date: p.discharge_date ? p.discharge_date.slice(0, 10) : "",
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (
      !formData.patient_name.trim() ||
      !formData.hospital_id ||
      !formData.admission_date
    ) {
      setFormError("Patient name, hospital, and admission date are required.");
      return;
    }

    if (
      formData.discharge_date &&
      formData.discharge_date < formData.admission_date
    ) {
      setFormError("Discharge date cannot be earlier than admission date.");
      return;
    }

    setSubmitting(true);
    const payload = {
      patient_name: formData.patient_name.trim(),
      hospital_id: Number(formData.hospital_id),
      room_number: formData.room_number.trim() || null,
      admission_date: formData.admission_date,
      discharge_date: formData.discharge_date || null,
    };

    try {
      if (editingId !== null) {
        await patientService.updatePatient(editingId, payload);
        showSuccess("Patient record updated successfully.");
      } else {
        await patientService.createPatient(payload);
        showSuccess("Patient registered successfully.");
      }
      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
      await fetchData();
    } catch (err: unknown) {
      setFormError(extractApiErrorMessage(err, "Failed to save patient."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    setSubmitting(true);
    try {
      await patientService.deletePatient(deleteId);
      showSuccess("Patient record deleted.");
      setDeleteId(null);
      await fetchData();
    } catch (err: unknown) {
      showError(
        extractApiErrorMessage(
          err,
          "Could not delete patient. There may be associated meal orders or schedules."
        )
      );
      setDeleteId(null);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPatients = patients.filter((patient) =>
    `${patient.patient_name} ${patient.room_number || ""} ${
      patient.hospital_name || ""
    } ${patient.city || ""}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manage Patients
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage hospital patient registrations and admissions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Register Patient
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchData} />}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          title="Total Registered Patients"
          value={patients.length}
          icon={<Users size={22} />}
        />
        <StatCard
          title="Hospitals Represented"
          value={new Set(patients.map((p) => p.hospital_id)).size}
          icon={<HospitalIcon size={22} />}
          accentBg="#E0F2FE"
          accentColor="#0288D1"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">Patient Records</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              List of admitted and registered patients.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading patients..." />
          ) : (
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Patient Name</th>
                  <th className="px-5 py-4">Hospital & Room</th>
                  <th className="px-5 py-4">Admission Date</th>
                  <th className="px-5 py-4">Discharge Date</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.patient_id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                          <Users size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {patient.patient_name}
                          </p>
                          <p className="text-xs text-slate-400">
                            ID: #{patient.patient_id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {patient.hospital_name ||
                          `Hospital #${patient.hospital_id}`}
                      </p>
                      <p className="text-xs text-slate-400">
                        Room: {patient.room_number || "General Ward"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {patient.admission_date
                        ? new Date(patient.admission_date).toLocaleDateString()
                        : "N/A"}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {patient.discharge_date ? (
                        <span>
                          {new Date(patient.discharge_date).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                          Currently Admitted
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(patient)}
                          title="Edit patient"
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => setDeleteId(patient.patient_id)}
                          title="Delete patient"
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredPatients.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No patients found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Showing {filteredPatients.length} of {patients.length} patients
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId !== null
                    ? "Edit Patient Record"
                    : "Register Patient"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Enter patient admission details.
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="mx-5 mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Patient Name *
                </label>
                <input
                  type="text"
                  name="patient_name"
                  value={formData.patient_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter patient full name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Hospital *
                </label>
                <select
                  name="hospital_id"
                  value={formData.hospital_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="" disabled>
                    Select hospital
                  </option>
                  {hospitals.map((h) => (
                    <option key={h.hospital_id} value={h.hospital_id}>
                      {h.hospital_name} ({h.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Room / Bed Number
                </label>
                <input
                  type="text"
                  name="room_number"
                  value={formData.room_number}
                  onChange={handleChange}
                  placeholder="e.g. Ward 3B, Bed 12"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Admission Date *
                  </label>
                  <input
                    type="date"
                    name="admission_date"
                    value={formData.admission_date}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Discharge Date
                  </label>
                  <input
                    type="date"
                    name="discharge_date"
                    value={formData.discharge_date}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting
                    ? "Saving..."
                    : editingId !== null
                    ? "Save Changes"
                    : "Register Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Patient Record?"
        message="Are you sure you want to delete this patient record?"
        confirmLabel="Delete"
        confirmColor="error"
        loading={submitting}
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
}

export default ManagePatients;
