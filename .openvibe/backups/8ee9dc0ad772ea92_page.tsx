import DashboardPage from "../../dashboard/page"

interface LocalizedDashboardPageProps {
  params: Promise<{ locale: string }>
}

export default async function LocalizedDashboardPage({ params }: LocalizedDashboardPageProps) {
  return <DashboardPage params={params} />
}
