import {
  Users,
  UserCog,
  Calendar,
  Receipt,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { AppointmentStatus, BillStatus } from "@prisma/client";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { AppointmentsChart } from "@/components/dashboard/appointments-chart";

async function getDashboardStats() {
  try {
    const [
      totalPatients,
      totalDoctors,
      todayAppointments,
      pendingBills,
      recentAppointments,
      recentBills,
    ] = await Promise.all([
      prisma.patient.count(),
      prisma.doctor.count(),
      prisma.appointment.count({
        where: {
          date: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      }),
      prisma.bill.count({ where: { status: BillStatus.PENDING } }),
      prisma.appointment.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          patient: { include: { user: { select: { name: true } } } },
          doctor: { include: { user: { select: { name: true } } } },
        },
      }),
      prisma.bill.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          patient: { include: { user: { select: { name: true } } } },
        },
      }),
    ]);

    return {
      totalPatients,
      totalDoctors,
      todayAppointments,
      pendingBills,
      recentAppointments,
      recentBills,
    };
  } catch {
    return {
      totalPatients: 0,
      totalDoctors: 0,
      todayAppointments: 0,
      pendingBills: 0,
      recentAppointments: [],
      recentBills: [],
    };
  }
}

const statusColors: Record<AppointmentStatus, "success" | "info" | "warning" | "destructive" | "secondary"> = {
  SCHEDULED: "info",
  CONFIRMED: "success",
  COMPLETED: "secondary",
  CANCELLED: "destructive",
  NO_SHOW: "warning",
};

const billStatusColors: Record<BillStatus, "success" | "warning" | "destructive" | "secondary"> = {
  PAID: "success",
  PENDING: "warning",
  PARTIALLY_PAID: "info" as "secondary",
  CANCELLED: "destructive",
};

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  const statCards = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
      trend: "+12%",
      trendUp: true,
    },
    {
      title: "Active Doctors",
      value: stats.totalDoctors,
      icon: UserCog,
      color: "text-green-600",
      bg: "bg-green-50",
      trend: "+3%",
      trendUp: true,
    },
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      icon: Calendar,
      color: "text-cyan-600",
      bg: "bg-cyan-50",
      trend: "+8%",
      trendUp: true,
    },
    {
      title: "Pending Bills",
      value: stats.pendingBills,
      icon: Receipt,
      color: "text-orange-600",
      bg: "bg-orange-50",
      trend: "-5%",
      trendUp: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, Admin 👋
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Here&apos;s what&apos;s happening at your hospital today.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card key={card.title}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">{card.title}</p>
                  <p className="text-3xl font-bold mt-1">{card.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {card.trendUp ? (
                      <ArrowUpRight className="h-3 w-3 text-green-500" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3 text-red-500" />
                    )}
                    <span className={`text-xs font-medium ${card.trendUp ? "text-green-600" : "text-red-600"}`}>
                      {card.trend} this month
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-xl ${card.bg}`}>
                  <card.icon className={`h-6 w-6 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-cyan-500" />
              Monthly Revenue
            </CardTitle>
            <CardDescription>Revenue collected over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-cyan-500" />
              Appointments Overview
            </CardTitle>
            <CardDescription>Appointment status distribution this month</CardDescription>
          </CardHeader>
          <CardContent>
            <AppointmentsChart />
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Appointments */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Appointments</CardTitle>
            <CardDescription>Latest scheduled appointments</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.recentAppointments.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No appointments yet</p>
            ) : (
              <div className="space-y-3">
                {stats.recentAppointments.map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                    <div>
                      <p className="text-sm font-medium">{apt.patient.user.name}</p>
                      <p className="text-xs text-slate-500">
                        Dr. {apt.doctor.user.name} · {formatDateTime(apt.date)}
                      </p>
                    </div>
                    <Badge variant={statusColors[apt.status]}>
                      {apt.status.replace("_", " ")}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Bills */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Bills</CardTitle>
            <CardDescription>Latest billing activity</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.recentBills.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No bills yet</p>
            ) : (
              <div className="space-y-3">
                {stats.recentBills.map((bill) => (
                  <div key={bill.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                    <div>
                      <p className="text-sm font-medium">{bill.patient.user.name}</p>
                      <p className="text-xs text-slate-500">
                        #{bill.billNumber} · {formatCurrency(bill.totalAmount)}
                      </p>
                    </div>
                    <Badge variant={billStatusColors[bill.status]}>
                      {bill.status.replace("_", " ")}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
