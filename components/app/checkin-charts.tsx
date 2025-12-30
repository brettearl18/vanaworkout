"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { CheckIn } from "@prisma/client"

interface CheckInChartsProps {
  checkIns: CheckIn[]
}

export function CheckInCharts({ checkIns }: CheckInChartsProps) {
  // Prepare data for charts
  const chartData = checkIns
    .filter((ci) => ci.weight || ci.steps)
    .map((checkIn) => ({
      date: new Date(checkIn.date).toISOString().split("T")[0],
      dateFormatted: new Date(checkIn.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      weight: checkIn.weight,
      steps: checkIn.steps,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))

  const hasWeight = chartData.some((d) => d.weight !== null)
  const hasSteps = chartData.some((d) => d.steps !== null)

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {hasWeight && (
        <Card>
          <CardHeader>
            <CardTitle>Weight Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="dateFormatted"
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  label={{ value: "Weight (kg)", angle: -90, position: "insideLeft" }}
                />
                <Tooltip
                  formatter={(value: number | undefined) => [
                    value ? `${value} kg` : "N/A",
                    "Weight",
                  ]}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#8884d8"
                  strokeWidth={2}
                  name="Weight (kg)"
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {hasSteps && (
        <Card>
          <CardHeader>
            <CardTitle>Steps Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="dateFormatted"
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value: number) => `${(value / 1000).toFixed(0)}k`}
                  label={{ value: "Steps", angle: -90, position: "insideLeft" }}
                />
                <Tooltip
                  formatter={(value: number | undefined) => [
                    value ? `${value.toLocaleString()} steps` : "N/A",
                    "Steps",
                  ]}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="steps"
                  stroke="#82ca9d"
                  strokeWidth={2}
                  name="Steps"
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}


