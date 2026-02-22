import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Car,
  Users,
  TrendingUp,
  Star,
  MessageSquare,
  Settings,
  Bell,
  Share2,
  BarChart3,
  Shield,
  Eye,
  Edit,
  Plus,
  Globe,
  MapPin
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default async function MarketplacePage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get agency profile
  const { data: agency } = await supabase
    .from("agency_profiles")
    .select("*")
    .eq("id", data.user.id)
    .single()

  if (!agency) {
    redirect("/auth/register-agency")
  }

  // Get agency stats
  const { data: stats } = await supabase
    .from("agency_stats_view")
    .select("*")
    .eq("id", data.user.id)
    .single()

  // Get marketplace cars (both owned and available for sharing)
  const { data: marketplaceCars } = await supabase
    .from("cars")
    .select(`
      *,
      agency_profiles!inner (
        business_name,
        city,
        is_verified,
        average_rating
      )
    `)
    .or(`agency_id.eq.${data.user.id},and(is_available_for_sharing.eq.true,status.eq.available))`)
    .limit(6)

  // Get recent bookings
  const { data: recentBookings } = await supabase
    .from("bookings")
    .select(`
      *,
      cars!inner (
        make,
        model,
        year
      ),
      agency_profiles_owner!inner (
        business_name
      )
    `)
    .or(`owner_agency_id.eq.${data.user.id},renting_agency_id.eq.${data.user.id}`)
    .order("created_at", { ascending: false })
    .limit(5)

  // Get unread notifications
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("agency_id", data.user.id)
    .eq("is_read", false)
    .order("created_at", { ascending: false })
    .limit(5)

  // Get marketplace analytics
  const { data: analytics } = await supabase
    .from("marketplace_analytics")
    .select("*")
    .eq("agency_id", data.user.id)
    .eq("period_type", "monthly")
    .order("date", { ascending: false })
    .limit(1)
    .single()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "verified":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSubscriptionBadgeColor = (plan: string) => {
    switch (plan) {
      case "free":
        return "bg-gray-100 text-gray-800"
      case "pro":
        return "bg-blue-100 text-blue-800"
      case "pro_plus":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Marketplace</h1>
            <p className="text-gray-600">Gérez votre présence sur la marketplace Linki</p>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/dashboard/notifications">
              <Button variant="outline" size="sm" className="relative">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
                {notifications && notifications.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </Button>
            </Link>
            <Link href="/dashboard/marketplace/settings">
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Paramètres
              </Button>
            </Link>
          </div>
        </div>

        {/* Agency Overview Card */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                  <Building className="h-8 w-8 text-gray-600" />
                </div>
                <div>
                  <CardTitle className="text-xl">{agency.business_name}</CardTitle>
                  <CardDescription className="flex items-center mt-1">
                    <MapPin className="h-4 w-4 mr-1" />
                    {agency.city}, {agency.country}
                    <Badge className={`ml-2 ${getStatusColor(agency.verification_status)}`}>
                      {agency.verification_status === 'verified' ? 'Vérifiée' :
                       agency.verification_status === 'pending' ? 'En attente' : 'Rejetée'}
                    </Badge>
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center space-x-2 mt-4 md:mt-0">
                <Badge className={getSubscriptionBadgeColor(agency.subscription_plan)}>
                  {agency.subscription_plan === 'free' ? 'Gratuit' :
                   agency.subscription_plan === 'pro' ? 'Pro' : 'Pro Plus'}
                </Badge>
                {agency.allow_car_sharing && (
                  <Badge className="bg-green-100 text-green-800">
                    <Share2 className="h-3 w-3 mr-1" />
                    Partage actif
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats?.total_cars || 0}</div>
                <div className="text-sm text-gray-600">Véhicules</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats?.shared_cars || 0}</div>
                <div className="text-sm text-gray-600">Partagés</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats?.total_bookings || 0}</div>
                <div className="text-sm text-gray-600">Réservations</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats?.average_agency_rating?.toFixed(1) || '0.0'}</div>
                <div className="text-sm text-gray-600">Note moyenne</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Aperçu</TabsTrigger>
            <TabsTrigger value="cars">Véhicules</TabsTrigger>
            <TabsTrigger value="bookings">Réservations</TabsTrigger>
            <TabsTrigger value="sharing">Partage</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenu total</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(stats?.total_revenue || 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    +12% par rapport au mois dernier
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Taux d'utilisation</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analytics?.utilization_rate || '0'}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    De votre flotte totale
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Réservations marketplace</CardTrigger>
                  <Globe className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analytics?.marketplace_bookings || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Ce mois-ci
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Commission marketplace</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(analytics?.marketplace_commission_earned || 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Gagné ce mois-ci
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Réservations récentes</CardTitle>
                  <CardDescription>Vos dernières réservations</CardDescription>
                </CardHeader>
                <CardContent>
                  {recentBookings && recentBookings.length > 0 ? (
                    <div className="space-y-4">
                      {recentBookings.map((booking) => (
                        <div key={booking.id} className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">
                              {booking.cars.make} {booking.cars.model}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.start_date} - {booking.end_date}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">
                              {new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(booking.total_amount)}
                            </div>
                            <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                              {booking.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">Aucune réservation récente</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Notifications</CardTitle>
                  <CardDescription>Dernières notifications</CardDescription>
                </CardHeader>
                <CardContent>
                  {notifications && notifications.length > 0 ? (
                    <div className="space-y-4">
                      {notifications.map((notification) => (
                        <div key={notification.id} className="flex items-start space-x-3">
                          <Bell className="h-4 w-4 text-blue-600 mt-1 flex-shrink-0" />
                          <div>
                            <div className="font-medium text-sm">{notification.title}</div>
                            <div className="text-sm text-gray-500">{notification.message}</div>
                            <div className="text-xs text-gray-400 mt-1">
                              {new Date(notification.created_at).toLocaleDateString('fr-FR')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">Aucune notification non lue</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="cars" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Véhicules disponibles sur la marketplace</h2>
              <Link href="/dashboard/cars/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un véhicule
                </Button>
              </Link>
            </div>

            {marketplaceCars && marketplaceCars.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {marketplaceCars.map((car) => (
                  <Card key={car.id} className="overflow-hidden">
                    <div className="aspect-video relative bg-gray-200">
                      {car.photos && car.photos.length > 0 ? (
                        <Image
                          src={car.photos[0] || "/placeholder.svg"}
                          alt={`${car.make} ${car.model}`}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <Car className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      <div className="absolute top-2 right-2">
                        <div className="flex space-x-1">
                          {car.is_available_for_sharing && (
                            <Badge className="bg-green-100 text-green-800">
                              <Share2 className="h-3 w-3 mr-1" />
                              Partagé
                            </Badge>
                          )}
                          {car.agency_profiles.is_verified && (
                            <Badge className="bg-blue-100 text-blue-800">
                              <Shield className="h-3 w-3 mr-1" />
                              Vérifié
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        {car.make} {car.model} ({car.year})
                      </CardTitle>
                      <CardDescription>
                        {car.agency_profiles.business_name} • {car.agency_profiles.city}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <span className="text-xl font-bold text-green-600">
                            {new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(car.daily_rate)}
                          </span>
                          <span className="text-sm text-gray-500">/jour</span>
                        </div>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm ml-1">
                            {car.average_rating?.toFixed(1) || '0.0'}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button asChild variant="outline" size="sm" className="flex-1">
                          <Link href={`/dashboard/cars/${car.id}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            Voir
                          </Link>
                        </Button>
                        {car.agency_id === data.user.id && (
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/dashboard/cars/${car.id}/edit`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <CardTitle className="mb-2">Aucun véhicule disponible</CardTitle>
                  <CardDescription className="mb-4">
                    Ajoutez des véhicules à votre flotte pour commencer à les partager sur la marketplace.
                  </CardDescription>
                  <Button asChild>
                    <Link href="/dashboard/cars/new">
                      <Plus className="h-4 w-4 mr-2" />
                      Ajouter votre premier véhicule
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="sharing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres de partage</CardTitle>
                <CardDescription>
                  Configurez comment vos véhicules sont partagés avec d'autres agences
                </CardDescription>
              </CardHeader>
              <CardContent>
                {agency.allow_car_sharing ? (
                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <Share2 className="h-5 w-5 text-green-600 mr-2" />
                        <div>
                          <h4 className="font-semibold text-green-900">Partage activé</h4>
                          <p className="text-green-700 text-sm">
                            Vos véhicules éligibles sont visibles pour les autres agences partenaires
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold">{stats?.shared_cars || 0}</div>
                        <div className="text-sm text-gray-600">Véhicules partagés</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{agency.commission_rate || 10}%</div>
                        <div className="text-sm text-gray-600">Commission marketplace</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">
                          {new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(analytics?.marketplace_commission_earned || 0)}
                        </div>
                        <div className="text-sm text-gray-600">Gagné ce mois</div>
                      </div>
                    </div>

                    <div className="flex space-x-4">
                      <Link href="/dashboard/cars">
                        <Button variant="outline">
                          <Car className="h-4 w-4 mr-2" />
                          Gérer les véhicules
                        </Button>
                      </Link>
                      <Link href="/dashboard/marketplace/settings">
                        <Button variant="outline">
                          <Settings className="h-4 w-4 mr-2" />
                          Paramètres avancés
                        </Button>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Share2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Partage désactivé</h3>
                    <p className="text-gray-600 mb-4">
                      Activez le partage pour permettre à d'autres agences de louer vos véhicules
                    </p>
                    <Link href="/dashboard/marketplace/settings">
                      <Button>
                        <Settings className="h-4 w-4 mr-2" />
                        Activer le partage
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance mensuelle</CardTitle>
                  <CardDescription>Vos statistiques ce mois-ci</CardDescription>
                </CardHeader>
                <CardContent>
                  {analytics ? (
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span>Réservations directes</span>
                        <span className="font-medium">{analytics.direct_bookings}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Réservations marketplace</span>
                        <span className="font-medium">{analytics.marketplace_bookings}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Réservations inter-agences</span>
                        <span className="font-medium">{analytics.inter_agency_bookings}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Revenu total</span>
                        <span className="font-medium">
                          {new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(analytics.total_revenue)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">Aucune donnée disponible</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Taux d'utilisation</CardTitle>
                  <CardDescription>Utilisation de votre flotte</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4">
                    <div className="text-4xl font-bold text-blue-600 mb-2">
                      {analytics?.utilization_rate || '0'}%
                    </div>
                    <p className="text-gray-600">
                      {analytics?.utilization_rate > 70 ? 'Excellent' :
                       analytics?.utilization_rate > 50 ? 'Bon' :
                       analytics?.utilization_rate > 30 ? 'Moyen' : 'Faible'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}