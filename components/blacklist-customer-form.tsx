"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Ban, AlertTriangle } from "lucide-react"

interface BlacklistCustomerFormProps {
  customerId: string
}

export function BlacklistCustomerForm({ customerId }: BlacklistCustomerFormProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleBlacklist = async () => {
    if (!reason.trim()) {
      setError("Please provide a reason for blacklisting this customer")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      const { error: updateError } = await supabase
        .from("customers")
        .update({
          is_blacklisted: true,
          blacklist_reason: reason.trim(),
        })
        .eq("id", customerId)

      if (updateError) throw updateError

      setIsOpen(false)
      router.refresh()
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="text-red-600 hover:text-red-700 bg-transparent">
          <Ban className="h-4 w-4 mr-2" />
          Blacklist Customer
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Blacklist Customer
          </DialogTitle>
          <DialogDescription>
            This action will prevent the customer from making future rentals. Please provide a reason for blacklisting
            this customer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="reason">Reason for Blacklisting</Label>
            <Textarea
              id="reason"
              placeholder="e.g., Damaged vehicle, Late returns, Payment issues..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-2"
            />
          </div>

          {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</div>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleBlacklist} disabled={isLoading}>
            {isLoading ? "Blacklisting..." : "Blacklist Customer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
