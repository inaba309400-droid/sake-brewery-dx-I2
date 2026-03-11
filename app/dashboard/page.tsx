"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { BreweryCard } from "@/components/brewery-card"
import { BreweryFilter } from "@/components/brewery-filter"
import { breweries } from "@/lib/brewery-data"

export default function DashboardPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")

  // If user is not admin, filter to only their brewery
  const userBreweries = user?.role === "admin" ? breweries : breweries.filter((b) => b.id === user?.breweryId)

  const filteredBreweries = userBreweries.filter((brewery) => {
    const matchesStatus = selectedStatus === "all" || brewery.status === selectedStatus
    const matchesSearch = brewery.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  const handleBreweryClick = (id: string) => {
    router.push(`/brewery/${id}`)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="px-6 py-8">
          <h1 className="text-3xl font-bold text-foreground">ダッシュボード</h1>
          <p className="mt-2 text-muted-foreground">
            {user?.role === "admin" ? "全酒蔵のリアルタイム環境監視" : `${user?.breweryName}の環境監視`}
          </p>
        </div>
      </header>

      {/* Stats Bar */}
      {user?.role === "admin" && (
        <div className="border-b border-border bg-card">
          <div className="px-6 py-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg bg-background p-3">
                <p className="text-xs font-medium uppercase text-muted-foreground">合計</p>
                <p className="mt-1 text-2xl font-bold text-foreground">{breweries.length}</p>
              </div>
              <div className="rounded-lg bg-background p-3">
                <p className="text-xs font-medium uppercase text-muted-foreground">正常</p>
                <p className="mt-1 text-2xl font-bold text-chart-2">
                  {breweries.filter((b) => b.status === "normal").length}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3">
                <p className="text-xs font-medium uppercase text-muted-foreground">警告</p>
                <p className="mt-1 text-2xl font-bold text-chart-4">
                  {breweries.filter((b) => b.status === "warning").length}
                </p>
              </div>
              <div className="rounded-lg bg-background p-3">
                <p className="text-xs font-medium uppercase text-muted-foreground">異常</p>
                <p className="mt-1 text-2xl font-bold text-destructive">
                  {breweries.filter((b) => b.status === "critical").length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      {user?.role === "admin" && (
        <div className="border-b border-border bg-card">
          <div className="px-6 py-4">
            <BreweryFilter
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="p-6">
        {filteredBreweries.length === 0 ? (
          <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-border">
            <p className="text-muted-foreground">該当する酒蔵が見つかりません</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredBreweries.map((brewery) => (
              <button
                key={brewery.id}
                onClick={() => handleBreweryClick(brewery.id)}
                className="text-left transition-transform hover:scale-[1.02]"
              >
                <BreweryCard brewery={brewery} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
