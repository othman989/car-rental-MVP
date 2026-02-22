import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Share2,
  X,
  MapPin,
  Clock,
  DollarSign,
  Building,
  Car,
  Users,
  Calendar,
  Settings,
  Save,
  Plus,
  Trash2
} from "lucide-react"
import Link from "next/link"

interface PageProps {
  params: { id: string }
}

export default async function CarSharingEditPage({ params }: PageProps) {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get car details
  const { data: car } = await supabase
    .from("cars")
    .select(`
      *,
      agency_profiles (
        business_name,
        city,
        country
      ),
      shared_cars (
        id,
        sharing_type,
        commission_rate,
        owner_commission,
        is_active,
        allowed_cities,
        pickup_locations,
        delivery_available,
        delivery_fee,
        minimum_notice_hours,
        availability_blocked_dates
      )
    `)
    .eq("id", params.id)
    .eq("agency_id", data.user.id)
    .single()

  if (!car) {
    redirect("/dashboard/cars")
  }

  const sharedCar = car.shared_cars?.[0] || null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {car.make} {car.model}
            </h1>
            <p className="text-gray-600">
              Gestion du partage et configuration des disponibilités
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Link href={`/dashboard/cars/${car.id}`}>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Configuration générale
              </Button>
            </Link>
            <Link href="/dashboard/cars/sharing">
              <Button variant="outline">
                <X className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
          </div>
        </div>

        {/* Car Overview Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Car className="h-5 w-5" />
              <span>Informations du véhicule</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <Label className="text-sm font-medium text-gray-600">Modèle</Label>
                <div className="text-lg font-medium">{car.make} {car.model}</div>
                <div className="text-sm text-gray-500">Année {car.year}</div>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">Plaque d'immatriculation</Label>
                <div className="text-lg font-medium">{car.license_plate}</div>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">Ville</Label>
                <div className="text-lg font-medium">{car.location_city}</div>
                <div className="text-sm text-gray-500">{car.location_country}</div>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">Statut</Label>
                <Badge className={
                  car.status === 'available' ? 'bg-green-100 text-green-800' :
                    car.status === 'rented' ? 'bg-blue-100 text-blue-800' :
                      car.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                }>
                  {car.status === 'available' ? 'Disponible' :
                    car.status === 'rented' ? 'Loué' :
                      car.status === 'maintenance' ? 'Maintenance' : 'Hors service'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <form className="space-y-6">
          {/* Sharing Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Share2 className="h-5 w-5" />
                <span>Partage du véhicule</span>
              </CardTitle>
              <CardDescription>
                Configurez comment ce véhicule peut être partagé avec d'autres agences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium">Activer le partage</h3>
                    <p className="text-sm text-gray-600">
                      Autoriser d'autres agences à louer ce véhicule
                    </p>
                  </div>
                  <Switch
                    checked={car.is_available_for_sharing}
                    onCheckedChange={async (value) => {
                      const { error } = await supabase
                        .from("cars")
                        .update({ is_available_for_sharing: value })
                        .eq("id", car.id)

                      if (error) {
                        console.error("Error updating sharing status:", error)
                      }
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="sharing-type">Type de partage *</Label>
                    <Select value={sharedCar?.sharing_type || 'non-exclusive'} disabled={!car.is_available_for_sharing}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="non-exclusive">Non-exclusif</SelectItem>
                        <SelectItem value="exclusive">Exclusif</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500 mt-1">
                      {sharedCar?.sharing_type === 'exclusive' ?
                        "Exclusif: Ce véhicule ne peut être loué que par une seule agence à la fois" :
                        "Non-exclusif: Plusieurs agences peuvent partager ce véhicule"
                      }
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="availability">Statut de partage *</Label>
                    <Select value={sharedCar?.is_active ? 'active' : 'inactive'} disabled={!car.is_available_for_sharing}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Actif</SelectItem>
                        <SelectItem value="inactive">Inactif</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500 mt-1">
                      {sharedCar?.is_active ? "Le véhicule est visible sur la marketplace" : "Le véhicule est masqué sur la marketplace"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="commission-rate">Commission marketplace (%) *</Label>
                    <Input
                      id="commission-rate"
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      value={sharedCar?.commission_rate || 10}
                      disabled={!car.is_available_for_sharing}
                      placeholder="10"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Commission perçue par la marketplace pour chaque location
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="owner-commission">Commission de l'agence (%) *</Label>
                    <Input
                      id="owner-commission"
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      value={sharedCar?.owner_commission || 85}
                      disabled={!car.is_available_for_sharing}
                      placeholder="85"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Commission perçue par l'agence propriétaire du véhicule
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Geographic Restrictions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Restrictions géographiques</span>
              </CardTitle>
              <CardDescription>
                Configurez où et comment ce véhicule peut être loué
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <Switch
                    id="delivery-available"
                    checked={sharedCar?.delivery_available || false}
                    disabled={!car.is_available_for_sharing}
                  />
                  <div className="space-y-1">
                    <Label htmlFor="delivery-available">Livraison disponible</Label>
                    <p className="text-sm text-gray-600">
                      Permettre la livraison du véhicule au lieu de location
                    </p>
                  </div>
                </div>

                {sharedCar?.delivery_available && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="delivery-fee">Frais de livraison</Label>
                      <Input
                        id="delivery-fee"
                        type="number"
                        min="0"
                        step="0.01"
                        value={sharedCar?.delivery_fee || 0}
                        disabled={!car.is_available_for_sharing}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="minimum-notice">Préavis minimum (heures)</Label>
                      <Input
                        id="minimum-notice"
                        type="number"
                        min="1"
                        max="168" // 1 semaine
                        value={sharedCar?.minimum_notice_hours || 24}
                        disabled={!car.is_available_for_sharing}
                        placeholder="24"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <Label>Villes autorisées *</Label>
                  <div className="mt-2 space-y-2">
                    {sharedCar?.allowed_cities?.map((city: string, index: number) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Input
                          value={city}
                          readOnly
                          className="flex-1"
                        />
                        <Trash2 className="h-4 w-4 text-red-500 cursor-pointer" />
                      </div>
                    ))}
                    <div className="flex items-center space-x-2">
                      <Plus className="h-4 w-4 text-gray-500" />
                      <Input
                        placeholder="Ajouter une ville..."
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Spécifiez les villes où ce véhicule peut être loué
                  </p>
                </div>

                <div>
                  <Label>Points de retrait *</Label>
                  <div className="mt-2 space-y-2">
                    {sharedCar?.pickup_locations?.map((location: string, index: number) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Input
                          value={location}
                          readOnly
                          className="flex-1"
                        />
                        <Trash2 className="h-4 w-4 text-red-500 cursor-pointer" />
                      </div>
                    ))}
                    <div className="flex items-center space-x-2">
                      <Plus className="h-4 w-4 text-gray-500" />
                      <Input
                        placeholder="Ajouter un point de retrait..."
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Spécifiez les endroits où le véhicule peut être récupéré
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Blocked Dates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Périodes bloquées</span>
              </CardTitle>
              <CardDescription>
                Ajoutez des périodes où le véhicule n'est pas disponible à la location
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>Historique des blocages</Label>
                  <div className="mt-2 space-y-3">
                    {sharedCar?.availability_blocked_dates?.map((blockedPeriod: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium">
                            {blockedPeriod.start} - {blockedPeriod.end}
                          </div>
                          <div className="text-sm text-gray-600">{blockedPeriod.reason}</div>
                        </div>
                        <Badge variant="secondary">{blockedPeriod.status || 'Bloqué'}</Badge>
                      </div>
                    ))}
                    {(!sharedCar?.availability_blocked_dates || sharedCar?.availability_blocked_dates.length === 0) && (
                      <div className="text-center py-8 text-gray-500">
                        Aucune période bloquée
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <Label>Ajouter un blocage</Label>
                  <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="block-start">Date de début</Label>
                      <Input type="date" id="block-start" />
                    </div>
                    <div>
                      <Label htmlFor="block-end">Date de fin</Label>
                      <Input type="date" id="block-end" />
                    </div>
                    <div>
                      <Label htmlFor="block-reason">Raison</Label>
                      <Input placeholder="Maintenance, Maintenance personnelle..." />
                    </div>
                  </div>
                  <Button type="button" className="mt-4">
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter un blocage
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Advanced Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Paramètres avancés</span>
              </CardTitle>
              <CardDescription>
                Options de configuration avancées pour le partage
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium">Booking instantané</h3>
                    <p className="text-sm text-gray-600">
                      Les réservations sont immédiates sans approbation
                    </p>
                  </div>
                  <Switch
                    checked={sharedCar?.instant_booking || false}
                    disabled={!car.is_available_for_sharing}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium">Approbation requise</h3>
                    <p className="text-sm text-gray-600">
                      Les réservations nécessitent votre approbation avant confirmation
                    </p>
                  </div>
                  <Switch
                    checked={sharedCar?.requires_approval !== false}
                    disabled={!car.is_available_for_sharing}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="min-days">Durée minimum (jours)</Label>
                    <Input
                      id="min-days"
                      type="number"
                      min="1"
                      max="365"
                      defaultValue={car.minimum_rental_days}
                      disabled={!car.is_available_for_sharing}
                    />
                  </div>
                  <div>
                    <Label htmlFor="max-days">Durée maximum (jours)</Label>
                    <Input
                      id="max-days"
                      type="number"
                      min="1"
                      max="365"
                      defaultValue={car.maximum_rental_days}
                      disabled={!car.is_available_for_sharing}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="notice-days">Préavis (jours)</Label>
                  <Input
                    id="notice-days"
                    type="number"
                    min="0"
                    max="365"
                    defaultValue={car.advance_notice_days}
                    disabled={!car.is_available_for_sharing}
                    placeholder="0"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Nombre de jours minimum avant une réservation
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save Changes */}
          <div className="flex justify-end space-x-4 pt-6">
            <Link href={`/dashboard/cars/${car.id}`}>
              <Button variant="outline">
                Annuler
              </Button>
            </Link>
            <Button type="submit">
              <Save className="h-4 w-4 mr-2" />
              Enregistrer les changements
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}