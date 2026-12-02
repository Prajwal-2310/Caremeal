import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Hospital,
  MapPin,
  Phone,
  RefreshCw,
} from "lucide-react";
import hospitalService from "../../services/hospitalService";
import type { Hospital as HospitalData } from "../../types/patient.types";
import { useToast } from "../../hooks/useToast";
import StatCard from "../../components/common/StatCard";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { extractApiErrorMessage } from "../../utils/validation";

const emptyForm = {
  hospital_name: "",
  address: "",
  city: "",
  contact_number: "",
};

function ManageHospitals() {
  const [hospitals, setHospitals] = useState<HospitalData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchHospitals = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    hospitalService
      .getAllHospitals()
      .then((data) => {
        if (!active) return;
        setHospitals(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load hospitals."));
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
    setFormData(emptyForm);
    setFormError(null);
    setShowForm(true);
  };

  const handleEdit = (hospital: HospitalData) => {
    setEditingId(hospital.hospital_id);
    setFormData({
      hospital_name: hospital.hospital_name || "",
      address: hospital.address || "",
      city: hospital.city || "",
      contact_number: hospital.contact_number || "",
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (
      !formData.hospital_name.trim() ||
      !formData.address.trim() ||
      !formData.city.trim()
    ) {
      setFormError("Hospital name, address, and city are required.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        hospital_name: formData.hospital_name.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        contact_number: formData.contact_number.trim(),
      };

      if (editingId !== null) {
        await hospitalService.updateHospital(editingId, payload);
        showSuccess("Hospital details updated successfully.");
      } else {
        await hospitalService.createHospital(payload);
        showSuccess("New hospital added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
      await fetchHospitals();
    } catch (err: unknown) {
      setFormError(
        extractApiErrorMessage(err, "Failed to save hospital details.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    setSubmitting(true);
    try {
      await hospitalService.deleteHospital(deleteId);
      showSuccess("Hospital deleted successfully.");
      setDeleteId(null);
      await fetchHospitals();
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Failed to delete hospital."));
      setDeleteId(null);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredHospitals = hospitals.filter((hospital) =>
    [
      hospital.hospital_name,
      hospital.address,
      hospital.city,
      hospital.contact_number || "",
    ].some((value) => value.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const uniqueCities = new Set(
    hospitals.map((h) => (h.city || "").toLowerCase().trim()).filter(Boolean)
  ).size;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manage Hospitals
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add, update, and manage partner hospital locations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchHospitals}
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
            Add Hospital
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchHospitals} />}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          title="Total Hospitals"
          value={hospitals.length}
          icon={<Hospital size={22} />}
        />
        <StatCard
          title="Cities Covered"
          value={uniqueCities}
          icon={<MapPin size={22} />}
          accentBg="#E0F2FE"
          accentColor="#0288D1"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">Registered Hospitals</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              View and maintain hospital records.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search hospitals..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading hospitals..." />
          ) : (
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Hospital</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredHospitals.map((hospital) => (
                  <tr
                    key={hospital.hospital_id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                          <Hospital size={19} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {hospital.hospital_name}
                          </p>
                          <p className="text-xs text-slate-400">
                            ID: #{hospital.hospital_id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {hospital.city}
                      </p>
                      <p className="text-xs text-slate-400">
                        {hospital.address}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="flex items-center gap-2 text-sm text-slate-700">
                        <Phone size={14} className="text-slate-400" />
                        {hospital.contact_number || "Not provided"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(hospital)}
                          title="Edit hospital"
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => setDeleteId(hospital.hospital_id)}
                          title="Delete hospital"
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredHospitals.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No hospitals found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Showing {filteredHospitals.length} of {hospitals.length} hospitals
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId !== null ? "Edit Hospital" : "Add New Hospital"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Enter hospital information.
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
                  Hospital Name *
                </label>
                <input
                  type="text"
                  name="hospital_name"
                  value={formData.hospital_name}
                  onChange={handleChange}
                  required
                  maxLength={150}
                  placeholder="Enter hospital name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Address *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  maxLength={255}
                  placeholder="Enter address"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  placeholder="Enter city"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Contact Number
                </label>
                <input
                  type="tel"
                  name="contact_number"
                  value={formData.contact_number}
                  onChange={handleChange}
                  maxLength={20}
                  placeholder="Enter contact phone number"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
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
                    : "Add Hospital"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Hospital?"
        message="Are you sure you want to delete this hospital? If referenced by existing patients or orders, the backend will prevent deletion."
        confirmLabel="Delete"
        confirmColor="error"
        loading={submitting}
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
}

export default ManageHospitals;
