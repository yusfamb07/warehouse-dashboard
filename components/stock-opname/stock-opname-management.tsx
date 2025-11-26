"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Search, CheckCircle, XCircle, Clock, TrendingUp, TrendingDown, Trash2 } from "lucide-react"
import { DataManager, type StockOpname } from "@/lib/data"
import { useAuth, hasPermission } from "@/lib/auth"
import { StockOpnameForm } from "./stock-opname-form"

export function StockOpnameManagement() {
  const { user } = useAuth()
  const [stockOpnames, setStockOpnames] = useState<StockOpname[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all")
  const [isFormOpen, setIsFormOpen] = useState(false)

  const canCreate = user && hasPermission(user.role, "staff")
  const canApprove = user && hasPermission(user.role, "admin")
  const canDelete = user && hasPermission(user.role, "admin")

  useEffect(() => {
    setStockOpnames(DataManager.getStockOpnames())
  }, [])

  const filteredStockOpnames = stockOpnames.filter((opname) => {
    const matchesSearch =
      opname.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opname.createdBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opname.notes.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || opname.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleCreateStockOpname = (data: any) => {
    DataManager.createStockOpname(data)
    setStockOpnames(DataManager.getStockOpnames())
    setIsFormOpen(false)
  }

  const handleApprove = (id: string) => {
    if (confirm("Are you sure you want to approve this stock opname? This will update the system stock.")) {
      DataManager.approveStockOpname(id, user?.username || "")
      setStockOpnames(DataManager.getStockOpnames())
    }
  }

  const handleReject = (id: string) => {
    if (confirm("Are you sure you want to reject this stock opname?")) {
      DataManager.rejectStockOpname(id, user?.username || "")
      setStockOpnames(DataManager.getStockOpnames())
    }
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this stock opname record?")) {
      DataManager.deleteStockOpname(id)
      setStockOpnames(DataManager.getStockOpnames())
    }
  }

  // Calculate summary statistics
  const pendingCount = stockOpnames.filter((so) => so.status === "pending").length
  const approvedCount = stockOpnames.filter((so) => so.status === "approved").length
  const totalDifference = stockOpnames
    .filter((so) => so.status === "approved")
    .reduce((sum, so) => sum + Math.abs(so.difference), 0)

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="mr-1 h-3 w-3" /> Pending
          </Badge>
        )
      case "approved":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="mr-1 h-3 w-3" /> Approved
          </Badge>
        )
      case "rejected":
        return (
          <Badge className="bg-red-100 text-red-800">
            <XCircle className="mr-1 h-3 w-3" /> Rejected
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getDifferenceBadge = (difference: number) => {
    if (difference === 0) {
      return <Badge className="bg-gray-100 text-gray-800">No Change</Badge>
    } else if (difference > 0) {
      return (
        <Badge className="bg-green-100 text-green-800">
          <TrendingUp className="mr-1 h-3 w-3" /> +{difference}
        </Badge>
      )
    } else {
      return (
        <Badge className="bg-red-100 text-red-800">
          <TrendingDown className="mr-1 h-3 w-3" /> {difference}
        </Badge>
      )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Stock Opname Management</h2>
          <p className="text-muted-foreground">Physical stock counting and reconciliation</p>
        </div>
        {canCreate && (
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Stock Count
          </Button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved This Month</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{approvedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Adjustments</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{totalDifference}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accuracy Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stockOpnames.length > 0
                ? Math.round((stockOpnames.filter((so) => so.difference === 0).length / stockOpnames.length) * 100)
                : 0}
              %
            </div>
          </CardContent>
        </Card>
      </div>

      {pendingCount > 0 && canApprove && (
        <Alert>
          <Clock className="h-4 w-4" />
          <AlertDescription>
            You have <strong>{pendingCount}</strong> stock opname record(s) pending approval.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search stock opnames..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>System Stock</TableHead>
                <TableHead>Physical Count</TableHead>
                <TableHead>Difference</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Notes</TableHead>
                {(canApprove || canDelete) && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStockOpnames.map((opname) => (
                <TableRow key={opname.id}>
                  <TableCell>{opname.createdAt.toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">{opname.itemName}</TableCell>
                  <TableCell>{opname.systemStock.toLocaleString()}</TableCell>
                  <TableCell>{opname.physicalStock.toLocaleString()}</TableCell>
                  <TableCell>{getDifferenceBadge(opname.difference)}</TableCell>
                  <TableCell>{getStatusBadge(opname.status)}</TableCell>
                  <TableCell>{opname.createdBy}</TableCell>
                  <TableCell className="max-w-xs truncate" title={opname.notes}>
                    {opname.notes || "-"}
                  </TableCell>
                  {(canApprove || canDelete) && (
                    <TableCell>
                      <div className="flex space-x-2">
                        {canApprove && opname.status === "pending" && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleApprove(opname.id)}
                              className="text-green-600 hover:text-green-700"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleReject(opname.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        {canDelete && (
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(opname.id)}>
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

      <StockOpnameForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSubmit={handleCreateStockOpname} />
    </div>
  )
}
