import { useState, useEffect } from "react";
import api from "../services/api";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

export const Drivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const { data } = await api.get("/drivers");
        setDrivers(data.drivers || []);
      } catch (error) {
        toast.error("Failed to fetch drivers");
      } finally {
        setLoading(false);
      }
    };
    fetchDrivers();
  }, []);

  const columns = [
    { header: "Name", accessor: "name" },
    { header: "License Number", accessor: "licenseNumber" },
    { header: "Phone", accessor: "phone" },
    { 
      header: "Status", 
      cell: (row) => (
        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
          row.status === 'Available' ? 'bg-green-100/10 text-emerald-400' : 'bg-blue-100/10 text-blue-400'
        }`}>
          {row.status}
        </span>
      )
    },
    { header: "Experience (Yrs)", accessor: "experienceYears" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Drivers Registry</h2>
          <p className="text-sm text-textMuted">Manage your fleet drivers</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Driver
        </Button>
      </div>

      <DataTable columns={columns} data={drivers} loading={loading} />
    </div>
  );
};
