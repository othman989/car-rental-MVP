"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import { Car } from "lucide-react"

interface FleetStatusChartProps {
  available: number
  rented: number
  maintenance: number
  outOfService: number
}

export function FleetStatusChart({ available, rented, maintenance, outOfService }: FleetStatusChartProps) {
  const data = [
    { name: "Available", value: available, color: "#10b981" },
    { name: "Rented", value: rented, color: "#3b82f6" },
    { name: "Maintenance", value: maintenance, color: "#f59e0b" },
    { name: "Out of Service", value: outOfService, color: "#ef4444" },
  ].filter((item) => item.value > 0)

  const total = available + rented + maintenance + outOfService

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Car className="h-5 w-5" />
          Fleet Status
        </CardTitle>
        <CardDescription>Current status of your vehicle fleet</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="text-2xl font-bold">{total}</div>
          <p className="text-xs text-muted-foreground">Total vehicles</p>
        </div>

        {total > 0 ? (
          <div className="flex items-center gap-6">
            <ChartContainer
              config={{
                available: { label: "Available", color: "#10b981" },
                rented: { label: "Rented", color: "#3b82f6" },
                maintenance: { label: "Maintenance", color: "#f59e0b" },
                outOfService: { label: "Out of Service", color: "#ef4444" },
              }}
              className="h-[150px] w-[150px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={2} dataKey="value">
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} formatter={(value, name) => [value, name]} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>

            <div className="flex-1 space-y-2">
              {data.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm">{item.name}</span>
                  </div>
                  <span className="text-sm font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Car className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No vehicles in fleet</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
