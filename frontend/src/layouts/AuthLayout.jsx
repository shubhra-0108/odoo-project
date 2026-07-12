import { Outlet } from "react-router-dom";

export const AuthLayout = () => {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left Side - Brand Info (Hidden on mobile) */}
      <div className="hidden w-1/2 flex-col justify-center bg-gray-100 p-12 text-gray-900 lg:flex">
        <div className="mx-auto max-w-md">
          <h1 className="mb-4 text-4xl font-bold tracking-tight">
            Transit<span className="text-primary">Ops</span>
          </h1>
          <p className="mb-8 text-xl font-medium text-gray-600">
            Smart Transport Operations Platform
          </p>
          <ul className="space-y-4 text-gray-600">
            <li className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">✓</span>
              Fleet Management
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">✓</span>
              Trip Tracking
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">✓</span>
              Expense & Fuel Logs
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">✓</span>
              Real-time Analytics
            </li>
          </ul>
        </div>
      </div>

      {/* Right Side - Form Container */}
      <div className="flex w-full flex-col justify-center px-4 py-12 sm:px-6 lg:w-1/2 lg:px-8">
        <div className="mx-auto w-full max-w-md">
          <div className="lg:hidden mb-8">
            <h1 className="text-3xl font-bold text-center text-white">
              Transit<span className="text-primary">Ops</span>
            </h1>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
};
