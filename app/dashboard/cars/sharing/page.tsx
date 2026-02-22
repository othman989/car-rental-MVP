import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Share2,
  X,
  Plus,
  Settings,
  Shield,
  MapPin,
  Car,
  DollarSign,
  Users,
  Clock,
  Phone,
  Mail,
  Building
} from "lucide-react"
import Link from "next/link"

export default async function CarSharingPage() {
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

  // Get agency's cars with sharing status
  const { data: cars } = await supabase
    .from("cars")
    .select(`
      *,
      shared_cars (
        id,
        sharing_type,
        commission_rate,
        owner_commission,
        is_active,
        allowed_cities,
        pickup_locations,
        delivery_fee,
        minimum_notice_hours
      )
    `)
    .eq("agency_id", data.user.id)
    .order("created_at", { ascending: false })

  // Get marketplace stats
  const { data: stats } = await supabase
    .from("agency_stats_view")
    .select("*")
    .eq("id", data.user.id)
    .single()

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion du Partage</h1>
            <p className="text-gray-600">
              Contrôlez quels véhicules partager et comment les partager
            </p>
          </div>
          <Link href="/dashboard/cars/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter véhicule
            </Button>
          </Link>
        </div>

        {/* Global Sharing Settings */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Share2 className="h-5 w-5" />
              <span>Partage global</span>
            </CardTitle>
            <CardDescription>
              Activez ou désactivez le partage de véhicules pour toutes les agences partenaires
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium">
                  Partage actif: {agency.allow_car_sharing ? "Oui" : "Non"}
                </h3>
                <p className="text-sm text-gray-600">
                  {agency.allow_car_sharing ?
                    "Vos véhicules sont visibles et disponibles à la location par d'autres agences" :
                    "Vos véhicules ne sont pas partagés avec d'autres agences"
                  }
                </p>
              </div>
              <Switch
                checked={agency.allow_car_sharing}
                onCheckedChange={async (value) => {
                  const { error } = await supabase
                    .from("agency_profiles")
                    .update({ allow_car_sharing: value })
                    .eq("id", data.user.id)

                  if (error) {
                    console.error("Error updating sharing status:", error)
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Sharing Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Véhicules partagés</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.shared_cars || 0}</div>
              <p className="text-xs text-muted-foreground">
                de {stats?.total_cars || 0} véhicules totaux
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux de commission</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{agency.commission_rate || 10}%</div>
              <p className="text-xs text-muted-foreground">
                pour les locations marketplace
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Réservations marketplace</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_bookings || 0}</div>
              <p className="text-xs text-muted-foreground">
                ce mois
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenu partagé</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(stats?.total_revenue || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                depuis le début
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Individual Car Sharing Management */}
        <Card>
          <CardHeader>
            <CardTitle>Gestion de la flotte</CardTitle>
            <CardDescription>
              Configurez le partage pour chaque véhicule individuellement
            </CardDescription>
          </CardHeader>
          <CardContent>
            {cars && cars.length > 0 ? (
              <Tabs defaultValue="available" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="available">Disponibles ({cars.filter(c => c.is_available_for_sharing).length})</TabsTrigger>
                  <TabsTrigger value="shared">Partagés ({cars.filter(c => c.shared_cars && c.shared_cars.length > 0).length})</TabsTrigger>
                  <TabsTrigger value="maintenance">Maintenance ({cars.filter(c => c.status === 'maintenance' || c.status === 'out_of_service').length})</TabsTrigger>
                </TabsList>

                <TabsContent value="available" className="space-y-4">
                  <div className="grid gap-4">
                    {cars
                      .filter(car => car.is_available_for_sharing)
                      .map(car => (
                        <Card key={car.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                                  {car.photos && car.photos.length > 0 ? (
                                    <img
                                      src={car.photos[0]}
                                      alt={`${car.make} ${car.model}`}
                                      className="w-full h-full object-cover rounded-lg"
                                    />
                                  ) : (
                                    <Car className="h-8 w-8 text-gray-400" />
                                  )}
                                </div>
                                <div>
                                  <h3 className="font-semibold text-lg">
                                    {car.make} {car.model} ({car.year})
                                  </h3>
                                  <p className="text-gray-600">
                                    {car.daily_rate} MAD/jour • {car.seats} places
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-4">
                                <Badge className="bg-green-100 text-green-800">
                                  Disponible
                                </Badge>
                                <Link href={`/dashboard/cars/${car.id}/edit#sharing`}>
                                  <Button variant="outline" size="sm">
                                    <Settings className="h-4 w-4 mr-2" />
                                    Configurer
                                  </Button>
                                </Link>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                </TabsContent>

                <TabsContent value="shared" className="space-y-4">
                  <div className="grid gap-4">
                    {cars
                      .filter(car => car.shared_cars && car.shared_cars.length > 0)
                      .map(car => {
                        const sharing = car.shared_cars[0]
                        return (
                          <Card key={`${car.id}-${sharing.id}`} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-6">
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-4">
                                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                                      {car.photos && car.photos.length > 0 ? (
                                        <img
                                          src={car.photos[0]}
                                          alt={`${car.make} ${car.model}`}
                                          className="w-full h-full object-cover rounded-lg"
                                        />
                                      ) : (
                                        <Car className="h-8 w-8 text-blue-600" />
                                      )}
                                    </div>
                                    <div>
                                      <h3 className="font-semibold text-lg">
                                        {car.make} {car.model} ({car.year})
                                      </h3>
                                      <p className="text-gray-600">
                                        {car.daily_rate} MAD/jour • {car.seats} places
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center space-x-4">
                                    <Badge className="bg-blue-100 text-blue-800">
                                      {sharing.sharing_type === 'exclusive' ? 'Exclusif' : 'Non-exclusif'}
                                    </Badge>
                                    <Badge className="bg-green-100 text-green-800">
                                      {sharing.is_active ? 'Actif' : 'Inactif'}
                                    </Badge>
                                    <Link href={`/dashboard/cars/${car.id}/edit#sharing`}>
                                      <Button variant="outline" size="sm">
                                        <Settings className="h-4 w-4 mr-2" />
                                        Configurer
                                      </Button>
                                    </Link>
                                  </div>
                                </div>

                                <div className="border-t pt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                  <div>
                                    <Label className="text-gray-600">Commission</Label>
                                    <div className="font-medium">{sharing.commission_rate}%</div>
                                  </div>
                                  <div>
                                    <Label className="text-gray-600">Commission proprio</Label>
                                    <div className="font-medium">{sharing.owner_commission}%</div>
                                  </div>
                                  <div>
                                    <Label className="text-gray-600">Retour</Label>
                                    <div className="font-medium">{sharing.minimum_notice_hours}h avant</div>
                                  </div>
                                  <div>
                                    <Label className="text-gray-600">Livraison</Label>
                                    <div className="font-medium">
                                      {sharing.delivery_fee > 0 ? `+${sharing.delivery_fee} MAD` : 'Gratuite'}
                                    </div>
                                  </div>
                                </div>

                                {sharing.allowed_cities && sharing.allowed_cities.length > 0 && (
                                  <div>
                                    <Label className="text-gray-600 mb-2 block">Villes permises</Label>
                                    <div className="flex flex-wrap gap-2">
                                      {sharing.allowed_cities.map((city: string, index: number) => (
                                        <Badge key={index} variant="secondary">{city}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {sharing.pickup_locations && sharing.pickup_locations.length > 0 && (
                                  <div>
                                    <Label className="text-gray-600 mb-2 block">Points de retrait</Label>
                                    <div className="flex flex-wrap gap-2">
                                      {sharing.pickup_locations.map((location: string, index: number) => (
                                        <Badge key={index} variant="secondary">
                                          <MapPin className="h-3 w-3 mr-1" />
                                          {location}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })}
                  </div>
                </TabsContent>

                <TabsContent value="maintenance" className="space-y-4">
                  <div className="grid gap-4">
                    {cars
                      .filter(car => car.status === 'maintenance' || car.status === 'out_of_service')
                      .map(car => (
                        <Card key={car.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="w-16 h-16 bg-yellow-100 rounded-lg flex items-center justify-center">
                                  <Car className="h-8 w-8 text-yellow-600" />
                                </div>
                                <div>
                                  <h3 className="font-semibold text-lg">
                                    {car.make} {car.model} ({car.year})
                                  </h3>
                                  <p className="text-gray-600">
                                    {car.status === 'maintenance' ? 'En maintenance' : 'Hors service'}
                                  </p>
                                </div>
                              </div>
                              <Badge className="bg-yellow-100 text-yellow-800">
                                Non disponible
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                </TabsContent>
              </Tabs>
            ) : (
              <div className="text-center py-12">
                <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun véhicule dans votre flotte</h3>
                <p className="text-gray-600 mb-6">
                  Ajoutez vos véhicules pour commencer à les partager sur la marketplace
                </p>
                <Link href="/dashboard/cars/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter votre premier véhicule
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}