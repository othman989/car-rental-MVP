"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, Car, Users, Calendar } from "lucide-react"

interface ActivityLog {
  id: string
  action_type: string
  entity_type: string
  created_at: string
  new_values: any
}

export function RecentActivity() {
  const [activities, setActivities] = useState<ActivityLog[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchActivities = async () => {
      const supabase = createClient()

      const { data } = await supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10)

      if (data) {
        setActivities(data)
      }
      setIsLoading(false)
    }

    fetchActivities()
  }, [])

  const getActivityIcon = (entityType: string) => {
    switch (entityType) {
      case "cars":
        return <Car className="h-4 w-4" />
      case "customers":
        return <Users className="h-4 w-4" />
      case "rentals":
        return <Calendar className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const getActivityDescription = (activity: ActivityLog) => {
    const action = activity.action_type.replace("_", " ")
    const entity = activity.entity_type.slice(0, -1) // Remove 's' from plural

    switch (activity.action_type) {
      case "cars_created":
        return `New car added: ${activity.new_values?.make} ${activity.new_values?.model}`
      case "customers_created":
        return `New customer registered: ${activity.new_values?.first_name} ${activity.new_values?.last_name}`
      case "rentals_created":
        return "New rental booking created"
      case "customers_updated":
        if (activity.new_values?.is_blacklisted) {
          return `Customer blacklisted: ${activity.new_values?.first_name} ${activity.new_values?.last_name}`
        }
        return `Customer information updated`
      default:
        return `${action} ${entity}`
    }
  }

  const getActivityBadge = (actionType: string) => {
    if (actionType.includes("created")) {
      return (
        <Badge variant="secondary" className="text-xs">
          New
        </Badge>
      )
    }
    if (actionType.includes("updated")) {
      return (
        <Badge variant="outline" className="text-xs">
          Updated
        </Badge>
      )
    }
    if (actionType.includes("deleted")) {
      return (
        <Badge variant="destructive" className="text-xs">
          Deleted
        </Badge>
      )
    }
    return (
      <Badge variant="outline" className="text-xs">
        Activity
      </Badge>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Recent Activity
        </CardTitle>
        <CardDescription>Latest actions in your system</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-1" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length > 0 ? (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                  {getActivityIcon(activity.entity_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium truncate">{getActivityDescription(activity)}</p>
                    {getActivityBadge(activity.action_type)}
                  </div>
                  <p className="text-xs text-gray-500">{new Date(activity.created_at).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No recent activity</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
