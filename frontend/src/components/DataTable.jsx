export const DataTable = ({ columns, data, loading }) => {
  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-gray-800 bg-card">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-gray-800 bg-card text-textMuted">
        <p>No data available</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-800 bg-card">
      <table className="min-w-full divide-y divide-gray-800">
        <thead className="bg-gray-900">
          <tr>
            {columns.map((col, i) => (
              <th
                key={i}
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-textMuted"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800 bg-card">
          {data.map((row, i) => (
            <tr key={i} className="hover:bg-gray-800/50 transition-colors">
              {columns.map((col, j) => (
                <td key={j} className="whitespace-nowrap px-6 py-4 text-sm text-textBase">
                  {col.cell ? col.cell(row) : row[col.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
