// Mock data and data management utilities
export interface Vendor {
  id: string
  code: string
  name: string
  address: string
  phone: string
  email: string
  contactPerson: string
  createdAt: Date
  updatedAt: Date
}

export interface Garment {
  id: string
  code: string
  name: string
  address: string
  phone: string
  email: string
  contactPerson: string
  createdAt: Date
  updatedAt: Date
}

export interface Item {
  id: string
  code: string
  name: string
  description: string
  category: string
  jenisBarang: string
  warna: string
  ukuran: string
  jumlah: number
  satuan: string
  unit: string
  minStock: number
  maxStock: number
  currentStock: number
  price: number
  vendorId: string
  vendorName: string
  createdAt: Date
  updatedAt: Date
}

export interface Transaction {
  id: string
  type: "inbound" | "outbound"
  itemId: string
  itemName: string
  quantity: number
  vendorId?: string
  vendorName?: string
  garmentId?: string
  garmentName?: string
  reference: string
  notes: string
  createdAt: Date
  createdBy: string
}

export interface StockOpname {
  id: string
  itemId: string
  itemName: string
  systemStock: number
  physicalStock: number
  difference: number
  notes: string
  status: "pending" | "approved" | "rejected"
  createdAt: Date
  createdBy: string
  approvedAt?: Date
  approvedBy?: string
}

// Mock data
export const mockVendors: Vendor[] = [
  {
    id: "1",
    code: "VND001",
    name: "PT. Garment Supplier",
    address: "Jl. Industri No. 123, Jakarta",
    phone: "+62-21-1234567",
    email: "contact@garment.com",
    contactPerson: "John Doe",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    code: "VND002",
    name: "CV. Textile Indonesia",
    address: "Jl. Raya Bandung No. 456, Bandung",
    phone: "+62-22-7654321",
    email: "info@textile.co.id",
    contactPerson: "Jane Smith",
    createdAt: new Date("2024-01-20"),
    updatedAt: new Date("2024-01-20"),
  },
]

export const mockGarments: Garment[] = [
  {
    id: "1",
    code: "GRM001",
    name: "PT. Fashion House",
    address: "Jl. Mode No. 789, Jakarta",
    phone: "+62-21-9876543",
    email: "contact@fashionhouse.com",
    contactPerson: "Sarah Wilson",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    code: "GRM002",
    name: "CV. Garment Express",
    address: "Jl. Industri Garment No. 321, Surabaya",
    phone: "+62-31-5555666",
    email: "info@garmentexpress.co.id",
    contactPerson: "Michael Chen",
    createdAt: new Date("2024-01-20"),
    updatedAt: new Date("2024-01-20"),
  },
]

export const mockItems: Item[] = [
  {
    id: "1",
    code: "ITM001",
    name: "Cotton T-Shirt",
    description: "Basic cotton t-shirt, various colors",
    category: "Apparel",
    jenisBarang: "Kaos",
    warna: "Putih",
    ukuran: "L",
    jumlah: 150,
    satuan: "pcs",
    unit: "pcs",
    minStock: 50,
    maxStock: 500,
    currentStock: 150,
    price: 25000,
    vendorId: "1",
    vendorName: "PT. Garment Supplier",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    code: "ITM002",
    name: "Denim Jeans",
    description: "Classic blue denim jeans",
    category: "Apparel",
    jenisBarang: "Celana",
    warna: "Biru",
    ukuran: "32",
    jumlah: 75,
    satuan: "pcs",
    unit: "pcs",
    minStock: 30,
    maxStock: 200,
    currentStock: 75,
    price: 85000,
    vendorId: "2",
    vendorName: "CV. Textile Indonesia",
    createdAt: new Date("2024-01-20"),
    updatedAt: new Date("2024-01-20"),
  },
  {
    id: "3",
    code: "ITM003",
    name: "Polo Shirt",
    description: "Cotton polo shirt with collar",
    category: "Apparel",
    jenisBarang: "Kaos Polo",
    warna: "Merah",
    ukuran: "M",
    jumlah: 12,
    satuan: "pcs",
    unit: "pcs",
    minStock: 25,
    maxStock: 300,
    currentStock: 12,
    price: 45000,
    vendorId: "1",
    vendorName: "PT. Garment Supplier",
    createdAt: new Date("2024-01-25"),
    updatedAt: new Date("2024-01-25"),
  },
]

