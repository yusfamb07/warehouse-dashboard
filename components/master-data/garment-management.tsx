"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Search } from "lucide-react"
import { DataManager, type Garment } from "@/lib/data"
import { useAuth, hasPermission } from "@/lib/auth"

interface GarmentFormData {
  code: string
  name: string
  address: string
  phone: string
  email: string
  contactPerson: string
}

export function GarmentManagement() {
  const { user } = useAuth()
  const [garments, setGarments] = useState<Garment[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingGarment, setEditingGarment] = useState<Garment | null>(null)
  const [formData, setFormData] = useState<GarmentFormData>({
    code: "",
    name: "",
    address: "",
    phone: "",
    email: "",
    contactPerson: "",
  })

  const canEdit = user && hasPermission(user.role, "staff")
  const canDelete = user && hasPermission(user.role, "admin")

  useEffect(() => {
    setGarments(DataManager.getGarments())
  }, [])

  const filteredGarments = garments.filter(
    (garment) =>
      garment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      garment.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      garment.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const resetForm = () => {
    setFormData({
      code: "",
      name: "",
      address: "",
      phone: "",
      email: "",
      contactPerson: "",
    })
    setEditingGarment(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingGarment) {
      const updated = DataManager.updateGarment(editingGarment.id, formData)
      if (updated) {
        setGarments(DataManager.getGarments())
      }
    } else {
      const newGarment = DataManager.createGarment(formData)
      setGarments(DataManager.getGarments())
    }

    setIsDialogOpen(false)
    resetForm()
  }

  const handleEdit = (garment: Garment) => {
    setEditingGarment(garment)
    setFormData({
      code: garment.code,
      name: garment.name,
      address: garment.address,
      phone: garment.phone,
      email: garment.email,
      contactPerson: garment.contactPerson,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this garment factory?")) {
      DataManager.deleteGarment(id)
      setGarments(DataManager.getGarments())
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Garment Management</h2>
          <p className="text-muted-foreground">Manage your garment factory partners</p>
        </div>
        {canEdit && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Add Garment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>{editingGarment ? "Edit Garment Factory" : "Add New Garment Factory"}</DialogTitle>
                <DialogDescription>
                  {editingGarment ? "Update garment factory information" : "Enter garment factory details"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="code">Garment Code</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Garment Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person</Label>
                  <Input
                    id="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    required
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">{editingGarment ? "Update" : "Create"} Garment</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search garment factories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Contact Person</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Address</TableHead>
                {(canEdit || canDelete) && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGarments.map((garment) => (
                <TableRow key={garment.id}>
                  <TableCell>
                    <Badge variant="outline">{garment.code}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{garment.name}</TableCell>
                  <TableCell>{garment.contactPerson}</TableCell>
                  <TableCell>{garment.phone}</TableCell>
                  <TableCell>{garment.email}</TableCell>
                  <TableCell>{garment.address}</TableCell>
                  {(canEdit || canDelete) && (
                    <TableCell>
                      <div className="flex space-x-2">
                        {canEdit && (
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(garment)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {canDelete && (
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(garment.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
