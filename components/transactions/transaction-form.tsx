"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DataManager, type Item, type Vendor, type Garment } from "@/lib/data"
import { useAuth } from "@/lib/auth"

interface TransactionFormData {
  type: "inbound" | "outbound"
  itemId: string
  quantity: number
  vendorId: string
  garmentId: string
  reference: string
  notes: string
}

interface TransactionFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: TransactionFormData) => void
  type: "inbound" | "outbound"
}

export function TransactionForm({ isOpen, onClose, onSubmit, type }: TransactionFormProps) {
  const { user } = useAuth()
  const [items, setItems] = useState<Item[]>([])
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [garments, setGarments] = useState<Garment[]>([])
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [formData, setFormData] = useState<TransactionFormData>({
    type,
    itemId: "",
    quantity: 0,
    vendorId: "",
    garmentId: "",
    reference: "",
    notes: "",
  })

  useEffect(() => {
    setItems(DataManager.getItems())
    setVendors(DataManager.getVendors())
    setGarments(DataManager.getGarments())
  }, [])

  useEffect(() => {
    setFormData((prev) => ({ ...prev, type }))
  }, [type])

  const handleItemChange = (itemId: string) => {
    const item = items.find((i) => i.id === itemId)
    setSelectedItem(item || null)
    setFormData((prev) => ({
      ...prev,
      itemId,
      vendorId: type === "inbound" ? item?.vendorId || "" : "",
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (type === "outbound" && selectedItem && formData.quantity > selectedItem.currentStock) {
      alert(`Insufficient stock! Available: ${selectedItem.currentStock} ${selectedItem.unit}`)
      return
    }

    onSubmit({
      ...formData,
      createdBy: user?.username || "",
    } as any)

    // Reset form
    setFormData({
      type,
      itemId: "",
      quantity: 0,
      vendorId: "",
      garmentId: "",
      reference: "",
      notes: "",
    })
    setSelectedItem(null)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{type === "inbound" ? "Add Inbound Transaction" : "Add Outbound Transaction"}</DialogTitle>
          <DialogDescription>
            {type === "inbound"
              ? "Record incoming inventory from suppliers"
              : "Record outgoing inventory for garment factories"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="itemId">Item</Label>
            <Select value={formData.itemId} onValueChange={handleItemChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select an item" />
              </SelectTrigger>
              <SelectContent>
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.code} - {item.name} (Stock: {item.currentStock} {item.unit})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedItem && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                Current Stock:{" "}
                <span className="font-medium">
                  {selectedItem.currentStock} {selectedItem.unit}
                </span>
                {type === "outbound" && (
                  <span className="ml-4 text-red-600">
                    Max Available: {selectedItem.currentStock} {selectedItem.unit}
                  </span>
                )}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={type === "outbound" ? selectedItem?.currentStock : undefined}
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
              required
            />
          </div>

          {type === "inbound" && (
            <div className="space-y-2">
              <Label htmlFor="vendorId">Vendor</Label>
              <Select
                value={formData.vendorId}
                onValueChange={(value) => setFormData({ ...formData, vendorId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a vendor" />
                </SelectTrigger>
                <SelectContent>
                  {vendors.map((vendor) => (
                    <SelectItem key={vendor.id} value={vendor.id}>
                      {vendor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {type === "outbound" && (
            <div className="space-y-2">
              <Label htmlFor="garmentId">Garment Factory</Label>
              <Select
                value={formData.garmentId}
                onValueChange={(value) => setFormData({ ...formData, garmentId: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a garment factory" />
                </SelectTrigger>
                <SelectContent>
                  {garments.map((garment) => (
                    <SelectItem key={garment.id} value={garment.id}>
                      {garment.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="reference">Reference Number</Label>
            <Input
              id="reference"
              value={formData.reference}
              onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
              placeholder="Enter reference number manually"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional notes (optional)"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Create Transaction</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
