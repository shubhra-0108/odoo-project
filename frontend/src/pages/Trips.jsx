import { useState, useEffect } from "react";
import api from "../services/api";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

export const Trips = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const { data } = await api.get("/trips");
        setTrips(data.trips || []);
      } catch (error) {
        toast.error("Failed to fetch trips");
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, []);

  const columns = [
    { header: "Trip ID", accessor: "tripId" },
    { header: "Origin", accessor: "startLocation" },
    { header: "Destination", accessor: "endLocation" },
    { 
      header: "Status", 
      cell: (row) => (
        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
          row.status === 'Completed' ? 'bg-green-100/10 text-emerald-400' : 'bg-yellow-100/10 text-yellow-400'
        }`}>
          {row.status}
        </span>
      )
    },
    { header: "Distance", cell: (row) => `${row.distance} km` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Trip Dispatcher</h2>
          <p className="text-sm text-textMuted">Monitor and manage trips</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Trip
        </Button>
      </div>

      <DataTable columns={columns} data={trips} loading={loading} />
    </div>
  );
};
