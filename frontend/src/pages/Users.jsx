import { useState, useEffect } from "react";
import api from "../services/api";
import { DataTable } from "../components/DataTable";
import toast from "react-hot-toast";

export const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get("/auth/users");
        setUsers(data.users || []);
      } catch (error) {
        toast.error("Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const columns = [
    { header: "Name", accessor: "name" },
    { header: "Email", accessor: "email" },
    { header: "Role", accessor: "role" },
    { header: "Department", accessor: "department" },
    { header: "Status", accessor: "status" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">User Management</h2>
          <p className="text-sm text-textMuted">Admin view for managing all users</p>
        </div>
      </div>

      <DataTable columns={columns} data={users} loading={loading} />
    </div>
  );
};
