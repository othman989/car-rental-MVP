"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Upload, Building, MapPin, Phone, Mail, Globe, FileText, Shield, CheckCircle, AlertCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface AgencyFormData {
  // Business Information
  businessName: string
  businessType: string
  registrationNumber: string
  taxId: string
  phoneNumber: string
  website: string
  description: string

  // Address
  streetAddress: string
  city: string
  stateProvince: string
  postalCode: string
  country: string

  // Contact Person
  contactName: string
  contactEmail: string
  contactPhone: string

  // Account
  email: string
  password: string
  confirmPassword: string

  // Documents
  businessRegistration: File | null
  taxCertificate: File | null
  insuranceCertificate: File | null
  idDocument: File | null

  // Terms
  acceptTerms: boolean
  allowDataProcessing: boolean
}

export default function AgencyRegistrationPage() {
  const router = useRouter()
  const supabase = createClient()

  const [formData, setFormData] = useState<AgencyFormData>({
    businessName: "",
    businessType: "",
    registrationNumber: "",
    taxId: "",
    phoneNumber: "",
    website: "",
    description: "",
    streetAddress: "",
    city: "",
    stateProvince: "",
    postalCode: "",
    country: "MA",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    email: "",
    password: "",
    confirmPassword: "",
    businessRegistration: null,
    taxCertificate: null,
    insuranceCertificate: null,
    idDocument: null,
    acceptTerms: false,
    allowDataProcessing: false,
  })

  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [currentStep, setCurrentStep] = useState(1)
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, string>>({})

  const steps = [
    { id: 1, title: "Informations de l'Agence", icon: Building },
    { id: 2, title: "Adresse et Contact", icon: MapPin },
    { id: 3, title: "Vérification et Documents", icon: FileText },
    { id: 4, title: "Compte Utilisateur", icon: Shield },
  ]

  const updateFormData = (field: keyof AgencyFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error for this field if it exists
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }))
    }
  }

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {}

    switch (step) {
      case 1:
        if (!formData.businessName.trim()) {
          newErrors.businessName = "Le nom de l'agence est requis"
        }
        if (!formData.businessType) {
          newErrors.businessType = "Le type d'agence est requis"
        }
        if (!formData.registrationNumber.trim()) {
          newErrors.registrationNumber = "Le numéro d'enregistrement est requis"
        }
        if (!formData.phoneNumber.trim()) {
          newErrors.phoneNumber = "Le numéro de téléphone est requis"
        }
        if (!formData.description.trim()) {
          newErrors.description = "La description est requise"
        }
        break

      case 2:
        if (!formData.streetAddress.trim()) {
          newErrors.streetAddress = "L'adresse est requise"
        }
        if (!formData.city.trim()) {
          newErrors.city = "La ville est requise"
        }
        if (!formData.contactName.trim()) {
          newErrors.contactName = "Le nom du contact est requis"
        }
        if (!formData.contactEmail.trim()) {
          newErrors.contactEmail = "L'email du contact est requis"
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
          newErrors.contactEmail = "L'email du contact n'est pas valide"
        }
        if (!formData.contactPhone.trim()) {
          newErrors.contactPhone = "Le téléphone du contact est requis"
        }
        break

      case 3:
        if (!formData.businessRegistration) {
          newErrors.businessRegistration = "Le document d'enregistrement est requis"
        }
        if (!formData.idDocument) {
          newErrors.idDocument = "Le document d'identité est requis"
        }
        break

      case 4:
        if (!formData.email.trim()) {
          newErrors.email = "L'email est requis"
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.email = "L'email n'est pas valide"
        }
        if (!formData.password) {
          newErrors.password = "Le mot de passe est requis"
        } else if (formData.password.length < 8) {
          newErrors.password = "Le mot de passe doit contenir au moins 8 caractères"
        }
        if (!formData.confirmPassword) {
          newErrors.confirmPassword = "La confirmation du mot de passe est requise"
        } else if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = "Les mots de passe ne correspondent pas"
        }
        if (!formData.acceptTerms) {
          newErrors.acceptTerms = "Vous devez accepter les conditions d'utilisation"
        }
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const uploadFile = async (file: File, type: string): Promise<string> => {
    const fileExt = file.name.split('.').pop()
    const fileName = `${type}_${Date.now()}.${fileExt}`
    const filePath = `agency-documents/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file)

    if (uploadError) {
      throw new Error(`Erreur lors du téléchargement du fichier: ${uploadError.message}`)
    }

    const { data: { publicUrl } } = supabase.storage
      .from('documents')
      .getPublicUrl(filePath)

    return publicUrl
  }

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length))
    }
  }

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateStep(currentStep)) {
      return
    }

    if (currentStep < steps.length) {
      nextStep()
      return
    }

    setIsLoading(true)
    setErrors({})

    try {
      // Upload documents
      const documentUrls: Record<string, string> = {}

      for (const [docType, file] of Object.entries({
        businessRegistration: formData.businessRegistration,
        taxCertificate: formData.taxCertificate,
        insuranceCertificate: formData.insuranceCertificate,
        idDocument: formData.idDocument,
      })) {
        if (file) {
          documentUrls[docType] = await uploadFile(file, docType)
        }
      }

      // Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            user_type: 'agency',
            business_name: formData.businessName,
          }
        }
      })

      if (authError) {
        throw new Error(authError.message)
      }

      if (authData.user) {
        // Create agency profile
        const { error: profileError } = await supabase
          .from('agency_profiles')
          .insert({
            id: authData.user.id,
            business_name: formData.businessName,
            business_type: formData.businessType,
            registration_number: formData.registrationNumber,
            tax_id: formData.taxId,
            phone_number: formData.phoneNumber,
            website: formData.website,
            description: formData.description,
            street_address: formData.streetAddress,
            city: formData.city,
            state_province: formData.stateProvince,
            postal_code: formData.postalCode,
            country: formData.country,
            verification_documents: documentUrls,
            verification_status: 'pending',
            subscription_plan: 'free',
            allow_car_sharing: false,
          })

        if (profileError) {
          throw new Error(profileError.message)
        }

        // Send notification email to admin for verification
        // This would typically be handled by a database trigger or edge function

        router.push('/auth/register-success?user_type=agency')
      }
    } catch (error: any) {
      setErrors({ submit: error.message || "Une erreur s'est produite lors de l'inscription" })
    } finally {
      setIsLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="businessName">Nom de l'agence *</Label>
              <Input
                id="businessName"
                value={formData.businessName}
                onChange={(e) => updateFormData('businessName', e.target.value)}
                placeholder="Votre agence de location"
                className={errors.businessName ? "border-red-500" : ""}
              />
              {errors.businessName && <p className="text-red-500 text-sm mt-1">{errors.businessName}</p>}
            </div>

            <div>
              <Label htmlFor="businessType">Type d'agence *</Label>
              <Select value={formData.businessType} onValueChange={(value) => updateFormData('businessType', value)}>
                <SelectTrigger className={errors.businessType ? "border-red-500" : ""}>
                  <SelectValue placeholder="Sélectionnez le type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rental_agency">Agence de location</SelectItem>
                  <SelectItem value="car_dealership">Concessionnaire automobile</SelectItem>
                  <SelectItem value="peer_to_peer">Particulier à particulier</SelectItem>
                </SelectContent>
              </Select>
              {errors.businessType && <p className="text-red-500 text-sm mt-1">{errors.businessType}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="registrationNumber">Numéro d'enregistrement *</Label>
                <Input
                  id="registrationNumber"
                  value={formData.registrationNumber}
                  onChange={(e) => updateFormData('registrationNumber', e.target.value)}
                  placeholder="RC/ICE"
                  className={errors.registrationNumber ? "border-red-500" : ""}
                />
                {errors.registrationNumber && <p className="text-red-500 text-sm mt-1">{errors.registrationNumber}</p>}
              </div>

              <div>
                <Label htmlFor="taxId">Identifiant fiscal</Label>
                <Input
                  id="taxId"
                  value={formData.taxId}
                  onChange={(e) => updateFormData('taxId', e.target.value)}
                  placeholder="IF/TVA"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phoneNumber">Téléphone *</Label>
                <Input
                  id="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={(e) => updateFormData('phoneNumber', e.target.value)}
                  placeholder="+212 6XX XXXXXX"
                  className={errors.phoneNumber ? "border-red-500" : ""}
                />
                {errors.phoneNumber && <p className="text-red-500 text-sm mt-1">{errors.phoneNumber}</p>}
              </div>

              <div>
                <Label htmlFor="website">Site web</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => updateFormData('website', e.target.value)}
                  placeholder="https://www.votreagence.ma"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description de l'agence *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => updateFormData('description', e.target.value)}
                placeholder="Décrivez votre agence, vos services, votre expérience..."
                rows={4}
                className={errors.description ? "border-red-500" : ""}
              />
              {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="streetAddress">Adresse *</Label>
              <Input
                id="streetAddress"
                value={formData.streetAddress}
                onChange={(e) => updateFormData('streetAddress', e.target.value)}
                placeholder="123 Avenue Mohammed V"
                className={errors.streetAddress ? "border-red-500" : ""}
              />
              {errors.streetAddress && <p className="text-red-500 text-sm mt-1">{errors.streetAddress}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">Ville *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => updateFormData('city', e.target.value)}
                  placeholder="Casablanca"
                  className={errors.city ? "border-red-500" : ""}
                />
                {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
              </div>

              <div>
                <Label htmlFor="stateProvince">Province/Région</Label>
                <Input
                  id="stateProvince"
                  value={formData.stateProvince}
                  onChange={(e) => updateFormData('stateProvince', e.target.value)}
                  placeholder="Grand Casablanca"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="postalCode">Code postal</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => updateFormData('postalCode', e.target.value)}
                  placeholder="20000"
                />
              </div>

              <div>
                <Label htmlFor="country">Pays</Label>
                <Select value={formData.country} onValueChange={(value) => updateFormData('country', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MA">Maroc</SelectItem>
                    <SelectItem value="DZ">Algérie</SelectItem>
                    <SelectItem value="TN">Tunisie</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Personne de contact</h3>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="contactName">Nom complet du contact *</Label>
                  <Input
                    id="contactName"
                    value={formData.contactName}
                    onChange={(e) => updateFormData('contactName', e.target.value)}
                    placeholder="John Doe"
                    className={errors.contactName ? "border-red-500" : ""}
                  />
                  {errors.contactName && <p className="text-red-500 text-sm mt-1">{errors.contactName}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contactEmail">Email du contact *</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => updateFormData('contactEmail', e.target.value)}
                      placeholder="contact@agence.ma"
                      className={errors.contactEmail ? "border-red-500" : ""}
                    />
                    {errors.contactEmail && <p className="text-red-500 text-sm mt-1">{errors.contactEmail}</p>}
                  </div>

                  <div>
                    <Label htmlFor="contactPhone">Téléphone du contact *</Label>
                    <Input
                      id="contactPhone"
                      value={formData.contactPhone}
                      onChange={(e) => updateFormData('contactPhone', e.target.value)}
                      placeholder="+212 6XX XXXXXX"
                      className={errors.contactPhone ? "border-red-500" : ""}
                    />
                    {errors.contactPhone && <p className="text-red-500 text-sm mt-1">{errors.contactPhone}</p>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-blue-900">Vérification de l'agence</h4>
                  <p className="text-blue-700 text-sm mt-1">
                    Pour garantir la confiance et la sécurité sur notre marketplace, nous devons vérifier votre agence.
                    Veuillez télécharger les documents suivants :
                  </p>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="businessRegistration">Document d'enregistrement d'entreprise *</Label>
              <div className="mt-2">
                <Input
                  id="businessRegistration"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => updateFormData('businessRegistration', e.target.files?.[0] || null)}
                  className={errors.businessRegistration ? "border-red-500" : ""}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Format: PDF, JPG, PNG. Max 5MB.
                </p>
              </div>
              {errors.businessRegistration && <p className="text-red-500 text-sm mt-1">{errors.businessRegistration}</p>}
            </div>

            <div>
              <Label htmlFor="taxCertificate">Certificat fiscal</Label>
              <div className="mt-2">
                <Input
                  id="taxCertificate"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => updateFormData('taxCertificate', e.target.files?.[0] || null)}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Format: PDF, JPG, PNG. Max 5MB.
                </p>
              </div>
            </div>

            <div>
              <Label htmlFor="insuranceCertificate">Certificat d'assurance</Label>
              <div className="mt-2">
                <Input
                  id="insuranceCertificate"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => updateFormData('insuranceCertificate', e.target.files?.[0] || null)}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Format: PDF, JPG, PNG. Max 5MB.
                </p>
              </div>
            </div>

            <div>
              <Label htmlFor="idDocument">Pièce d'identité du représentant *</Label>
              <div className="mt-2">
                <Input
                  id="idDocument"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => updateFormData('idDocument', e.target.files?.[0] || null)}
                  className={errors.idDocument ? "border-red-500" : ""}
                />
                <p className="text-sm text-gray-500 mt-1">
                  CNI ou passeport. Format: PDF, JPG, PNG. Max 5MB.
                </p>
              </div>
              {errors.idDocument && <p className="text-red-500 text-sm mt-1">{errors.idDocument}</p>}
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <Shield className="h-5 w-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-yellow-900">Confidentialité des données</h4>
                  <p className="text-yellow-700 text-sm mt-1">
                    Vos documents sont stockés de manière sécurisée et ne sont utilisés que pour la vérification
                    de votre agence. Ils ne seront jamais partagés avec des tiers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="email">Email du compte *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => updateFormData('email', e.target.value)}
                placeholder="admin@agence.ma"
                className={errors.email ? "border-red-500" : ""}
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="password">Mot de passe *</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => updateFormData('password', e.target.value)}
                  placeholder="Min 8 caractères"
                  className={errors.password ? "border-red-500" : ""}
                />
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>

              <div>
                <Label htmlFor="confirmPassword">Confirmer le mot de passe *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                  placeholder="Répéter le mot de passe"
                  className={errors.confirmPassword ? "border-red-500" : ""}
                />
                {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="acceptTerms"
                  checked={formData.acceptTerms}
                  onCheckedChange={(checked) => updateFormData('acceptTerms', checked)}
                  className={errors.acceptTerms ? "border-red-500" : "mt-1"}
                />
                <div>
                  <Label htmlFor="acceptTerms" className="text-sm">
                    J'accepte les <a href="/terms" className="text-blue-600 hover:underline">conditions d'utilisation</a> et la
                    <a href="/privacy" className="text-blue-600 hover:underline"> politique de confidentialité</a> *
                  </Label>
                  {errors.acceptTerms && <p className="text-red-500 text-sm mt-1">{errors.acceptTerms}</p>}
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Checkbox
                  id="allowDataProcessing"
                  checked={formData.allowDataProcessing}
                  onCheckedChange={(checked) => updateFormData('allowDataProcessing', checked)}
                  className="mt-1"
                />
                <div>
                  <Label htmlFor="allowDataProcessing" className="text-sm">
                    J'autorise le traitement de mes données à des fins de vérification et de communication
                  </Label>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-green-900">Prochaines étapes</h4>
                  <ul className="text-green-700 text-sm mt-1 space-y-1">
                    <li>• Création de votre compte agence</li>
                    <li>• Envoi des documents pour vérification</li>
 <li>• Confirmation par email dans les 24-48h</li>
                    <li>• Accès à votre tableau de bord</li>
                    <li>• Possibilité d'ajouter vos véhicules</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Inscrivez votre agence sur Linki
          </h1>
          <p className="text-gray-600">
            Rejoignez la marketplace B2B leader pour les agences de location au Maroc
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isCompleted = currentStep > step.id
              const isCurrent = currentStep === step.id

              return (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isCompleted ? 'bg-green-600 text-white' :
                      isCurrent ? 'bg-blue-600 text-white' :
                      'bg-gray-200 text-gray-500'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="h-6 w-6" />
                      ) : (
                        <Icon className="h-6 w-6" />
                      )}
                    </div>
                    <span className={`text-sm mt-2 ${
                      isCurrent ? 'text-blue-600 font-semibold' :
                      isCompleted ? 'text-green-600' :
                      'text-gray-500'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-1 mx-4 ${
                      currentStep > step.id ? 'bg-green-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {steps[currentStep - 1]?.title}
            </CardTitle>
            <CardDescription>
              Étape {currentStep} sur {steps.length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {renderStepContent()}

              {errors.submit && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-700">{errors.submit}</p>
                </div>
              )}

              <div className="flex justify-between pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                >
                  Précédent
                </Button>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="min-w-[120px]"
                >
                  {isLoading ? (
                    "Traitement..."
                  ) : currentStep === steps.length ? (
                    "Terminer l'inscription"
                  ) : (
                    "Suivant"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <p className="text-gray-600">
            Vous avez déjà un compte ?{" "}
            <a href="/auth/login" className="text-blue-600 hover:underline">
              Connectez-vous
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}