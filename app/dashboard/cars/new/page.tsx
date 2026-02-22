"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Upload, X } from "lucide-react"
import Link from "next/link"

export default function NewCarPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [photos, setPhotos] = useState<File[]>([])
  const [formData, setFormData] = useState({
    make: "",
    model: "",
    year: new Date().getFullYear(),
    license_plate: "",
    color: "",
    fuel_type: "",
    transmission: "",
    seats: 5,
    daily_rate: "",
    mileage: 0,
    features: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === "year" || name === "seats" || name === "mileage" ? Number.parseInt(value) || 0 : value,
    }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setPhotos((prev) => [...prev, ...files].slice(0, 5)) // Max 5 photos
  }

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  const uploadPhotos = async (carId: string) => {
    const supabase = createClient()
    const photoUrls: string[] = []

    for (const photo of photos) {
      const fileExt = photo.name.split(".").pop()
      const fileName = `${carId}/${Date.now()}.${fileExt}`

      const { data, error } = await supabase.storage.from("car-photos").upload(fileName, photo)

      if (error) {
        console.error("Photo upload error:", error)
        continue
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("car-photos").getPublicUrl(fileName)

      photoUrls.push(publicUrl)
    }

    return photoUrls
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      // Create car record
      const { data: car, error: carError } = await supabase
        .from("cars")
        .insert({
          agency_id: user.id,
          make: formData.make,
          model: formData.model,
          year: formData.year,
          license_plate: formData.license_plate,
          color: formData.color,
          fuel_type: formData.fuel_type,
          transmission: formData.transmission,
          seats: formData.seats,
          daily_rate: Number.parseFloat(formData.daily_rate),
          mileage: formData.mileage,
          features: formData.features ? formData.features.split(",").map((f) => f.trim()) : [],
          photos: [], // Will be updated after photo upload
        })
        .select()
        .single()

      if (carError) throw carError

      // Upload photos if any
      let photoUrls: string[] = []
      if (photos.length > 0) {
        photoUrls = await uploadPhotos(car.id)

        // Update car with photo URLs
        const { error: updateError } = await supabase.from("cars").update({ photos: photoUrls }).eq("id", car.id)

        if (updateError) throw updateError
      }

      router.push("/dashboard/cars")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/cars">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la Flotte
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Ajouter Nouvelle Voiture</h1>
            <p className="text-gray-600 dark:text-gray-300">Ajoutez un nouveau véhicule à votre flotte de location</p>
          </div>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Détails de la Voiture</CardTitle>
            <CardDescription>Remplissez les informations sur votre nouvelle voiture de location</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="make">Marque</Label>
                  <Input
                    id="make"
                    name="make"
                    placeholder="Toyota"
                    required
                    value={formData.make}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="model">Modèle</Label>
                  <Input
                    id="model"
                    name="model"
                    placeholder="Camry"
                    required
                    value={formData.model}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="year">Année</Label>
                  <Input
                    id="year"
                    name="year"
                    type="number"
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    required
                    value={formData.year}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="license_plate">Plaque d'Immatriculation</Label>
                  <Input
                    id="license_plate"
                    name="license_plate"
                    placeholder="ABC-123"
                    required
                    value={formData.license_plate}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="color">Couleur</Label>
                  <Input
                    id="color"
                    name="color"
                    placeholder="Blanc"
                    value={formData.color}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="daily_rate">Tarif Journalier (DH)</Label>
                  <Input
                    id="daily_rate"
                    name="daily_rate"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="50.00"
                    required
                    value={formData.daily_rate}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {/* Specifications */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="fuel_type">Type de Carburant</Label>
                  <Select onValueChange={(value) => handleSelectChange("fuel_type", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner le type de carburant" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gasoline">Essence</SelectItem>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="electric">Électrique</SelectItem>
                      <SelectItem value="hybrid">Hybride</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="transmission">Transmission</Label>
                  <Select onValueChange={(value) => handleSelectChange("transmission", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner la transmission" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manuelle</SelectItem>
                      <SelectItem value="automatic">Automatique</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="seats">Places</Label>
                  <Input
                    id="seats"
                    name="seats"
                    type="number"
                    min="2"
                    max="9"
                    value={formData.seats}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="mileage">Kilométrage Actuel</Label>
                <Input
                  id="mileage"
                  name="mileage"
                  type="number"
                  min="0"
                  placeholder="50000"
                  value={formData.mileage}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <Label htmlFor="features">Équipements (séparés par des virgules)</Label>
                <Textarea
                  id="features"
                  name="features"
                  placeholder="Climatisation, GPS, Bluetooth, Caméra de recul"
                  value={formData.features}
                  onChange={handleInputChange}
                />
              </div>

              {/* Photo Upload */}
              <div>
                <Label>Photos (jusqu'à 5)</Label>
                <div className="mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                    id="photo-upload"
                  />
                  <label
                    htmlFor="photo-upload"
                    className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <div className="text-center">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Cliquez pour télécharger des photos</p>
                    </div>
                  </label>
                </div>

                {photos.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-4">
                    {photos.map((photo, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(photo) || "/placeholder.svg"}
                          alt={`Aperçu ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</div>}

              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? "Ajout de la voiture..." : "Ajouter la Voiture"}
                </Button>
                <Button asChild type="button" variant="outline">
                  <Link href="/dashboard/cars">Annuler</Link>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
