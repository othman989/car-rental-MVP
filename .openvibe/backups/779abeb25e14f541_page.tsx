"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, Users, Fuel, Settings, Search } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"
import Image from "next/image"

interface Car {
  id: string
  make: string
  model: string
  year: number
  daily_rate: number
  license_plate: string
  status: string
  description: string
  photo_url: string
  fuel_type: string
  transmission: string
  seats: number
  category: string
}

export default function RentalsPage() {
  const [cars, setCars] = useState<Car[]>([])
  const [filteredCars, setFilteredCars] = useState<Car[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [priceRange, setPriceRange] = useState("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchAvailableCars()
  }, [])

  useEffect(() => {
    filterCars()
  }, [cars, searchTerm, categoryFilter, priceRange])

  const fetchAvailableCars = async () => {
    try {
      const { data, error } = await supabase
        .from("cars")
        .select("*")
        .eq("status", "available")
        .order("created_at", { ascending: false })

      if (error) throw error
      setCars(data || [])
    } catch (error) {
      console.error("Erreur lors du chargement des voitures:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterCars = () => {
    let filtered = cars

    // Filtre par terme de recherche
    if (searchTerm) {
      filtered = filtered.filter(
        (car) =>
          car.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
          car.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
          car.license_plate.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Filtre par catégorie
    if (categoryFilter !== "all") {
      filtered = filtered.filter((car) => car.category === categoryFilter)
    }

    // Filtre par gamme de prix
    if (priceRange !== "all") {
      const [min, max] = priceRange.split("-").map(Number)
      filtered = filtered.filter((car) => {
        if (max) {
          return car.daily_rate >= min && car.daily_rate <= max
        } else {
          return car.daily_rate >= min
        }
      })
    }

    setFilteredCars(filtered)
  }

  const handleRentCar = (carId: string) => {
    // Logique de location - rediriger vers un formulaire de réservation
    console.log(`Louer la voiture ${carId}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des véhicules disponibles...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* En-tête */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">Locations de Voitures</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Trouvez la voiture parfaite pour votre voyage. Véhicules disponibles avec les meilleurs tarifs.
          </p>
        </div>

        {/* Filtres de recherche */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Critères de Recherche
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Rechercher</label>
                <Input
                  placeholder="Marque, modèle, plaque..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Catégorie</label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Toutes catégories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes catégories</SelectItem>
                    <SelectItem value="economy">Économique</SelectItem>
                    <SelectItem value="compact">Compacte</SelectItem>
                    <SelectItem value="midsize">Intermédiaire</SelectItem>
                    <SelectItem value="fullsize">Grande taille</SelectItem>
                    <SelectItem value="luxury">Luxe</SelectItem>
                    <SelectItem value="suv">SUV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Prix par jour</label>
                <Select value={priceRange} onValueChange={setPriceRange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tous prix" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous prix</SelectItem>
                    <SelectItem value="0-50">0€ - 50€</SelectItem>
                    <SelectItem value="50-100">50€ - 100€</SelectItem>
                    <SelectItem value="100-200">100€ - 200€</SelectItem>
                    <SelectItem value="200">200€+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Date de début</label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Date de fin</label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Résultats */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">Véhicules Disponibles ({filteredCars.length})</h2>
          <p className="text-muted-foreground">
            {filteredCars.length === 0
              ? "Aucun véhicule ne correspond à vos critères de recherche."
              : `${filteredCars.length} véhicule${filteredCars.length > 1 ? "s" : ""} disponible${filteredCars.length > 1 ? "s" : ""} pour vos dates.`}
          </p>
        </div>

        {/* Grille des voitures */}
        {filteredCars.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-muted-foreground mb-4">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Aucun véhicule disponible</p>
                <p>Essayez de modifier vos critères de recherche ou vos dates.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCars.map((car) => (
              <Card key={car.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video relative bg-muted">
                  {car.photo_url ? (
                    <Image
                      src={car.photo_url || "/placeholder.svg"}
                      alt={`${car.make} ${car.model}`}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center text-muted-foreground">
                        <Settings className="h-12 w-12 mx-auto mb-2" />
                        <p>Photo non disponible</p>
                      </div>
                    </div>
                  )}
                  <Badge className="absolute top-2 right-2 bg-primary">{car.daily_rate}€/jour</Badge>
                </div>

                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>
                      {car.make} {car.model}
                    </span>
                    <Badge variant="outline">{car.year}</Badge>
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {car.description || "Véhicule confortable et fiable pour tous vos déplacements."}
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{car.seats || 5} places</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Fuel className="h-4 w-4 text-muted-foreground" />
                      <span>{car.fuel_type || "Essence"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span>{car.transmission || "Manuelle"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{car.license_plate}</span>
                    </div>
                  </div>

                  <Button className="w-full" onClick={() => handleRentCar(car.id)}>
                    Réserver Maintenant
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