export const mockTransactions: Transaction[] = [
  {
    id: "1",
    type: "inbound",
    itemId: "1",
    itemName: "Cotton T-Shirt",
    quantity: 100,
    vendorId: "1",
    vendorName: "PT. Garment Supplier",
    reference: "PO-2024-001",
    notes: "Initial stock purchase",
    createdAt: new Date("2024-01-15"),
    createdBy: "admin",
  },
  {
    id: "2",
    type: "outbound",
    itemId: "1",
    itemName: "Cotton T-Shirt",
    quantity: 50,
    garmentId: "1",
    garmentName: "PT. Fashion House",
    reference: "SO-2024-001",
    notes: "Sale to garment factory",
    createdAt: new Date("2024-01-20"),
    createdBy: "staff",
  },
]

export const mockStockOpnames: StockOpname[] = [
  {
    id: "1",
    itemId: "1",
    itemName: "Cotton T-Shirt",
    systemStock: 150,
    physicalStock: 148,
    difference: -2,
    notes: "2 pieces found damaged during count",
    status: "approved",
    createdAt: new Date("2024-01-25"),
    createdBy: "staff",
    approvedAt: new Date("2024-01-26"),
    approvedBy: "admin",
  },
  {
    id: "2",
    itemId: "3",
    itemName: "Polo Shirt",
    systemStock: 12,
    physicalStock: 15,
    difference: 3,
    notes: "Found additional stock in storage room B",
    status: "pending",
    createdAt: new Date("2024-01-27"),
    createdBy: "staff",
  },
]

// Data management functions (mock implementations)
export class DataManager {
  static vendors: Vendor[] = [...mockVendors]
  static garments: Garment[] = [...mockGarments]
  static items: Item[] = [...mockItems]
  static transactions: Transaction[] = [...mockTransactions]
  static stockOpnames: StockOpname[] = [...mockStockOpnames]

  // Vendor CRUD operations
  static getVendors(): Vendor[] {
    return this.vendors
  }

  static getVendor(id: string): Vendor | undefined {
    return this.vendors.find((v) => v.id === id)
  }

