import { useState, useEffect } from "react";
import api from "../services/api";
import { Users, Truck, AlertTriangle, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get("/dashboard");
        setStats(data.dashboard);
      } catch (error) {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  const kpis = [
    { name: "Total Vehicles", value: stats?.overview?.totalVehicles || 0, icon: Truck, color: "text-blue-500" },
    { name: "Active Drivers", value: stats?.overview?.totalDrivers || 0, icon: Users, color: "text-emerald-500" },
    { name: "Ongoing Trips", value: stats?.overview?.ongoingTrips || 0, icon: CheckCircle, color: "text-purple-500" },
    { name: "Vehicles in Maintenance", value: stats?.overview?.vehiclesUnderMaintenance || 0, icon: AlertTriangle, color: "text-amber-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Dashboard Overview</h2>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.name} className="overflow-hidden rounded-xl bg-card p-6 border border-gray-800 shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <kpi.icon className={`h-8 w-8 ${kpi.color}`} aria-hidden="true" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="truncate text-sm font-medium text-textMuted">{kpi.name}</dt>
                  <dd>
                    <div className="text-2xl font-bold text-white">{kpi.value}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-card p-6 border border-gray-800">
          <h3 className="text-lg font-medium text-white mb-4">Recent Activity</h3>
          <p className="text-sm text-textMuted italic">Activity feed will appear here.</p>
        </div>
        <div className="rounded-xl bg-card p-6 border border-gray-800">
          <h3 className="text-lg font-medium text-white mb-4">Financial Summary</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
              <span className="text-textMuted">Total Revenue</span>
              <span className="text-white font-medium">${stats?.financials?.totalRevenue || 0}</span>
            </div>
            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
              <span className="text-textMuted">Total Expenses</span>
              <span className="text-white font-medium">${stats?.financials?.totalExpenses || 0}</span>
            </div>
            <div className="flex justify-between items-center pb-2">
              <span className="text-textMuted">Total Fuel Cost</span>
              <span className="text-white font-medium">${stats?.financials?.totalFuelCost || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
