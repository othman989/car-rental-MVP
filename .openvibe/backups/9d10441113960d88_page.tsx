import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Car,
  MapPin,
  Star,
  Calendar,
  Users,
  Fuel,
  Settings,
  Shield,
  Share2,
  DollarSign,
  Phone,
  Mail,
  Clock,
  Building,
  UserCheck
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

interface PageProps {
  params: { id: string }
}

export default async function CarDetailPage({ params }: PageProps) {
  const supabase = await createClient()

  // Get car details with agency info
  const { data: car, error } = await supabase
    .from("marketplace_cars_view")
    .select(`
      *,
      agency_profiles!inner (
        business_name,
        city,
        state_province,
        postal_code,
        country,
        is_verified,
        average_rating,
        phone_number,
        email,
        website,
        description
      )
    `)
    .eq("id", params.id)
    .eq("status", "available")
    .eq("is_available_for_sharing", true)
    .single()

  if (error || !car) {
    redirect("/marketplace")
  }

  // Get availability calendar
  const { data: availability } = await supabase
    .from("car_availability")
    .select("*")
    .eq("car_id", params.id)
    .order("start_date", { ascending: true })

  // Get reviews
  const { data: reviews } = await supabase
    .from("agency_reviews")
    .select(`
      *,
      reviewer_agency!inner (
        business_name
      )
    `)
    .eq("reviewed_agency_id", car.agency_profiles.id)
    .order("created_at", { ascending: false })
    .limit(3)

  // Similar cars from the same agency
  const { data: similarCars } = await supabase
    .from("marketplace_cars_view")
    .select("*")
    .eq("agency_id", car.agency_profiles.id)
    .neq("id", params.id)
    .eq("status", "available")
    .eq("is_available_for_sharing", true)
    .order("average_rating", { ascending: false })
    .limit(3)

  const getFuelIcon = (fuelType: string) => {
    switch (fuelType) {
      case 'electric': return '⚡'
      case 'hybrid': return '🔋'
      case 'diesel': return '🛢️'
      default: return '⛽'
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-MA', {
      style: 'currency',
      currency: 'MAD',
      maximumFractionDigits: 0
    }).format(price)
  }

  const isDateAvailable = (date: Date): boolean => {
    if (!availability) return true

    const dateStr = date.toISOString().split('T')[0]
    const block = availability.find(availability => {
      const start = new Date(availability.start_date)
      const end = new Date(availability.end_date)
      const blockDateStr = date.toISOString().split('T')[0]

      return blockDateStr >= start.toISOString().split('T')[0] &&
             blockDateStr <= end.toISOString().split('T')[0]
    })

    return !block || block.status !== 'blocked'
  }

  const getUpcomingDates = () => {
    const dates = []
    const today = new Date()

    for (let i = 0; i < 30; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      dates.push(date)
    }

    return dates
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center space-x-4">
            <Link href="/marketplace">
              <Button variant="ghost" size="sm">
                ← Retour à la marketplace
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {car.make} {car.model} ({car.year})
              </h1>
              <p className="text-gray-600">
                {car.agency_profiles.business_name} • {car.agency_profiles.city}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Car Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Car Gallery */}
            <Card>
              <CardContent className="p-0">
                <div className="aspect-video relative bg-gray-200 rounded-lg overflow-hidden">
                  {car.photos && car.photos.length > 0 ? (
                    <Image
                      src={car.photos[0] || "/placeholder.svg"}
                      alt={`${car.make} ${car.model}`}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Car className="h-16 w-16 text-gray-400" />
                    </div>
                  )}
                </div>

                {car.photos && car.photos.length > 1 && (
                  <div className="grid grid-cols-4 gap-2 p-4">
                    {car.photos.slice(0, 4).map((photo, index) => (
                      <div key={index} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                        {photo ? (
                          <Image
                            src={photo}
                            alt={`${car.make} ${car.model}`}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <Car className="h-8 w-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Main Details */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">{car.make} {car.model}</CardTitle>
                    <CardDescription>
                      {car.year} • {car.color} • {car.license_plate}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-green-600">
                      {formatPrice(car.daily_rate)}
                    </div>
                    <div className="text-sm text-gray-500">par jour</div>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {car.agency_profiles.is_verified && (
                    <Badge className="bg-blue-100 text-blue-800">
                      <Shield className="h-3 w-3 mr-1" />
                      Agence vérifiée
                    </Badge>
                  )}
                  <Badge className="bg-green-100 text-green-800">
                    <Users className="h-3 w-3 mr-1" />
                    {car.seats} places
                  </Badge>
                  <Badge className="bg-purple-100 text-purple-800">
                    <Fuel className="h-3 w-3 mr-1" />
                    {getFuelIcon(car.fuel_type)} {car.fuel_type}
                  </Badge>
                  <Badge className="bg-orange-100 text-orange-800">
                    {car.transmission === 'manual' ? 'Manuelle' : 'Automatique'}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Specifications */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Spécifications</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="text-gray-600">Moteur</Label>
                      <div>{car.engine}</div>
                    </div>
                    <div>
                      <Label className="text-gray-600">Puissance</Label>
                      <div>{car.horsepower} ch</div>
                    </div>
                    <div>
                      <Label className="text-gray-600">Boîte de vitesse</Label>
                      <div>{car.transmission}</div>
                    </div>
                    <div>
                      <Label className="text-gray-600">Transmission</Label>
                      <div>{car.drivetrain || 'FWD'}</div>
                    </div>
                    <div>
                      <Label className="text-gray-600">Consommation</Label>
                      <div>{car.fuel_economy_combined || 'N/A'} l/100km</div>
                    </div>
                    <div>
                      <Label className="text-gray-600">Places</Label>
                      <div>{car.seats}</div>
                    </div>
                  </div>
                </div>

                {/* Features */}
                {car.features && car.features.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Équipements</h3>
                    <div className="flex flex-wrap gap-2">
                      {car.features.map((feature, index) => (
                        <Badge key={index} variant="secondary">{feature}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Description */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Description</h3>
                  <p className="text-gray-600">{car.description}</p>
                </div>
              </CardContent>
            </Card>

            {/* Availability Calendar */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Disponibilité</span>
                </CardTitle>
                <CardDescription>
                  Consultez la disponibilité du véhicule et réservez vos dates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="calendar" className="space-y-6">
                  <TabsList>
                    <TabsTrigger value="calendar">Calendrier</TabsTrigger>
                    <TabsTrigger value="upcoming">Dates proches</TabsTrigger>
                  </TabsList>

                  <TabsContent value="calendar">
                    <div className="grid grid-cols-7 gap-1">
                      {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
                        <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                          {day}
                        </div>
                      ))}
                      {getUpcomingDates().map((date, index) => {
                        const isAvailable = isDateAvailable(date)
                        const isToday = date.toDateString() === new Date().toDateString()

                        return (
                          <div
                            key={index}
                            className={`aspect-square flex items-center justify-center rounded-lg text-sm cursor-pointer transition-colors ${
                              isAvailable ?
                                (isToday ? 'bg-blue-100 border-2 border-blue-500' : 'bg-white hover:bg-gray-100') :
                                'bg-gray-100 text-gray-400'
                            }`}
                          >
                            {date.getDate()}
                          </div>
                        )
                      })}
                    </div>
                  </TabsContent>

                  <TabsContent value="upcoming">
                    <div className="space-y-2">
                      {getUpcomingDates().slice(0, 10).map((date, index) => {
                        const isAvailable = isDateAvailable(date)

                        return (
                          <div
                            key={index}
                            className={`flex items-center justify-between p-3 rounded-lg ${
                              isAvailable ? 'bg-white border' : 'bg-gray-100 text-gray-400'
                            }`}
                          >
                            <div>
                              <div className="font-medium">
                                {date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                              </div>
                              <div className="text-sm text-gray-600">{date.toLocaleDateString('fr-FR')}</div>
                            </div>
                            {isAvailable ? (
                              <Badge className="bg-green-100 text-green-800">Disponible</Badge>
                            ) : (
                              <Badge variant="secondary">Indisponible</Badge>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Agency Information */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Building className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle>{car.agency_profiles.business_name}</CardTitle>
                    <CardDescription>
                      {car.agency_profiles.city}, {car.agency_profiles.state_province}
                    </CardDescription>
                  </div>
                  {car.agency_profiles.is_verified && (
                    <Badge className="bg-blue-100 text-blue-800">
                      <Shield className="h-3 w-3 mr-1" />
                      Vérifiée
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <div className="text-2xl font-bold text-center mb-2">
                    {car.agency_profiles.average_rating?.toFixed(1) || '0.0'}
                  </div>
                  <div className="flex justify-center text-yellow-400 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <div className="text-center text-sm text-gray-600">
                    sur {reviews?.length || 0} avis
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{car.agency_profiles.phone_number}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{car.agency_profiles.email}</span>
                  </div>
                  {car.agency_profiles.website && (
                    <div className="flex items-center space-x-2">
                      <Share2 className="h-4 w-4 text-gray-500" />
                      <a href={car.agency_profiles.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                        Site web
                      </a>
                    </div>
                  )}
                </div>

                <p className="text-sm text-gray-600">{car.agency_profiles.description}</p>
              </CardContent>
            </Card>

            {/* Reviews */}
            {reviews && reviews.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Avis clients</CardTitle>
                  <CardDescription>
                    {reviews.length} avis d'autres agences partenaires
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b pb-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium">{review.reviewer_agency.business_name}</div>
                          <div className="flex items-center space-x-2">
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating ? 'fill-current' : ''
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(review.created_at).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                        </div>
                        {review.review_text && (
                          <p className="text-sm text-gray-600">{review.review_text}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Booking Form */}
          <div className="space-y-6">
            {/* Booking Card */}
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Réserver ce véhicule</CardTitle>
                <CardDescription>
                  Sélectionnez vos dates de location et complétez la réservation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Date Selection */}
                <div className="space-y-3">
                  <Label>Date de début</Label>
                  <Input type="date" min={new Date().toISOString().split('T')[0]} />
                </div>

                <div className="space-y-3">
                  <Label>Date de fin</Label>
                  <Input type="date" />
                </div>

                {/* Duration */}
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Durée estimée</div>
                  <div className="text-lg font-medium">3 jours</div>
                </div>

                {/* Price Breakdown */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Tarif journalier</span>
                    <span>{formatPrice(car.daily_rate)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Nombre de jours</span>
                    <span>3</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Total avant taxes</span>
                    <span>{formatPrice(car.daily_rate * 3)}</span>
                  </div>
                  {car.deposit_required > 0 && (
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Dépôt de garantie</span>
                      <span>{formatPrice(car.deposit_required)}</span>
                    </div>
                  )}
                  <div className="border-t pt-2 flex justify-between font-semibold text-green-600">
                    <span>Total</span>
                    <span>{formatPrice(car.daily_rate * 3)}</span>
                  </div>
                </div>

                {/* Booking Button */}
                <Button className="w-full" size="lg">
                  <UserCheck className="h-4 w-4 mr-2" />
                  Réserver maintenant
                </Button>

                <div className="text-xs text-gray-500 text-center">
                  Annulation possible jusqu'à 24h avant la location
                </div>

                {/* Additional Info */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>Livraison disponible: {car.agency_profiles.city}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Shield className="h-4 w-4" />
                    <span>Assurance incluse</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-4 w-4" />
                    <span>Paiement sécurisé</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Similar Cars */}
            {similarCars && similarCars.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Véhicules similaires</CardTitle>
                  <CardDescription>
                    D'autres véhicules disponibles chez {car.agency_profiles.business_name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {similarCars.map((similarCar) => (
                    <Link href={`/marketplace/cars/${similarCar.id}`} key={similarCar.id}>
                      <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                          {similarCar.photos?.[0] ? (
                            <Image
                              src={similarCar.photos[0]}
                              alt={`${similarCar.make} ${similarCar.model}`}
                              width={64}
                              height={64}
                              className="object-cover rounded-lg"
                            />
                          ) : (
                            <Car className="h-8 w-8 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">
                            {similarCar.make} {similarCar.model}
                          </div>
                          <div className="text-sm text-gray-600">
                            {new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(similarCar.daily_rate)}
                            <span className="text-xs">/jour</span>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {similarCar.seats} places
                        </div>
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}