"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { DollarSign } from "lucide-react"

interface Rental {
  id: string
  total_amount: number
  created_at: string
  status: string
}

interface RevenueChartProps {
  rentals: Rental[]
}

export function RevenueChart({ rentals }: RevenueChartProps) {
  // Process data for the last 6 months
  const processRevenueData = () => {
    const months = []
    const now = new Date()

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthName = date.toLocaleDateString("en-US", { month: "short" })
      const year = date.getFullYear()

      const monthRevenue = rentals
        .filter((rental) => {
          const rentalDate = new Date(rental.created_at)
          return (
            rentalDate.getMonth() === date.getMonth() &&
            rentalDate.getFullYear() === date.getFullYear() &&
            (rental.status === "completed" || rental.status === "active")
          )
        })
        .reduce((sum, rental) => sum + rental.total_amount, 0)

      months.push({
        month: `${monthName} ${year}`,
        revenue: monthRevenue,
      })
    }

    return months
  }

  const data = processRevenueData()
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Revenue Trend
        </CardTitle>
        <CardDescription>Monthly revenue over the last 6 months</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Total revenue (6 months)</p>
        </div>

        <ChartContainer
          config={{
            revenue: {
              label: "Revenue",
              color: "hsl(var(--chart-1))",
            },
          }}
          className="h-[200px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
              <ChartTooltip content={<ChartTooltipContent />} formatter={(value) => [`$${value}`, "Revenue"]} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="hsl(var(--chart-1))"
                fill="hsl(var(--chart-1))"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
