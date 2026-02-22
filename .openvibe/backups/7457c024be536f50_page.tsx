import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Car, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default async function CarsPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get all cars for this agency
  const { data: cars } = await supabase
    .from("cars")
    .select("*")
    .eq("agency_id", data.user.id)
    .order("created_at", { ascending: false })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "rented":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "maintenance":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "out_of_service":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Gestion de la Flotte</h1>
            <p className="text-gray-600 dark:text-gray-300">Gérez votre inventaire de voitures et leur disponibilité</p>
          </div>
          <Button asChild>
            <Link href="/dashboard/cars/new">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter Nouvelle Voiture
            </Link>
          </Button>
        </div>

        {/* Cars Grid */}
        {cars && cars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car) => (
              <Card key={car.id} className="overflow-hidden">
                <div className="aspect-video relative bg-gray-200 dark:bg-gray-700">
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
                    <Badge className={getStatusColor(car.status)}>{car.status.replace("_", " ")}</Badge>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {car.make} {car.model} ({car.year})
                  </CardTitle>
                  <CardDescription>
                    {car.license_plate} • {car.color} • {car.fuel_type}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold text-green-600">{car.daily_rate} DH/jour</span>
                    <span className="text-sm text-gray-500">{car.seats} places</span>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm" className="flex-1 bg-transparent">
                      <Link href={`/dashboard/cars/${car.id}/edit`}>
                        <Edit className="h-4 w-4 mr-1" />
                        Modifier
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 bg-transparent">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <CardTitle className="mb-2">Aucune voiture dans votre flotte</CardTitle>
              <CardDescription className="mb-4">
                Commencez par ajouter votre première voiture pour gérer votre flotte de location.
              </CardDescription>
              <Button asChild>
                <Link href="/dashboard/cars/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter Votre Première Voiture
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
