import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Car, Users, Calendar, TrendingUp, DollarSign, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { RevenueChart } from "@/components/revenue-chart"
import { FleetStatusChart } from "@/components/fleet-status-chart"
import { RecentActivity } from "@/components/recent-activity"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get agency profile
  const { data: agency } = await supabase.from("agencies").select("*").eq("id", data.user.id).single()

  // Get comprehensive stats
  const { data: cars } = await supabase.from("cars").select("id, status, daily_rate").eq("agency_id", data.user.id)

  const { data: customers } = await supabase
    .from("customers")
    .select("id, is_blacklisted")
    .eq("agency_id", data.user.id)

  const { data: rentals } = await supabase
    .from("rentals")
    .select("id, status, total_amount, start_date, end_date, created_at")
    .eq("agency_id", data.user.id)

  // Calculate metrics
  const totalCars = cars?.length || 0
  const availableCars = cars?.filter((car) => car.status === "available").length || 0
  const rentedCars = cars?.filter((car) => car.status === "rented").length || 0
  const maintenanceCars = cars?.filter((car) => car.status === "maintenance").length || 0

  const totalCustomers = customers?.length || 0
  const activeCustomers = customers?.filter((c) => !c.is_blacklisted).length || 0
  const blacklistedCustomers = customers?.filter((c) => c.is_blacklisted).length || 0

  const totalRentals = rentals?.length || 0
  const activeRentals = rentals?.filter((r) => r.status === "active").length || 0
  const completedRentals = rentals?.filter((r) => r.status === "completed").length || 0
  const pendingRentals = rentals?.filter((r) => r.status === "pending").length || 0

  // Calculate revenue
  const totalRevenue = rentals?.reduce((sum, rental) => sum + (rental.total_amount || 0), 0) || 0
  const thisMonthRevenue =
    rentals
      ?.filter((rental) => {
        const rentalDate = new Date(rental.created_at)
        const now = new Date()
        return rentalDate.getMonth() === now.getMonth() && rentalDate.getFullYear() === now.getFullYear()
      })
      .reduce((sum, rental) => sum + (rental.total_amount || 0), 0) || 0

  // Fleet utilization rate
  const utilizationRate = totalCars > 0 ? Math.round((rentedCars / totalCars) * 100) : 0

  // Average daily rate
  const avgDailyRate = cars?.length ? Math.round(cars.reduce((sum, car) => sum + car.daily_rate, 0) / cars.length) : 0

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Bon retour, {agency?.name || "Agence"}</h1>
            <p className="text-gray-600 dark:text-gray-300">Voici ce qui se passe avec votre entreprise aujourd'hui</p>
          </div>
          <div className="flex gap-2">
            <Button asChild>
              <Link href="/dashboard/cars/new">Ajouter Nouvelle Voiture</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/rentals/new">Nouvelle Location</Link>
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus Totaux</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalRevenue.toLocaleString()} DH</div>
              <p className="text-xs text-muted-foreground">{thisMonthRevenue.toLocaleString()} DH ce mois</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Utilisation de la Flotte</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{utilizationRate}%</div>
              <p className="text-xs text-muted-foreground">
                {rentedCars} voitures louées sur {totalCars}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Locations Actives</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeRentals}</div>
              <p className="text-xs text-muted-foreground">{pendingRentals} en attente d'approbation</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tarif Journalier Moyen</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgDailyRate} DH</div>
              <p className="text-xs text-muted-foreground">sur {totalCars} véhicules</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <RevenueChart rentals={rentals || []} />
          <FleetStatusChart
            available={availableCars}
            rented={rentedCars}
            maintenance={maintenanceCars}
            outOfService={cars?.filter((car) => car.status === "out_of_service").length || 0}
          />
        </div>

        {/* Detailed Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5" />
                Aperçu de la Flotte
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total des Voitures</span>
                <span className="font-semibold">{totalCars}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-green-600">Disponible</span>
                <span className="font-semibold text-green-600">{availableCars}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-blue-600">Loué</span>
                <span className="font-semibold text-blue-600">{rentedCars}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-yellow-600">Maintenance</span>
                <span className="font-semibold text-yellow-600">{maintenanceCars}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Statistiques Clients
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total des Clients</span>
                <span className="font-semibold">{totalCustomers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-green-600">Actif</span>
                <span className="font-semibold text-green-600">{activeCustomers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-red-600">Liste Noire</span>
                <span className="font-semibold text-red-600">{blacklistedCustomers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Moyenne Locations/Client</span>
                <span className="font-semibold">
                  {activeCustomers > 0 ? Math.round((completedRentals / activeCustomers) * 10) / 10 : 0}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Statistiques de Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total des Locations</span>
                <span className="font-semibold">{totalRentals}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-blue-600">Actif</span>
                <span className="font-semibold text-blue-600">{activeRentals}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-green-600">Terminé</span>
                <span className="font-semibold text-green-600">{completedRentals}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-yellow-600">En Attente</span>
                <span className="font-semibold text-yellow-600">{pendingRentals}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity and Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <RecentActivity />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                Alertes et Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {maintenanceCars > 0 && (
                <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <div>
                    <p className="text-sm font-medium">Voitures en Maintenance</p>
                    <p className="text-xs text-gray-600">{maintenanceCars} véhicules nécessitent une attention</p>
                  </div>
                </div>
              )}

              {pendingRentals > 0 && (
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium">Locations en Attente</p>
                    <p className="text-xs text-gray-600">{pendingRentals} locations en attente de confirmation</p>
                  </div>
                </div>
              )}

              {blacklistedCustomers > 0 && (
                <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
                  <Users className="h-4 w-4 text-red-600" />
                  <div>
                    <p className="text-sm font-medium">Clients sur Liste Noire</p>
                    <p className="text-xs text-gray-600">{blacklistedCustomers} clients sont sur liste noire</p>
                  </div>
                </div>
              )}

              {maintenanceCars === 0 && pendingRentals === 0 && blacklistedCustomers === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm">Aucune alerte pour le moment</p>
                  <p className="text-xs">Votre entreprise fonctionne parfaitement !</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