  static createVendor(vendor: Omit<Vendor, "id" | "createdAt" | "updatedAt">): Vendor {
    const newVendor: Vendor = {
      ...vendor,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.vendors.push(newVendor)
    return newVendor
  }

  static updateVendor(id: string, updates: Partial<Vendor>): Vendor | null {
    const index = this.vendors.findIndex((v) => v.id === id)
    if (index === -1) return null

    this.vendors[index] = {
      ...this.vendors[index],
      ...updates,
      updatedAt: new Date(),
    }
    return this.vendors[index]
  }

  static deleteVendor(id: string): boolean {
    const index = this.vendors.findIndex((v) => v.id === id)
    if (index === -1) return false

    this.vendors.splice(index, 1)
    return true
  }

  // Garment CRUD operations
  static getGarments(): Garment[] {
    return this.garments
  }

  static getGarment(id: string): Garment | undefined {
    return this.garments.find((g) => g.id === id)
  }

  static createGarment(garment: Omit<Garment, "id" | "createdAt" | "updatedAt">): Garment {
    const newGarment: Garment = {
      ...garment,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.garments.push(newGarment)
    return newGarment
  }

  static updateGarment(id: string, updates: Partial<Garment>): Garment | null {
    const index = this.garments.findIndex((g) => g.id === id)
    if (index === -1) return null

    this.garments[index] = {
      ...this.garments[index],
      ...updates,
      updatedAt: new Date(),
    }
    return this.garments[index]
  }

  static deleteGarment(id: string): boolean {
    const index = this.garments.findIndex((g) => g.id === id)
    if (index === -1) return false

    this.garments.splice(index, 1)
    return true
  }

  // Item CRUD operations
  static getItems(): Item[] {
    return this.items
  }

  static getItem(id: string): Item | undefined {
    return this.items.find((i) => i.id === id)
  }

  static createItem(item: Omit<Item, "id" | "createdAt" | "updatedAt" | "vendorName">): Item {
    const vendor = this.getVendor(item.vendorId)
    const newItem: Item = {
      ...item,
      id: Date.now().toString(),
      vendorName: vendor?.name || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.items.push(newItem)
    return newItem
  }

  static updateItem(id: string, updates: Partial<Item>): Item | null {
    const index = this.items.findIndex((i) => i.id === id)
    if (index === -1) return null

    if (updates.vendorId) {
      const vendor = this.getVendor(updates.vendorId)
      updates.vendorName = vendor?.name || ""
    }

    this.items[index] = {
      ...this.items[index],
      ...updates,
      updatedAt: new Date(),
    }
    return this.items[index]
  }

  static deleteItem(id: string): boolean {
    const index = this.items.findIndex((i) => i.id === id)
    if (index === -1) return false

    this.items.splice(index, 1)
    return true
  }

  // Transaction CRUD operations
  static getTransactions(): Transaction[] {
    return this.transactions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  static getTransaction(id: string): Transaction | undefined {
    return this.transactions.find((t) => t.id === id)
  }

  static createTransaction(
    transaction: Omit<Transaction, "id" | "createdAt" | "itemName" | "vendorName" | "garmentName">,
  ): Transaction {
    const item = this.getItem(transaction.itemId)
    const vendor = transaction.vendorId ? this.getVendor(transaction.vendorId) : null
    const garment = transaction.garmentId ? this.getGarment(transaction.garmentId) : null

    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
      itemName: item?.name || "",
      vendorName: vendor?.name || "",
      garmentName: garment?.name || "",
      createdAt: new Date(),
    }

    this.transactions.push(newTransaction)

    // Update item stock
    if (item) {
      const stockChange = transaction.type === "inbound" ? transaction.quantity : -transaction.quantity
      this.updateItem(item.id, { currentStock: item.currentStock + stockChange })
    }

    return newTransaction
  }

  static deleteTransaction(id: string): boolean {
    const index = this.transactions.findIndex((t) => t.id === id)
    if (index === -1) return false

    const transaction = this.transactions[index]
    const item = this.getItem(transaction.itemId)

    // Reverse stock change
    if (item) {
      const stockChange = transaction.type === "inbound" ? -transaction.quantity : transaction.quantity
      this.updateItem(item.id, { currentStock: item.currentStock + stockChange })
    }

    this.transactions.splice(index, 1)
    return true
  }

  static getTransactionsByType(type: "inbound" | "outbound"): Transaction[] {
    return this.transactions
      .filter((t) => t.type === type)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  static getTransactionsByItem(itemId: string): Transaction[] {
    return this.transactions
      .filter((t) => t.itemId === itemId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  // Stock Opname CRUD operations
  static getStockOpnames(): StockOpname[] {
    return this.stockOpnames.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  static getStockOpname(id: string): StockOpname | undefined {
    return this.stockOpnames.find((so) => so.id === id)
  }

  static createStockOpname(
    stockOpname: Omit<StockOpname, "id" | "createdAt" | "itemName" | "difference">,
  ): StockOpname {
    const item = this.getItem(stockOpname.itemId)

    const newStockOpname: StockOpname = {
      ...stockOpname,
      id: Date.now().toString(),
      itemName: item?.name || "",
      difference: stockOpname.physicalStock - stockOpname.systemStock,
      createdAt: new Date(),
    }

    this.stockOpnames.push(newStockOpname)
    return newStockOpname
  }

  static updateStockOpname(id: string, updates: Partial<StockOpname>): StockOpname | null {
    const index = this.stockOpnames.findIndex((so) => so.id === id)
    if (index === -1) return null

    this.stockOpnames[index] = {
      ...this.stockOpnames[index],
      ...updates,
    }
    return this.stockOpnames[index]
  }

  static approveStockOpname(id: string, approvedBy: string): StockOpname | null {
    const stockOpname = this.getStockOpname(id)
    if (!stockOpname || stockOpname.status !== "pending") return null

    // Update the item's current stock
    const item = this.getItem(stockOpname.itemId)
    if (item) {
      this.updateItem(item.id, { currentStock: stockOpname.physicalStock })
    }

    // Update stock opname status
    return this.updateStockOpname(id, {
      status: "approved",
      approvedAt: new Date(),
      approvedBy,
    })
  }

  static rejectStockOpname(id: string, approvedBy: string): StockOpname | null {
    return this.updateStockOpname(id, {
      status: "rejected",
      approvedAt: new Date(),
      approvedBy,
    })
  }

  static deleteStockOpname(id: string): boolean {
    const index = this.stockOpnames.findIndex((so) => so.id === id)
    if (index === -1) return false

    this.stockOpnames.splice(index, 1)
    return true
  }

  static getStockOpnamesByStatus(status: "pending" | "approved" | "rejected"): StockOpname[] {
    return this.stockOpnames
      .filter((so) => so.status === status)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  static getStockOpnamesByItem(itemId: string): StockOpname[] {
    return this.stockOpnames
      .filter((so) => so.itemId === itemId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }
}
