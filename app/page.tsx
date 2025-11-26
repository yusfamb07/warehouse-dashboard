"use client";

import { useAuth, AuthProvider } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";
import { DashboardLayout } from "@/components/dashboard-layout";
import { VendorManagement } from "@/components/master-data/vendor-management";
import { ItemManagement } from "@/components/master-data/item-management";
import { GarmentManagement } from "@/components/master-data/garment-management";
import { TransactionManagement } from "@/components/transactions/transaction-management";
import { StockOpnameManagement } from "@/components/stock-opname/stock-opname-management";
import { AnalyticsDashboard } from "@/components/dashboard/analytics-dashboard";
import { useState } from "react";

function MasterDataPage() {
  const [activeTab, setActiveTab] = useState("vendors");

  return (
    <div>
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab("vendors")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "vendors"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Vendors
            </button>
            <button
              onClick={() => setActiveTab("garments")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "garments"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Garments
            </button>
            <button
              onClick={() => setActiveTab("items")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "items"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Items
            </button>
          </nav>
        </div>
      </div>

      {activeTab === "vendors" && <VendorManagement />}
      {activeTab === "garments" && <GarmentManagement />}
      {activeTab === "items" && <ItemManagement />}
    </div>
  );
}

function TransactionsPage() {
  return <TransactionManagement />;
}

function StockOpnamePage() {
  return <StockOpnameManagement />;
}

function AppContent() {
  const { user, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState("dashboard");

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <AnalyticsDashboard />;
      case "master-data":
        return <MasterDataPage />;
      case "transactions":
        return <TransactionsPage />;
      case "stock-opname":
        return <StockOpnamePage />;
      default:
        return <AnalyticsDashboard />;
    }
  };

  return (
    <DashboardLayout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderPage()}
    </DashboardLayout>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
