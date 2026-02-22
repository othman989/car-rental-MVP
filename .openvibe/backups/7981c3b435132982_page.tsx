import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Plus, Search, Users, AlertTriangle, Edit, Ban } from "lucide-react"
import Link from "next/link"

export default async function CustomersPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get all customers for this agency
  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .eq("agency_id", data.user.id)
    .order("created_at", { ascending: false })

  const activeCustomers = customers?.filter((c) => !c.is_blacklisted).length || 0
  const blacklistedCustomers = customers?.filter((c) => c.is_blacklisted).length || 0

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Gestion des Clients</h1>
            <p className="text-gray-600 dark:text-gray-300">
              Gérez votre base de données clients et l'historique des locations
            </p>
          </div>
          <Button asChild>
            <Link href="/dashboard/customers/new">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter Nouveau Client
            </Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total des Clients</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{customers?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clients Actifs</CardTitle>
              <Users className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{activeCustomers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Liste Noire</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{blacklistedCustomers}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input placeholder="Rechercher par nom, email ou numéro de permis..." className="pl-10" />
            </div>
          </CardContent>
        </Card>

        {/* Customers List */}
        {customers && customers.length > 0 ? (
          <div className="space-y-4">
            {customers.map((customer) => (
              <Card
                key={customer.id}
                className={customer.is_blacklisted ? "border-red-200 bg-red-50 dark:bg-red-950/20" : ""}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-gray-500" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {customer.first_name} {customer.last_name}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300">{customer.email}</p>
                        <p className="text-sm text-gray-500">Permis: {customer.license_number}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Téléphone: {customer.phone}</p>
                        <p className="text-sm text-gray-500">
                          Inscrit: {new Date(customer.created_at).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        {customer.is_blacklisted ? (
                          <Badge variant="destructive" className="flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Liste Noire
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Actif</Badge>
                        )}

                        <Button asChild variant="outline" size="sm">
                          <Link href={`/dashboard/customers/${customer.id}`}>
                            <Edit className="h-4 w-4 mr-1" />
                            Voir
                          </Link>
                        </Button>

                        {!customer.is_blacklisted && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700 bg-transparent"
                          >
                            <Ban className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {customer.is_blacklisted && customer.blacklist_reason && (
                    <div className="mt-4 p-3 bg-red-100 dark:bg-red-900/30 rounded-md">
                      <p className="text-sm text-red-800 dark:text-red-300">
                        <strong>Raison de la Liste Noire:</strong> {customer.blacklist_reason}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <CardTitle className="mb-2">Aucun client pour le moment</CardTitle>
              <CardDescription className="mb-4">
                Commencez par ajouter votre premier client pour gérer vos relations de location.
              </CardDescription>
              <Button asChild>
                <Link href="/dashboard/customers/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter Votre Premier Client
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
