import { useState, useEffect } from "react";
import api from "../services/api";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

export const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const { data } = await api.get("/expenses");
        setExpenses(data.expenses || []);
      } catch (error) {
        toast.error("Failed to fetch expenses");
      } finally {
        setLoading(false);
      }
    };
    fetchExpenses();
  }, []);

  const columns = [
    { header: "Expense Type", accessor: "expenseType" },
    { header: "Amount", cell: (row) => `$${row.amount}` },
    { header: "Status", accessor: "status" },
    { header: "Date", cell: (row) => new Date(row.date).toLocaleDateString() },
    { header: "Description", accessor: "description" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Fuel & Expenses</h2>
          <p className="text-sm text-textMuted">Manage all fleet expenses</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Expense
        </Button>
      </div>

      <DataTable columns={columns} data={expenses} loading={loading} />
    </div>
  );
};
