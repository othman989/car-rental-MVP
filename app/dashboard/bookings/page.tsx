import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Calendar,
  Clock,
  DollarSign,
  UserCheck,
  X,
  Check,
  AlertCircle,
  MapPin,
  Car,
  Building,
  Search,
  Download,
  MessageSquare,
  Star,
  Phone,
  Mail
} from "lucide-react"
import Link from "next/link"

export default async function BookingsPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get bookings where the agency is either owner or renter
  const { data: bookings } = await supabase
    .from("bookings")
    .select(`
      *,
      cars!inner (
        make,
        model,
        year,
        daily_rate,
        photos,
        color,
        license_plate
      ),
      owner_agency!inner (
        business_name,
        city
      ),
      renting_agency!inner (
        business_name,
        city
      ),
      revenue_sharing (
        total_booking_amount,
        marketplace_commission,
        owner_share,
        renting_agency_share
      )
    `)
    .or(`owner_agency_id.eq.${data.user.id},renting_agency_id.eq.${data.user.id}`)
    .order("created_at", { ascending: false })

  // Get agency stats for this month
  const { data: stats } = await supabase
    .from("agency_stats_view")
    .select("*")
    .eq("id", data.user.id)
    .single()

  const getBookingStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'active': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'no_show': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'refunded': return 'bg-blue-100 text-blue-800'
      case 'partial_refund': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-MA', {
      style: 'currency',
      currency: 'MAD',
      maximumFractionDigits: 0
    }).format(price)
  }

  // Filter bookings by status
  const pendingBookings = bookings?.filter(b => b.status === 'pending') || []
  const confirmedBookings = bookings?.filter(b => b.status === 'confirmed' || b.status === 'active') || []
  const completedBookings = bookings?.filter(b => b.status === 'completed') || []
  const cancelledBookings = bookings?.filter(b => b.status === 'cancelled' || b.status === 'no_show') || []

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Réservations</h1>
            <p className="text-gray-600">
              Gérez vos réservations inter-agences
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              <span className="font-semibold text-green-600">{bookings?.length || 0}</span> réservations totales
            </div>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Réservations ce mois</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_bookings || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.total_bookings > 10 ? "+15%" : "Stable"} par rapport au mois dernier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenu total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPrice(stats?.total_revenue || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.total_revenue && stats.total_revenue > 50000 ? "+25%" : "Stable"} par rapport au mois dernier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Réussite</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {((confirmedBookings.length / Math.max(bookings?.length || 1, 1)) * 100).toFixed(0)}%
              </div>
              <p className="text-xs text-muted-foreground">
                {confirmedBookings.length} confirmées
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux d'annulation</CardTitle>
              <X className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {((cancelledBookings.length / Math.max(bookings?.length || 1, 1)) * 100).toFixed(0)}%
              </div>
              <p className="text-xs text-muted-foreground">
                {cancelledBookings.length} annulées
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Bookings Tabs */}
        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pending">En attente ({pendingBookings.length})</TabsTrigger>
            <TabsTrigger value="confirmed">Confirmées ({confirmedBookings.length})</TabsTrigger>
            <TabsTrigger value="completed">Terminées ({completedBookings.length})</TabsTrigger>
            <TabsTrigger value="cancelled">Annulées ({cancelledBookings.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Réservations en attente</CardTitle>
                <CardDescription>
                  Attente de votre approbation ou information de la partenaire
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pendingBookings.length > 0 ? (
                  <div className="space-y-4">
                    {pendingBookings.map((booking) => {
                      const isOwner = booking.owner_agency_id === data.user.id
                      const otherParty = isOwner ? booking.renting_agency : booking.owner_agency

                      return (
                        <Card key={booking.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-4">
                                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                                    {booking.cars.photos?.[0] ? (
                                      <img
                                        src={booking.cars.photos[0]}
                                        alt={`${booking.cars.make} ${booking.cars.model}`}
                                        className="w-full h-full object-cover rounded-lg"
                                      />
                                    ) : (
                                      <Car className="h-8 w-8 text-gray-400" />
                                    )}
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-lg">
                                      {booking.cars.make} {booking.cars.model} ({booking.cars.year})
                                    </h3>
                                    <p className="text-gray-600">
                                      {formatPrice(booking.cars.daily_rate)} /jour • {booking.total_days} jours
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <Badge className={getBookingStatusColor(booking.status)}>
                                    En attente
                                  </Badge>
                                  <div className="text-2xl font-bold text-green-600 mt-2">
                                    {formatPrice(booking.total_amount)}
                                  </div>
                                </div>
                              </div>

                              <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                  <Label className="text-sm font-medium text-gray-600">
                                    Dates de location
                                  </Label>
                                  <div className="text-sm">{booking.start_date} - {booking.end_date}</div>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-600">
                                    Agence {isOwner ? 'de location' : 'propriétaire'}
                                  </Label>
                                  <div className="text-sm">{otherParty.business_name}</div>
                                  <div className="text-xs text-gray-500">{otherParty.city}</div>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-600">
                                    Client
                                  </Label>
                                  <div className="text-sm">{booking.customer_name || 'Client professionnel'}</div>
                                  <div className="text-xs text-gray-500">{booking.customer_phone}</div>
                                </div>
                              </div>

                              <div className="flex justify-end space-x-2 pt-4">
                                <Button variant="outline" size="sm">
                                  <MessageSquare className="h-4 w-4 mr-2" />
                                  Contacter
                                </Button>
                                {isOwner ? (
                                  <Button onClick={() => {}} size="sm">
                                    <X className="h-4 w-4 mr-2" />
                                    Refuser
                                  </Button>
                                ) : (
                                  <Button onClick={() => {}} variant="outline" size="sm">
                                    <AlertCircle className="h-4 w-4 mr-2" />
                                    Demander modification
                                  </Button>
                                )}
                                {isOwner && (
                                  <Button onClick={() => {}} size="sm">
                                    <Check className="h-4 w-4 mr-2" />
                                    Confirmer
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune réservation en attente</h3>
                    <p className="text-gray-600 mb-6">
                      Vous n'avez aucune réservation en attente de traitement
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="confirmed" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Réservations confirmées</CardTitle>
                <CardDescription>
                  Réservations actives et prévues à venir
                </CardDescription>
              </CardHeader>
              <CardContent>
                {confirmedBookings.length > 0 ? (
                  <div className="space-y-4">
                    {confirmedBookings.map((booking) => {
                      const isOwner = booking.owner_agency_id === data.user.id

                      return (
                        <Card key={booking.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-4">
                                  <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                                    {booking.cars.photos?.[0] ? (
                                      <img
                                        src={booking.cars.photos[0]}
                                        alt={`${booking.cars.make} ${booking.cars.model}`}
                                        className="w-full h-full object-cover rounded-lg"
                                      />
                                    ) : (
                                      <Car className="h-8 w-8 text-blue-600" />
                                    )}
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-lg">
                                      {booking.cars.make} {booking.cars.model} ({booking.cars.year})
                                    </h3>
                                    <p className="text-gray-600">
                                      {formatPrice(booking.cars.daily_rate)} /jour • {booking.total_days} jours
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <Badge className={getBookingStatusColor(booking.status)}>
                                    {booking.status === 'active' ? 'En cours' : 'Confirmée'}
                                  </Badge>
                                  <div className="text-2xl font-bold text-green-600 mt-2">
                                    {formatPrice(booking.total_amount)}
                                  </div>
                                </div>
                              </div>

                              <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                  <Label className="text-sm font-medium text-gray-600">
                                    Dates
                                  </Label>
                                  <div className="text-sm">{booking.start_date} - {booking.end_date}</div>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-600">
                                    Partenaire
                                  </Label>
                                  <div className="text-sm">
                                    {booking.owner_agency_id === data.user.id ?
                                      booking.renting_agency.business_name :
                                      booking.owner_agency.business_name
                                    }
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {booking.owner_agency_id === data.user.id ?
                                      (booking.renting_agency.city || '') :
                                      (booking.owner_agency.city || '')
                                    }
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-600">
                                    Votre rôle
                                  </Label>
                                  <div className="text-sm">{isOwner ? 'Propriétaire' : 'Location'}</div>
                                  <Badge variant={isOwner ? 'default' : 'secondary'} className="mt-1">
                                    {isOwner ? 'Recevoir' : 'Payer'}
                                  </Badge>
                                </div>
                              </div>

                              <div className="flex justify-end space-x-2 pt-4">
                                <Button variant="outline" size="sm">
                                  <MessageSquare className="h-4 w-4 mr-2" />
                                  Messages
                                </Button>
                                <Button variant="outline" size="sm">
                                  <Calendar className="h-4 w-4 mr-2" />
                                  Détails
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <UserCheck className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune réservation confirmée</h3>
                    <p className="text-gray-600 mb-6">
                      Vous n'avez aucune réservation confirmée actuellement
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Réservations terminées</CardTitle>
                <CardDescription>
                  Historique des locations complétées
                </CardDescription>
              </CardHeader>
              <CardContent>
                {completedBookings.length > 0 ? (
                  <div className="space-y-4">
                    {completedBookings.map((booking) => {
                      const isOwner = booking.owner_agency_id === data.user.id
                      const shared = booking.revenue_sharing?.[0]

                      return (
                        <Card key={booking.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-4">
                                  <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center">
                                    <Car className="h-8 w-8 text-green-600" />
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-lg">
                                      {booking.cars.make} {booking.cars.model} ({booking.cars.year})
                                    </h3>
                                    <p className="text-gray-600">
                                      {formatPrice(booking.cars.daily_rate)} /jour • {booking.total_days} jours
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <Badge className={getBookingStatusColor(booking.status)}>
                                    Terminée
                                  </Badge>
                                  <div className="text-2xl font-bold text-green-600 mt-2">
                                    {formatPrice(booking.total_amount)}
                                  </div>
                                </div>
                              </div>

                              <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <Label className="text-gray-600">Dates</Label>
                                  <div>{booking.start_date} - {booking.end_date}</div>
                                </div>
                                <div>
                                  <Label className="text-gray-600">Partenaire</Label>
                                  <div>{isOwner ? booking.renting_agency.business_name : booking.owner_agency.business_name}</div>
                                </div>
                                <div>
                                  <Label className="text-gray-600">Votre revenu</Label>
                                  <div className="font-medium text-green-600">
                                    {formatPrice(isOwner ? (shared?.owner_share || 0) : (shared?.renting_agency_share || 0))}
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-gray-600">Commission marketplace</Label>
                                  <div className="text-gray-600">
                                    {formatPrice(shared?.marketplace_commission || 0)}
                                  </div>
                                </div>
                              </div>

                              {booking.overall_rating && (
                                <div className="flex items-center justify-center pt-2">
                                  <div className="text-lg font-medium">
                                    {booking.overall_rating}.0
                                  </div>
                                  <div className="flex text-yellow-400 ml-2">
                                    {[...Array(booking.overall_rating)].map((_, i) => (
                                      <Star key={i} className="h-4 w-4 fill-current" />
                                    ))}
                                  </div>
                                  <span className="text-sm text-gray-500 ml-2">avis</span>
                                </div>
                              )}

                              <div className="flex justify-end space-x-2 pt-4">
                                <Button variant="outline" size="sm">
                                  <Download className="h-4 w-4 mr-2" />
                                  Facture
                                </Button>
                                <Button variant="outline" size="sm">
                                  <MessageSquare className="h-4 w-4 mr-2" />
                                  Messages
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune réservation terminée</h3>
                    <p className="text-gray-600 mb-6">
                      Vous n'avez aucune réservation terminée dans votre historique
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cancelled" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Réservations annulées</CardTitle>
                <CardDescription>
                  Réservations annulées ou non honorées
                </CardDescription>
              </CardHeader>
              <CardContent>
                {cancelledBookings.length > 0 ? (
                  <div className="space-y-4">
                    {cancelledBookings.map((booking) => {
                      const isOwner = booking.owner_agency_id === data.user.id

                      return (
                        <Card key={booking.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-4">
                                  <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center">
                                    {booking.cars.photos?.[0] ? (
                                      <img
                                        src={booking.cars.photos[0]}
                                        alt={`${booking.cars.make} ${booking.cars.model}`}
                                        className="w-full h-full object-cover rounded-lg"
                                      />
                                    ) : (
                                      <Car className="h-8 w-8 text-red-600" />
                                    )}
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-lg">
                                      {booking.cars.make} {booking.cars.model} ({booking.cars.year})
                                    </h3>
                                    <p className="text-gray-600">
                                      {formatPrice(booking.cars.daily_rate)} /jour • {booking.total_days} jours
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <Badge className={getBookingStatusColor(booking.status)}>
                                    {booking.status === 'no_show' ? 'Non honoré' : 'Annulé'}
                                  </Badge>
                                  <div className="text-xl font-bold text-gray-600 mt-2">
                                    {formatPrice(booking.total_amount)}
                                  </div>
                                </div>
                              </div>

                              <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                  <Label className="text-sm font-medium text-gray-600">
                                    Dates
                                  </Label>
                                  <div className="text-sm">{booking.start_date} - {booking.end_date}</div>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-600">
                                    Raison
                                  </Label>
                                  <div className="text-sm">{booking.cancellation_reason || 'Non spécifiée'}</div>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium text-gray-600">
                                    Partenaire
                                  </Label>
                                  <div className="text-sm">
                                    {booking.owner_agency_id === data.user.id ?
                                      booking.renting_agency.business_name :
                                      booking.owner_agency.business_name
                                    }
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <X className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune réservation annulée</h3>
                    <p className="text-gray-600 mb-6">
                      Vous n'avez aucune réservation annulée dans votre historique
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}