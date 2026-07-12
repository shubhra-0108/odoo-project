import { useAuth } from "../context/AuthContext";

export const Settings = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        <p className="text-sm text-textMuted">Manage your account preferences</p>
      </div>

      <div className="rounded-xl bg-card p-6 border border-gray-800">
        <h3 className="text-lg font-medium text-white mb-4">Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-textMuted">Full Name</label>
            <p className="text-white font-medium">{user?.name}</p>
          </div>
          <div>
            <label className="text-sm text-textMuted">Email Address</label>
            <p className="text-white font-medium">{user?.email}</p>
          </div>
          <div>
            <label className="text-sm text-textMuted">Role</label>
            <p className="text-white font-medium">{user?.role}</p>
          </div>
          <div>
            <label className="text-sm text-textMuted">Department</label>
            <p className="text-white font-medium">{user?.department}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
