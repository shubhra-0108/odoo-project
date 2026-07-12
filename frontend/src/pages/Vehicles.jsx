import { useState, useEffect } from "react";
import api from "../services/api";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

export const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVehicles = async () => {
    try {
      const { data } = await api.get("/vehicles");
      setVehicles(data.vehicles || []);
    } catch (error) {
      toast.error("Failed to fetch vehicles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const columns = [
    { header: "Registration", accessor: "registrationNumber" },
    { header: "Name", accessor: "vehicleName" },
    { header: "Model", accessor: "model" },
    { header: "Type", accessor: "vehicleType" },
    { 
      header: "Status", 
      cell: (row) => (
        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
          row.status === 'Available' ? 'bg-green-100/10 text-emerald-400' : 
          row.status === 'On Trip' ? 'bg-blue-100/10 text-blue-400' : 
          'bg-yellow-100/10 text-yellow-400'
        }`}>
          {row.status}
        </span>
      )
    },
    { header: "Odometer", accessor: "odometer" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Vehicles Registry</h2>
          <p className="text-sm text-textMuted">Manage your fleet vehicles</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Vehicle
        </Button>
      </div>

      <DataTable columns={columns} data={vehicles} loading={loading} />
    </div>
  );
};
