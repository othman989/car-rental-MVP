"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import {
  Car,
  MapPin,
  Star,
  Calendar,
  Users,
  Fuel,
  Settings,
  Shield,
  Search,
  Filter,
  ChevronDown,
  Heart,
  Share2,
  Phone,
  Mail
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

interface CarData {
  id: string
  make: string
  model: string
  year: number
  daily_rate: number
  photos: string[]
  vehicle_type: string
  fuel_type: string
  transmission: string
  seats: number
  features: string[]
  average_rating: number
  total_reviews: number
  location_city: string
  location_country: string
  agency_profiles: {
    business_name: string
    city: string
    is_verified: boolean
    average_rating: number
  }
}

export default function MarketplacePage() {
  const [cars, setCars] = useState<CarData[]>([])
  const [filteredCars, setFilteredCars] = useState<CarData[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [savedCars, setSavedCars] = useState<Set<string>>(new Set())

  // Filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCity, setSelectedCity] = useState("")
  const [selectedType, setSelectedType] = useState("")
  const [selectedFuel, setSelectedFuel] = useState("")
  const [selectedTransmission, setSelectedTransmission] = useState("")
  const [priceRange, setPriceRange] = useState([0, 5000])
  const [minSeats, setMinSeats] = useState(2)
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [availableOnly, setAvailableOnly] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    fetchMarketplaceCars()
  }, [])

  useEffect(() => {
    filterCars()
  }, [cars, searchTerm, selectedCity, selectedType, selectedFuel, selectedTransmission, priceRange, minSeats, verifiedOnly, availableOnly])

  const fetchMarketplaceCars = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from("marketplace_cars_view")
        .select("*")
        .eq("status", "available")
        .eq("is_available_for_sharing", true)
        .order("average_rating", { ascending: false })

      if (error) throw error

      setCars(data || [])
    } catch (error) {
      console.error("Error fetching marketplace cars:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterCars = () => {
    let filtered = cars.filter(car => {
      // Search term
      if (searchTerm && !car.make.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !car.model.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false
      }

      // City filter
      if (selectedCity && car.location_city !== selectedCity) {
        return false
      }

      // Vehicle type filter
      if (selectedType && car.vehicle_type !== selectedType) {
        return false
      }

      // Fuel type filter
      if (selectedFuel && car.fuel_type !== selectedFuel) {
        return false
      }

      // Transmission filter
      if (selectedTransmission && car.transmission !== selectedTransmission) {
        return false
      }

      // Price range filter
      if (car.daily_rate < priceRange[0] || car.daily_rate > priceRange[1]) {
        return false
      }

      // Seats filter
      if (car.seats < minSeats) {
        return false
      }

      // Verified only filter
      if (verifiedOnly && !car.agency_profiles.is_verified) {
        return false
      }

      // Available only filter (already filtered in query, but keeping for consistency)
      if (!availableOnly) {
        return false
      }

      return true
    })

    setFilteredCars(filtered)
  }

  const toggleSaveCar = (carId: string) => {
    setSavedCars(prev => {
      const newSet = new Set(prev)
      if (newSet.has(carId)) {
        newSet.delete(carId)
      } else {
        newSet.add(carId)
      }
      return newSet
    })
  }

  const getUniqueCities = () => {
    const cities = new Set(cars.map(car => car.location_city))
    return Array.from(cities).sort()
  }

  const getVehicleTypes = () => {
    const types = new Set(cars.map(car => car.vehicle_type))
    return Array.from(types).sort()
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-MA', {
      style: 'currency',
      currency: 'MAD',
      maximumFractionDigits: 0
    }).format(price)
  }

  const getFuelIcon = (fuelType: string) => {
    switch (fuelType) {
      case 'electric': return '⚡'
      case 'hybrid': return '🔋'
      case 'diesel': return '🛢️'
      default: return '⛽'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des véhicules...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Marketplace</h1>
              <p className="text-gray-600">Découvrez les véhicules partagés par nos agences partenaires</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                <span className="font-semibold text-green-600">{filteredCars.length}</span> véhicules disponibles
              </div>
              <Link href="/dashboard/marketplace">
                <Button variant="outline">
                  Gérer mes véhicules
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-80">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Filtres</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden"
                  >
                    <Filter className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className={`${showFilters ? 'block' : 'hidden lg:block'}`}>
                <div className="space-y-6">
                  {/* Search */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Recherche</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Marque, modèle..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  {/* City */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Ville</label>
                    <Select value={selectedCity} onValueChange={setSelectedCity}>
                      <SelectTrigger>
                        <SelectValue placeholder="Toutes les villes" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Toutes les villes</SelectItem>
                        {getUniqueCities().map(city => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Vehicle Type */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Type de véhicule</label>
                    <Select value={selectedType} onValueChange={setSelectedType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Tous les types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Tous les types</SelectItem>
                        {getVehicleTypes().map(type => (
                          <SelectItem key={type} value={type}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Fuel Type */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Carburant</label>
                    <Select value={selectedFuel} onValueChange={setSelectedFuel}>
                      <SelectTrigger>
                        <SelectValue placeholder="Tous les types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Tous les types</SelectItem>
                        <SelectItem value="gasoline">Essence</SelectItem>
                        <SelectItem value="diesel">Diesel</SelectItem>
                        <SelectItem value="electric">Électrique</SelectItem>
                        <SelectItem value="hybrid">Hybride</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Transmission */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Transmission</label>
                    <Select value={selectedTransmission} onValueChange={setSelectedTransmission}>
                      <SelectTrigger>
                        <SelectValue placeholder="Toutes" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Toutes</SelectItem>
                        <SelectItem value="manual">Manuelle</SelectItem>
                        <SelectItem value="automatic">Automatique</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Price Range */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Prix journalier: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                    </label>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      max={5000}
                      min={0}
                      step={50}
                      className="mt-4"
                    />
                  </div>

                  {/* Seats */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Places minimum: {minSeats}
                    </label>
                    <Slider
                      value={[minSeats]}
                      onValueChange={(value) => setMinSeats(value[0])}
                      max={9}
                      min={2}
                      step={1}
                      className="mt-4"
                    />
                  </div>

                  {/* Additional Filters */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="verified"
                        checked={verifiedOnly}
                        onCheckedChange={(checked) => setVerifiedOnly(checked as boolean)}
                      />
                      <label htmlFor="verified" className="text-sm font-medium">
                        Agences vérifiées uniquement
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="available"
                        checked={availableOnly}
                        onCheckedChange={(checked) => setAvailableOnly(checked as boolean)}
                      />
                      <label htmlFor="available" className="text-sm font-medium">
                        Disponibles uniquement
                      </label>
                    </div>
                  </div>

                  {/* Reset Filters */}
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setSearchTerm("")
                      setSelectedCity("")
                      setSelectedType("")
                      setSelectedFuel("")
                      setSelectedTransmission("")
                      setPriceRange([0, 5000])
                      setMinSeats(2)
                      setVerifiedOnly(false)
                      setAvailableOnly(true)
                    }}
                  >
                    Réinitialiser les filtres
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cars Grid */}
          <div className="flex-1">
            {filteredCars.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredCars.map((car) => (
                  <Card key={car.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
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
                      </div>

                      {/* Badges */}
                      <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                        <Badge className="bg-green-100 text-green-800">
                          {getFuelIcon(car.fuel_type)} {car.fuel_type}
                        </Badge>
                        {car.agency_profiles.is_verified && (
                          <Badge className="bg-blue-100 text-blue-800">
                            <Shield className="h-3 w-3 mr-1" />
                            Vérifié
                          </Badge>
                        )}
                      </div>

                      {/* Save button */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                        onClick={() => toggleSaveCar(car.id)}
                      >
                        <Heart
                          className={`h-4 w-4 ${savedCars.has(car.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
                        />
                      </Button>
                    </div>

                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">
                            {car.make} {car.model} ({car.year})
                          </CardTitle>
                          <CardDescription className="flex items-center mt-1">
                            <MapPin className="h-4 w-4 mr-1" />
                            {car.location_city}, {car.location_country}
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold text-green-600">
                            {formatPrice(car.daily_rate)}
                          </div>
                          <div className="text-xs text-gray-500">par jour</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center space-x-3 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Users className="h-4 w-4 mr-1" />
                            {car.seats} places
                          </div>
                          <div className="flex items-center">
                            <Settings className="h-4 w-4 mr-1" />
                            {car.transmission === 'manual' ? 'Manuelle' : 'Automatique'}
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm ml-1">
                            {car.average_rating?.toFixed(1) || '0.0'} ({car.total_reviews || 0})
                          </span>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <div className="text-sm font-medium text-gray-700">Agence partenaire</div>
                          <div className="flex items-center justify-between mt-1">
                            <div>
                              <div className="font-medium">{car.agency_profiles.business_name}</div>
                              <div className="text-sm text-gray-500">{car.agency_profiles.city}</div>
                            </div>
                            <div className="flex items-center">
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                              <span className="text-sm ml-1">
                                {car.agency_profiles.average_rating?.toFixed(1) || '0.0'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Features */}
                        {car.features && car.features.length > 0 && (
                          <div>
                            <div className="text-sm font-medium text-gray-700 mb-2">Équipements</div>
                            <div className="flex flex-wrap gap-1">
                              {car.features.slice(0, 3).map((feature, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {feature}
                                </Badge>
                              ))}
                              {car.features.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{car.features.length - 3}
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          <Button asChild className="flex-1">
                            <Link href={`/marketplace/cars/${car.id}`}>
                              Voir détails
                            </Link>
                          </Button>
                          <Button variant="outline" size="sm">
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Aucun véhicule trouvé
                </h3>
                <p className="text-gray-600 mb-6">
                  Essayez d'ajuster vos filtres pour voir plus de résultats
                </p>
                <Button onClick={() => {
                  setSearchTerm("")
                  setSelectedCity("")
                  setSelectedType("")
                  setSelectedFuel("")
                  setSelectedTransmission("")
                  setPriceRange([0, 5000])
                  setMinSeats(2)
                  setVerifiedOnly(false)
                }}>
                  Réinitialiser les filtres
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}