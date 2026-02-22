"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Star, ArrowRight, Building, FileText, TrendingUp, Rocket, Menu, X } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useState } from "react"

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Navigation */}
      <nav className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
            <Image src="/logo.png" alt="Linki" width={40} height={40} className="rounded" />
            <span className="text-xl font-bold text-slate-900">Linki</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex items-center space-x-6">
              <Link href="#" className="text-slate-600 hover:text-slate-900">
                Nos Services
              </Link>
              <Link href="#" className="text-slate-600 hover:text-slate-900">
                Tarifs Agences
              </Link>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <Link href="/auth/login">
              <Button variant="outline" size="sm">
                Se Connecter
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm">Créer Votre Agence</Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button variant="ghost" size="sm" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="container mx-auto px-4 py-4 space-y-4">
              <Link href="#" className="block text-slate-600 hover:text-slate-900">
                Nos Services
              </Link>
              <Link href="#" className="block text-slate-600 hover:text-slate-900">
                Tarifs Agences
              </Link>
              <div className="flex flex-col space-y-2 pt-4 border-t">
                <Link href="/auth/login">
                  <Button variant="outline" size="sm" className="w-full bg-transparent">
                    Se Connecter
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="sm" className="w-full">
                    Créer Votre Agence
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Développez Votre Entreprise de Location avec <span className="text-blue-600">Linki</span>
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
            Devenez notre partenaire pour élargir votre portée, simplifier les réservations et augmenter vos revenus.
            L'inscription et la publication de vos véhicules sont gratuites!
          </p>
          <Button size="lg" className="text-lg px-8 py-3">
            Créer votre compte agence gratuitement
          </Button>
        </div>
      </section>

      {/* Partner Fleet Examples */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Exemples de Flottes Partenaires</h2>
            <p className="text-slate-600">
              Découvrez le type de véhicules que nos agences locales et partenaires au sein de notre réseau B2B.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="overflow-hidden">
              <div className="bg-blue-500 text-white p-6 text-center">
                <Badge className="mb-2 bg-white/20">SUV</Badge>
                <h3 className="text-2xl font-bold">Tesla Model 3</h3>
              </div>
              <CardContent className="p-6">
                <div className="space-y-2 text-sm text-slate-600 mb-4">
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Climatisation, Moteur
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Électrique
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Automatique
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />5 Places
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-green-600">750 DH</span>
                    <span className="text-slate-500">/Journée</span>
                  </div>
                  <Button size="sm">Réserver</Button>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <div className="bg-green-500 text-white p-6 text-center">
                <Badge className="mb-2 bg-white/20">SUV</Badge>
                <h3 className="text-2xl font-bold">Range Rover</h3>
              </div>
              <CardContent className="p-6">
                <div className="space-y-2 text-sm text-slate-600 mb-4">
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Navigation, Moteur
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Diesel
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Automatique
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />5 Places
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-green-600">1100 DH</span>
                    <span className="text-slate-500">/Journée</span>
                  </div>
                  <Button size="sm">Réserver</Button>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <div className="bg-yellow-500 text-white p-6 text-center">
                <Badge className="mb-2 bg-white/20">Berline 4 Sedan</Badge>
                <h3 className="text-2xl font-bold">Renault Clio</h3>
              </div>
              <CardContent className="p-6">
                <div className="space-y-2 text-sm text-slate-600 mb-4">
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Climat, Moteur
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Essence
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Manuelle
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />5 Places
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-green-600">300 DH</span>
                    <span className="text-slate-500">/Journée</span>
                  </div>
                  <Button size="sm">Réserver</Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" size="lg">
              Inscrire votre agence pour commencer
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Comment Ça Marche Pour les Agences</h2>
            <p className="text-slate-600">
              Rejoindre notre réseau B2B est simple et rapide. Suivez ces étapes pour commencer.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Card className="text-center">
              <CardContent className="p-6">
                <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Building className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">1. Inscrivez Votre Agence</h3>
                <p className="text-slate-600 text-sm">
                  Inscrivez-vous avec votre agence de location. Créez un compte professionnel et configurez votre profil
                  en quelques minutes seulement.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">2. Listez Votre Flotte</h3>
                <p className="text-slate-600 text-sm">
                  Ajoutez vos véhicules disponibles avec des photos détaillées, spécifications et tarifs. Notre
                  plateforme facilite la gestion complète.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">3. Acceptez les Demandes</h3>
                <p className="text-slate-600 text-sm">
                  Recevez des demandes de réservation de nos clients et gérez vos locations directement depuis votre
                  tableau de bord.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Rocket className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">4. Développez Votre Activité</h3>
                <p className="text-slate-600 text-sm">
                  Augmentez votre chiffre d'affaires grâce à notre réseau de clients et nos outils d'analyse pour
                  optimiser vos opérations.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Choisissez le Plan qui Vous Convient</h2>
            <p className="text-slate-600">
              Des tarifs simples et transparents pour aider votre entreprise à se développer.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <Card className="relative">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Gratuit</CardTitle>
                <div className="text-4xl font-bold text-slate-900">
                  0 DHS<span className="text-lg font-normal text-slate-500">/mois</span>
                </div>
                <CardDescription>Idéal pour commencer votre activité</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Listez vos voitures</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Non visible pour les autres agences</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Pas d'accès à la liste noire des clients</span>
                </div>
                <Button variant="outline" className="w-full mt-6 bg-transparent">
                  Commencer Gratuitement
                </Button>
              </CardContent>
            </Card>

            {/* Pro Plan */}
            <Card className="relative border-blue-500 border-2">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-blue-500">Le Plus Populaire</Badge>
              </div>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Pro</CardTitle>
                <div className="text-4xl font-bold text-slate-900">
                  579 DHS<span className="text-lg font-normal text-slate-500">/mois</span>
                </div>
                <CardDescription>Pour les agences en croissance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Partage de votre flotte</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Accès à la liste noire des clients</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Accès à la flotte des partenaires</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Support prioritaire</span>
                </div>
                <Button className="w-full mt-6">Choisir Pro</Button>
              </CardContent>
            </Card>

            {/* Pro Plus Plan */}
            <Card className="relative">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Pro Plus</CardTitle>
                <div className="text-4xl font-bold text-slate-900">
                  1125 DHS<span className="text-lg font-normal text-slate-500">/mois</span>
                </div>
                <CardDescription>Pour les grandes entreprises</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Tous les avantages de pro</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Site web personnalisé pour votre agence</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Développement de votre marque en ligne</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span>Support dédié</span>
                </div>
                <Button variant="outline" className="w-full mt-6 bg-transparent">
                  Choisir Pro Plus
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Ce Que Disent Nos Agences Partenaires</h2>
            <p className="text-slate-600">
              Découvrez comment Linki aide les agences de location comme la vôtre à se développer.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mr-4">
                    <span className="font-bold text-slate-700">AA</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Agence A</h4>
                    <p className="text-sm text-slate-500">Rabat • Rent a Car Express</p>
                  </div>
                </div>
                <p className="text-slate-600 mb-4">
                  "La collaboration avec l'équipe Linki a été très bénéfique pour notre agence. Nous avons pu élargir
                  notre clientèle et améliorer nos services grâce à leur plateforme."
                </p>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mr-4">
                    <span className="font-bold text-slate-700">LB</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Loubna B.</h4>
                    <p className="text-sm text-slate-500">Casablanca • Premium Rentals</p>
                  </div>
                </div>
                <p className="text-slate-600 mb-4">
                  "Grâce à la plateforme de Linki, notre chiffre d'affaires a augmenté de 40%. La gestion des
                  réservations est devenue beaucoup plus simple."
                </p>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mr-4">
                    <span className="font-bold text-slate-700">YB</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Youssef B.</h4>
                    <p className="text-sm text-slate-500">Marrakech • Desert Wheels</p>
                  </div>
                </div>
                <p className="text-slate-600 mb-4">
                  "L'aide à la digitalisation que notre agence a reçue nous a permis de moderniser nos processus
                  clients. C'est un partenaire de confiance."
                </p>
                <div className="flex text-yellow-400">
                  {[...Array(4)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                  <Star className="h-4 w-4 text-slate-300" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4 bg-blue-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Prêt à Développer Votre Activité ?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Rejoignez la solution B2B leader pour les agences de location de voitures au Maroc.
          </p>
          <Button size="lg" variant="secondary" className="text-lg px-8 py-3">
            Rejoindre Notre Réseau
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-200 text-slate-900 py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            {/* Company Info & Social */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Image src="/logo.png" alt="Linki" width={32} height={32} className="rounded" />
                <span className="text-xl font-bold">Linki</span>
              </div>
              <p className="text-slate-600 text-sm">
                La plateforme B2B leader pour les agences de location de voitures au Maroc.
              </p>
              <div className="flex space-x-4">
                <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                  </svg>
                </Link>
                <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.564v11.452zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </Link>
                <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Navigation */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Navigation</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Accueil
                  </Link>
                </li>
                <li>
                  <Link href="/rentals" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Location de Voitures
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Nos Services
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Tarifs Agences
                  </Link>
                </li>
              </ul>
            </div>

            {/* Users */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Utilisateurs</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/auth/login" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Se Connecter
                  </Link>
                </li>
                <li>
                  <Link href="/auth/register" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Créer Votre Agence
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Centre d'Aide
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Nous Contacter
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Légal</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                    À Propos
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Conditions d'Utilisation
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Politique de Confidentialité
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Mentions Légales
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="border-t border-slate-300 mt-12 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-slate-600 text-sm">© 2024 Linki. Tous droits réservés.</p>
              <div className="flex items-center space-x-6 mt-4 md:mt-0">
                <span className="text-slate-600 text-sm">Disponible 24/7</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-slate-600 text-sm">Service Client Actif</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
