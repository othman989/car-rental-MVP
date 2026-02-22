import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, CheckCircle, AlertTriangle, Calendar, Phone, Mail, MapPin, CreditCard } from "lucide-react"
import Link from "next/link"
import { BlacklistCustomerForm } from "@/components/blacklist-customer-form"

interface CustomerPageProps {
  params: Promise<{ id: string }>
}

export default async function CustomerPage({ params }: CustomerPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get customer details
  const { data: customer } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .eq("agency_id", data.user.id)
    .single()

  if (!customer) {
    notFound()
  }

  // Get customer's rental history
  const { data: rentals } = await supabase
    .from("rentals")
    .select(`
      *,
      cars (make, model, year, license_plate)
    `)
    .eq("customer_id", id)
    .order("created_at", { ascending: false })

  const totalRentals = rentals?.length || 0
  const activeRentals = rentals?.filter((r) => r.status === "active").length || 0
  const completedRentals = rentals?.filter((r) => r.status === "completed").length || 0

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/customers">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux Clients
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {customer.first_name} {customer.last_name}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">Détails du Client et Historique des Locations</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href={`/dashboard/customers/${customer.id}/edit`}>
                <Edit className="h-4 w-4 mr-2" />
                Modifier le Client
              </Link>
            </Button>
            {!customer.is_blacklisted && <BlacklistCustomerForm customerId={customer.id} />}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Customer Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card className={customer.is_blacklisted ? "border-red-200 bg-red-50 dark:bg-red-950/20" : ""}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Informations Client</CardTitle>
                  {customer.is_blacklisted ? (
                    <Badge variant="destructive" className="flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      Liste Noire
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Actif
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span>{customer.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span>{customer.phone}</span>
                  </div>
                </div>

                {customer.date_of_birth && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>Né le: {new Date(customer.date_of_birth).toLocaleDateString()}</span>
                  </div>
                )}

                {(customer.address || customer.city || customer.country) && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span>{[customer.address, customer.city, customer.country].filter(Boolean).join(", ")}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-gray-500" />
                  <span>Permis: {customer.license_number}</span>
                  {customer.license_expiry && (
                    <span className="text-sm text-gray-500">
                      (Expire le: {new Date(customer.license_expiry).toLocaleDateString()})
                    </span>
                  )}
                </div>

                {customer.is_blacklisted && customer.blacklist_reason && (
                  <div className="mt-4 p-4 bg-red-100 dark:bg-red-900/30 rounded-md">
                    <h4 className="font-semibold text-red-800 dark:text-red-300 mb-2">Raison de la Liste Noire:</h4>
                    <p className="text-red-700 dark:text-red-300">{customer.blacklist_reason}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Rental History */}
            <Card>
              <CardHeader>
                <CardTitle>Historique des Locations</CardTitle>
                <CardDescription>Toutes les locations pour ce client</CardDescription>
              </CardHeader>
              <CardContent>
                {rentals && rentals.length > 0 ? (
                  <div className="space-y-4">
                    {rentals.map((rental) => (
                      <div key={rental.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">
                              {rental.cars?.make} {rental.cars?.model} {rental.cars?.year}
                            </h4>
                            <p className="text-sm text-gray-500">Plaque: {rental.cars?.license_plate}</p>
                          </div>
                          <Badge
                            variant={
                              rental.status === "active"
                                ? "default"
                                : rental.status === "completed"
                                  ? "secondary"
                                  : rental.status === "cancelled"
                                    ? "destructive"
                                    : "outline"
                            }
                          >
                            {rental.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Date de Début:</span>
                            <span className="ml-2">{new Date(rental.start_date).toLocaleDateString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Date de Fin:</span>
                            <span className="ml-2">{new Date(rental.end_date).toLocaleDateString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Tarif Journalier:</span>
                            <span className="ml-2">{rental.daily_rate} DH</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Total:</span>
                            <span className="ml-2 font-semibold">{rental.total_amount} DH</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Aucun historique de location pour le moment</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Stats Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Statistiques de Location</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total des Locations:</span>
                  <span className="font-semibold">{totalRentals}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Locations Actives:</span>
                  <span className="font-semibold text-blue-600">{activeRentals}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Terminées:</span>
                  <span className="font-semibold text-green-600">{completedRentals}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Membre Depuis:</span>
                  <span className="font-semibold">{new Date(customer.created_at).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions Rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button asChild className="w-full bg-transparent" variant="outline">
                  <Link href={`/dashboard/rentals/new?customer=${customer.id}`}>Créer Nouvelle Location</Link>
                </Button>
                <Button asChild className="w-full bg-transparent" variant="outline">
                  <Link href={`/dashboard/customers/${customer.id}/edit`}>Modifier Infos Client</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
