import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Activity, Search, Filter, Car, Users, Calendar, AlertTriangle } from "lucide-react"

interface ActivityLogPageProps {
  searchParams: Promise<{
    search?: string
    entity?: string
    action?: string
    page?: string
  }>
}

export default async function ActivityLogPage({ searchParams }: ActivityLogPageProps) {
  const params = await searchParams
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Build query with filters
  let query = supabase
    .from("activity_logs")
    .select("*")
    .eq("agency_id", data.user.id)
    .order("created_at", { ascending: false })

  // Apply filters
  if (params.entity && params.entity !== "all") {
    query = query.eq("entity_type", params.entity)
  }

  if (params.action && params.action !== "all") {
    query = query.like("action_type", `%${params.action}%`)
  }

  // Get activity logs
  const { data: activities } = await query.limit(100)

  // Filter by search term if provided
  const filteredActivities = activities?.filter((activity) => {
    if (!params.search) return true
    const searchTerm = params.search.toLowerCase()
    return (
      activity.action_type.toLowerCase().includes(searchTerm) ||
      activity.entity_type.toLowerCase().includes(searchTerm) ||
      JSON.stringify(activity.new_values).toLowerCase().includes(searchTerm)
    )
  })

  const getActivityIcon = (entityType: string) => {
    switch (entityType) {
      case "cars":
        return <Car className="h-4 w-4 text-blue-600" />
      case "customers":
        return <Users className="h-4 w-4 text-green-600" />
      case "rentals":
        return <Calendar className="h-4 w-4 text-purple-600" />
      default:
        return <Activity className="h-4 w-4 text-gray-600" />
    }
  }

  const getActivityDescription = (activity: any) => {
    const action = activity.action_type.replace("_", " ")
    const entity = activity.entity_type.slice(0, -1)

    switch (activity.action_type) {
      case "cars_created":
        return `Nouvelle voiture ajoutée: ${activity.new_values?.make} ${activity.new_values?.model} (${activity.new_values?.license_plate})`
      case "cars_updated":
        return `Voiture modifiée: ${activity.new_values?.make} ${activity.new_values?.model} (${activity.new_values?.license_plate})`
      case "cars_deleted":
        return `Voiture supprimée: ${activity.old_values?.make} ${activity.old_values?.model} (${activity.old_values?.license_plate})`
      case "customers_created":
        return `Nouveau client enregistré: ${activity.new_values?.first_name} ${activity.new_values?.last_name}`
      case "customers_updated":
        if (activity.new_values?.is_blacklisted && !activity.old_values?.is_blacklisted) {
          return `Client mis sur liste noire: ${activity.new_values?.first_name} ${activity.new_values?.last_name}`
        }
        if (!activity.new_values?.is_blacklisted && activity.old_values?.is_blacklisted) {
          return `Client retiré de la liste noire: ${activity.new_values?.first_name} ${activity.new_values?.last_name}`
        }
        return `Client modifié: ${activity.new_values?.first_name} ${activity.new_values?.last_name}`
      case "customers_deleted":
        return `Client supprimé: ${activity.old_values?.first_name} ${activity.old_values?.last_name}`
      case "rentals_created":
        return "Nouvelle réservation de location créée"
      case "rentals_updated":
        const oldStatus = activity.old_values?.status
        const newStatus = activity.new_values?.status
        if (oldStatus !== newStatus) {
          return `Statut de location changé de ${oldStatus} à ${newStatus}`
        }
        return "Location modifiée"
      case "rentals_deleted":
        return "Location annulée"
      default:
        return `${action} ${entity}`
    }
  }

  const getActivityBadge = (actionType: string) => {
    if (actionType.includes("created")) {
      return (
        <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
          Créé
        </Badge>
      )
    }
    if (actionType.includes("updated")) {
      return (
        <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
          Modifié
        </Badge>
      )
    }
    if (actionType.includes("deleted")) {
      return (
        <Badge variant="destructive" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
          Supprimé
        </Badge>
      )
    }
    return (
      <Badge variant="outline" className="text-xs">
        Activité
      </Badge>
    )
  }

  const getSeverityIcon = (actionType: string) => {
    if (actionType.includes("deleted") || actionType.includes("blacklisted")) {
      return <AlertTriangle className="h-4 w-4 text-red-500" />
    }
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Journal d'Activité</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Piste d'audit complète de toutes les actions effectuées dans votre système
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Rechercher des activités..."
                  className="pl-10"
                  defaultValue={params.search}
                  name="search"
                />
              </div>

              <Select defaultValue={params.entity || "all"} name="entity">
                <SelectTrigger>
                  <SelectValue placeholder="Filtrer par entité" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les Entités</SelectItem>
                  <SelectItem value="cars">Voitures</SelectItem>
                  <SelectItem value="customers">Clients</SelectItem>
                  <SelectItem value="rentals">Locations</SelectItem>
                </SelectContent>
              </Select>

              <Select defaultValue={params.action || "all"} name="action">
                <SelectTrigger>
                  <SelectValue placeholder="Filtrer par action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les Actions</SelectItem>
                  <SelectItem value="created">Créé</SelectItem>
                  <SelectItem value="updated">Modifié</SelectItem>
                  <SelectItem value="deleted">Supprimé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Activity List */}
        <Card>
          <CardHeader>
            <CardTitle>Activités Récentes</CardTitle>
            <CardDescription>
              {filteredActivities?.length || 0} activités trouvées
              {params.search && ` pour "${params.search}"`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredActivities && filteredActivities.length > 0 ? (
              <div className="space-y-4">
                {filteredActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                      {getActivityIcon(activity.entity_type)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {getActivityDescription(activity)}
                            </p>
                            {getSeverityIcon(activity.action_type)}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>ID Entité: {activity.entity_id}</span>
                            <span>•</span>
                            <span>{new Date(activity.created_at).toLocaleString()}</span>
                            {activity.ip_address && (
                              <>
                                <span>•</span>
                                <span>IP: {activity.ip_address}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {getActivityBadge(activity.action_type)}
                        </div>
                      </div>

                      {/* Show changes for updates */}
                      {activity.action_type.includes("updated") && activity.old_values && activity.new_values && (
                        <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                          <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Modifications:
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="text-red-600 dark:text-red-400 font-medium">Avant:</span>
                              <pre className="mt-1 text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                                {JSON.stringify(activity.old_values, null, 2)}
                              </pre>
                            </div>
                            <div>
                              <span className="text-green-600 dark:text-green-400 font-medium">Après:</span>
                              <pre className="mt-1 text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                                {JSON.stringify(activity.new_values, null, 2)}
                              </pre>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Show data for creates/deletes */}
                      {(activity.action_type.includes("created") || activity.action_type.includes("deleted")) && (
                        <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                          <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Données:</h4>
                          <pre className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                            {JSON.stringify(activity.new_values || activity.old_values, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Aucune activité trouvée</h3>
                <p className="text-gray-500">
                  {params.search || params.entity !== "all" || params.action !== "all"
                    ? "Essayez d'ajuster vos filtres pour voir plus de résultats."
                    : "Les activités apparaîtront ici lorsque vous utiliserez le système."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
