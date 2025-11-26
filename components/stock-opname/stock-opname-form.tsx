"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DataManager, type Item } from "@/lib/data"
import { useAuth } from "@/lib/auth"
import { AlertTriangle, Info } from "lucide-react"

interface StockOpnameFormData {
  itemId: string
  physicalStock: number
  notes: string
}

interface StockOpnameFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: StockOpnameFormData & { systemStock: number; createdBy: string }) => void
}

export function StockOpnameForm({ isOpen, onClose, onSubmit }: StockOpnameFormProps) {
  const { user } = useAuth()
  const [items, setItems] = useState<Item[]>([])
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [formData, setFormData] = useState<StockOpnameFormData>({
    itemId: "",
    physicalStock: 0,
    notes: "",
  })

  useEffect(() => {
    setItems(DataManager.getItems())
  }, [])

  const handleItemChange = (itemId: string) => {
    const item = items.find((i) => i.id === itemId)
    setSelectedItem(item || null)
    setFormData((prev) => ({
      ...prev,
      itemId,
      physicalStock: item?.currentStock || 0,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedItem) return

    onSubmit({
      ...formData,
      systemStock: selectedItem.currentStock,
      createdBy: user?.username || "",
    })

    // Reset form
    setFormData({
      itemId: "",
      physicalStock: 0,
      notes: "",
    })
    setSelectedItem(null)
  }

  const difference = selectedItem ? formData.physicalStock - selectedItem.currentStock : 0
  const hasDifference = difference !== 0

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create Stock Opname</DialogTitle>
          <DialogDescription>Record physical stock count and compare with system records</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="itemId">Item</Label>
            <Select value={formData.itemId} onValueChange={handleItemChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select an item to count" />
              </SelectTrigger>
              <SelectContent>
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.code} - {item.name} (System: {item.currentStock} {item.unit})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedItem && (
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">System Stock</h4>
                <p className="text-2xl font-bold text-blue-700">
                  {selectedItem.currentStock} {selectedItem.unit}
                </p>
                <p className="text-sm text-blue-600 mt-1">Current system record</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Physical Count</h4>
                <div className="space-y-2">
                  <Input
                    type="number"
                    min="0"
                    value={formData.physicalStock}
                    onChange={(e) => setFormData({ ...formData, physicalStock: Number(e.target.value) })}
                    className="text-xl font-bold"
                    placeholder="Enter count"
                    required
                  />
                  <p className="text-sm text-gray-600">Actual counted stock</p>
                </div>
              </div>
            </div>
          )}

          {selectedItem && hasDifference && (
            <Alert className={difference > 0 ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
              <AlertTriangle className={`h-4 w-4 ${difference > 0 ? "text-green-600" : "text-red-600"}`} />
              <AlertDescription className={difference > 0 ? "text-green-800" : "text-red-800"}>
                <strong>Stock Difference Detected:</strong> {difference > 0 ? "+" : ""}
                {difference} {selectedItem.unit}
                <br />
                {difference > 0
                  ? "Physical stock is higher than system record (surplus)"
                  : "Physical stock is lower than system record (shortage)"}
              </AlertDescription>
            </Alert>
          )}

          {selectedItem && !hasDifference && formData.physicalStock > 0 && (
            <Alert className="border-green-200 bg-green-50">
              <Info className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>Stock Match:</strong> Physical count matches system record exactly.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add notes about the stock count (required if there's a difference)"
              rows={3}
              required={hasDifference}
            />
            {hasDifference && (
              <p className="text-sm text-muted-foreground">Please explain the reason for the stock difference</p>
            )}
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedItem}>
              Create Stock Opname
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
