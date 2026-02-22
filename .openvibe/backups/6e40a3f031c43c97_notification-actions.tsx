"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, Check, Trash2 } from "lucide-react"

export function NotificationActions() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const markAllAsRead = async () => {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        await supabase.from("notifications").update({ is_read: true }).eq("agency_id", user.id).eq("is_read", false)
        router.refresh()
      }
    } catch (error) {
      console.error("Error marking notifications as read:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const deleteAllRead = async () => {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        await supabase.from("notifications").delete().eq("agency_id", user.id).eq("is_read", true)
        router.refresh()
      }
    } catch (error) {
      console.error("Error deleting notifications:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={isLoading}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={markAllAsRead} disabled={isLoading}>
          <Check className="h-4 w-4 mr-2" />
          Mark All as Read
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={deleteAllRead} disabled={isLoading} className="text-red-600">
          <Trash2 className="h-4 w-4 mr-2" />
          Delete All Read
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
