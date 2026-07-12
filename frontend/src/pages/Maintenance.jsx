import { useState, useEffect } from "react";
import api from "../services/api";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

export const Maintenance = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMaintenance = async () => {
      try {
        const { data } = await api.get("/maintenance");
        setRecords(data.maintenanceRecords || []);
      } catch (error) {
        toast.error("Failed to fetch maintenance records");
      } finally {
        setLoading(false);
      }
    };
    fetchMaintenance();
  }, []);

  const columns = [
    { header: "Vehicle", cell: (row) => row.vehicle?.registrationNumber || 'N/A' },
    { header: "Service Type", accessor: "serviceType" },
    { header: "Cost", cell: (row) => `$${row.cost}` },
    { header: "Status", accessor: "status" },
    { header: "Date", cell: (row) => new Date(row.date).toLocaleDateString() },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Maintenance Logs</h2>
          <p className="text-sm text-textMuted">Track vehicle servicing</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Record
        </Button>
      </div>

      <DataTable columns={columns} data={records} loading={loading} />
    </div>
  );
};
