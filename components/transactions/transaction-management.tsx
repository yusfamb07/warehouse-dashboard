"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, TrendingUp, TrendingDown, Trash2, Filter } from "lucide-react"
import { DataManager, type Transaction } from "@/lib/data"
import { useAuth, hasPermission } from "@/lib/auth"
import { TransactionForm } from "./transaction-form"

export function TransactionManagement() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState<"all" | "inbound" | "outbound">("all")
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formType, setFormType] = useState<"inbound" | "outbound">("inbound")

  const canEdit = user && hasPermission(user.role, "staff")
  const canDelete = user && hasPermission(user.role, "admin")

  useEffect(() => {
    setTransactions(DataManager.getTransactions())
  }, [])

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (transaction.vendorName && transaction.vendorName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (transaction.garmentName && transaction.garmentName.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesType = typeFilter === "all" || transaction.type === typeFilter

    return matchesSearch && matchesType
  })

  const handleCreateTransaction = (data: any) => {
    DataManager.createTransaction(data)
    setTransactions(DataManager.getTransactions())
    setIsFormOpen(false)
  }

  const handleDeleteTransaction = (id: string) => {
    if (confirm("Are you sure you want to delete this transaction? This will reverse the stock changes.")) {
      DataManager.deleteTransaction(id)
      setTransactions(DataManager.getTransactions())
    }
  }

  const openForm = (type: "inbound" | "outbound") => {
    setFormType(type)
    setIsFormOpen(true)
  }

  const inboundCount = transactions.filter((t) => t.type === "inbound").length
  const outboundCount = transactions.filter((t) => t.type === "outbound").length

  const todayTransactions = transactions.filter((t) => {
    const today = new Date()
    const transactionDate = new Date(t.createdAt)
    return transactionDate.toDateString() === today.toDateString()
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Transaction Management</h2>
          <p className="text-muted-foreground">Track inbound and outbound inventory movements</p>
        </div>
        {canEdit && (
          <div className="flex space-x-2">
            <Button onClick={() => openForm("inbound")} className="bg-green-600 hover:bg-green-700">
              <TrendingUp className="mr-2 h-4 w-4" />
              Inbound
            </Button>
            <Button onClick={() => openForm("outbound")} className="bg-red-600 hover:bg-red-700">
              <TrendingDown className="mr-2 h-4 w-4" />
              Outbound
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inbound</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{inboundCount}</div>
            <p className="text-xs text-muted-foreground">transactions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outbound</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{outboundCount}</div>
            <p className="text-xs text-muted-foreground">transactions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Movement</CardTitle>
            <Filter className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{inboundCount - outboundCount}</div>
            <p className="text-xs text-muted-foreground">difference</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Transactions</CardTitle>
            <Plus className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{todayTransactions.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={typeFilter} onValueChange={(value: any) => setTypeFilter(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="inbound">Inbound Only</SelectItem>
                <SelectItem value="outbound">Outbound Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Vendor/Garment</TableHead>
                <TableHead>Created By</TableHead>
                {canDelete && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{transaction.createdAt.toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        transaction.type === "inbound" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }
                    >
                      {transaction.type === "inbound" ? (
                        <>
                          <TrendingUp className="mr-1 h-3 w-3" /> Inbound
                        </>
                      ) : (
                        <>
                          <TrendingDown className="mr-1 h-3 w-3" /> Outbound
                        </>
                      )}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{transaction.reference}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{transaction.itemName}</TableCell>
                  <TableCell>{transaction.quantity.toLocaleString()}</TableCell>
                  <TableCell>{transaction.vendorName || transaction.garmentName || "-"}</TableCell>
                  <TableCell>{transaction.createdBy}</TableCell>
                  {canDelete && (
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteTransaction(transaction.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <TransactionForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleCreateTransaction}
        type={formType}
      />
    </div>
  )
}
