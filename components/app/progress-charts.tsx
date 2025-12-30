"use client"

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ChartData {
  date: string
  count: number
  volume: number
}

interface ProgressChartsProps {
  workoutData: ChartData[]
}

export function ProgressCharts({ workoutData }: ProgressChartsProps) {
  // Format dates for display
  const formattedData = workoutData.map((item) => ({
    ...item,
    dateFormatted: new Date(item.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  }))

  return (
    <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Volume Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={formattedData}>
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
                tickFormatter={(value: number) => `${(value / 1000).toFixed(1)}k`}
              />
              <Tooltip
                formatter={(value: number | undefined) => [
                  value ? `${value.toLocaleString()} kg` : "0 kg",
                  "Volume",
                ]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="volume"
                stroke="#8884d8"
                strokeWidth={2}
                name="Volume (kg)"
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Volume Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={formattedData}>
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
                tickFormatter={(value: number) => `${(value / 1000).toFixed(1)}k`}
              />
              <Tooltip
                formatter={(value: number | undefined) => [
                  value ? `${value.toLocaleString()} kg` : "0 kg",
                  "Volume",
                ]}
              />
              <Legend />
              <Bar dataKey="volume" fill="#82ca9d" name="Volume (kg)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

