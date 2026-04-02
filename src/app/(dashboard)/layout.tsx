import { DashboardLayout } from "@/components/layout/dashboard-layout";
import type { Session } from "next-auth";

// Mock session — remove when DB is connected and auth is enabled.
const mockSession: Session = {
  user: { id: "mock-id", name: "Admin User", email: "admin@medicare.com", role: "ADMIN" },
  expires: "2099-01-01",
};

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout session={mockSession}>{children}</DashboardLayout>;
}
