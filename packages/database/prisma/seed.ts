import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function img(seed: string) {
  return `https://picsum.photos/seed/${seed.replace(/\s+/g, "")}/400/400`;
}

async function main() {
  console.log("🌱 Seeding ERP database...");

  // ─── Users ──────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash("admin123", 10);
  const userHash = await bcrypt.hash("user123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@erp.com" },
    update: {},
    create: {
      email: "admin@erp.com",
      passwordHash: adminHash,
      name: "Sameer Nisanka",
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@erp.com" },
    update: {},
    create: {
      email: "user@erp.com",
      passwordHash: userHash,
      name: "John Doe",
      role: "USER",
      isActive: true,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@erp.com" },
    update: {},
    create: {
      email: "manager@erp.com",
      passwordHash: userHash,
      name: "Jane Smith",
      role: "MANAGER",
      isActive: true,
    },
  });

  const users = [admin, user, manager];
  console.log(`✅ Users: admin@erp.com / admin123, user@erp.com / user123, manager@erp.com / user123`);

  // ─── CRM: Pipelines ────────────────────────────────────────────────
  const salesPipeline = await prisma.pipeline.create({
    data: {
      userId: admin.id,
      name: "Sales Pipeline",
      isDefault: true,
      stages: {
        create: [
          { name: "Lead Inbox", order: 0, color: "#6B7280", probability: 10 },
          { name: "Contacted", order: 1, color: "#3B82F6", probability: 25 },
          { name: "Qualified", order: 2, color: "#8B5CF6", probability: 50 },
          { name: "Proposal", order: 3, color: "#F59E0B", probability: 70 },
          { name: "Negotiation", order: 4, color: "#F97316", probability: 85 },
          { name: "Closed Won", order: 5, color: "#10B981", probability: 100 },
          { name: "Closed Lost", order: 6, color: "#EF4444", probability: 0 },
        ],
      },
    },
    include: { stages: true },
  });

  console.log("✅ CRM: Sales Pipeline created");

  // ─── CRM: Contacts ─────────────────────────────────────────────────
  const contactData = [
    { firstName: "Alice", lastName: "Johnson", email: "alice@example.com", phone: "+1-555-0101", company: "TechCorp", position: "CEO" },
    { firstName: "Bob", lastName: "Williams", email: "bob@example.com", phone: "+1-555-0102", company: "DataFlow Inc", position: "CTO" },
    { firstName: "Carol", lastName: "Davis", email: "carol@example.com", phone: "+1-555-0103", company: "CloudBase", position: "VP Sales" },
    { firstName: "David", lastName: "Brown", email: "david@example.com", phone: "+1-555-0104", company: "NetSolutions", position: "Director" },
    { firstName: "Eve", lastName: "Miller", email: "eve@example.com", phone: "+1-555-0105", company: "AI Labs", position: "Head of Product" },
    { firstName: "Frank", lastName: "Wilson", email: "frank@example.com", phone: "+1-555-0106", company: "GreenEnergy", position: "Founder" },
    { firstName: "Grace", lastName: "Taylor", email: "grace@example.com", phone: "+1-555-0107", company: "MediTech", position: "COO" },
    { firstName: "Henry", lastName: "Anderson", email: "henry@example.com", phone: "+1-555-0108", company: "FinSecure", position: "CFO" },
  ];

  const contacts = await Promise.all(
    contactData.map((c) =>
      prisma.contact.create({ data: { userId: admin.id, ...c, tags: ["active", "vip"].slice(0, Math.floor(Math.random() * 3)) } })
    )
  );
  console.log(`✅ CRM: ${contacts.length} contacts created`);

  // ─── CRM: Leads ────────────────────────────────────────────────────
  const leadStatuses = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "WON", "LOST"] as const;
  const leadData = [
    { firstName: "Ivy", lastName: "Clark", company: "StartupXYZ", source: "WEBSITE", budget: 50000 },
    { firstName: "Jack", lastName: "Lee", company: "BigRetail", source: "REFERRAL", budget: 120000 },
    { firstName: "Karen", lastName: "Hall", company: "EduGlobal", source: "LINKEDIN", budget: 30000 },
    { firstName: "Leo", lastName: "White", company: "HealthPlus", source: "COLD_CALL", budget: 75000 },
    { firstName: "Mona", lastName: "Green", company: "LogiTrans", source: "EVENT", budget: 95000 },
    { firstName: "Nick", lastName: "Adams", company: "BuildRight", source: "WEBSITE", budget: 60000 },
  ];

  const leads = await Promise.all(
    leadData.map((l, i) =>
      prisma.lead.create({
        data: {
          userId: admin.id,
          ...l,
          email: `${l.firstName.toLowerCase()}@${l.company.toLowerCase().replace(/[^a-z]/g, "")}.com`,
          phone: `+1-555-${String(200 + i).padStart(4, "0")}`,
          status: leadStatuses[i % leadStatuses.length],
          score: Math.floor(Math.random() * 60) + 20,
        },
      })
    )
  );
  console.log(`✅ CRM: ${leads.length} leads created`);

  // ─── CRM: Deals ────────────────────────────────────────────────────
  const stageIds = salesPipeline.stages.map((s) => s.id);
  const dealData = [
    { title: "ERP Implementation - TechCorp", value: 150000, contactIdx: 0, stageIdx: 4, prob: 85 },
    { title: "Cloud Migration - DataFlow", value: 85000, contactIdx: 1, stageIdx: 3, prob: 70 },
    { title: "AI Analytics - CloudBase", value: 200000, contactIdx: 2, stageIdx: 2, prob: 50 },
    { title: "Network Upgrade - NetSolutions", value: 45000, contactIdx: 3, stageIdx: 5, prob: 100 },
    { title: "Product Launch - AI Labs", value: 95000, contactIdx: 4, stageIdx: 1, prob: 25 },
    { title: "Green Initiative - GreenEnergy", value: 120000, contactIdx: 5, stageIdx: 6, prob: 0 },
    { title: "Medical Device SW - MediTech", value: 180000, contactIdx: 6, stageIdx: 4, prob: 80 },
    { title: "FinSecure Partnership", value: 60000, contactIdx: 7, stageIdx: 2, prob: 45 },
  ];

  const deals = await Promise.all(
    dealData.map((d) =>
      prisma.deal.create({
        data: {
          userId: admin.id,
          contactId: contacts[d.contactIdx].id,
          pipelineId: salesPipeline.id,
          stageId: stageIds[d.stageIdx],
          title: d.title,
          value: d.value,
          probability: d.prob,
          status: d.stageIdx === 5 ? "WON" : d.stageIdx === 6 ? "LOST" : "OPEN",
          expectedClose: new Date(Date.now() + Math.random() * 90 * 86400000),
        },
      })
    )
  );
  console.log(`✅ CRM: ${deals.length} deals created`);

  // ─── HRMS: Departments ─────────────────────────────────────────────
  const deptData = [
    { name: "Engineering", color: "#3B82F6" },
    { name: "Marketing", color: "#8B5CF6" },
    { name: "Sales", color: "#10B981" },
    { name: "Human Resources", color: "#F59E0B" },
    { name: "Finance", color: "#EF4444" },
    { name: "Operations", color: "#6B7280" },
    { name: "Design", color: "#EC4899" },
  ];

  const departments = await Promise.all(
    deptData.map((d) =>
      prisma.department.create({
        data: { userId: admin.id, name: d.name, description: `${d.name} Department`, color: d.color },
      })
    )
  );
  console.log(`✅ HRMS: ${departments.length} departments created`);

  // ─── HRMS: Leave Types ─────────────────────────────────────────────
  const leaveTypes = await Promise.all(
    [
      { name: "Annual Leave", daysAllowed: 20, color: "#3B82F6", isPaid: true },
      { name: "Sick Leave", daysAllowed: 12, color: "#EF4444", isPaid: true },
      { name: "Personal Leave", daysAllowed: 5, color: "#F59E0B", isPaid: false },
      { name: "Maternity Leave", daysAllowed: 90, color: "#EC4899", isPaid: true },
      { name: "Paternity Leave", daysAllowed: 10, color: "#8B5CF6", isPaid: true },
    ].map((lt) => prisma.leaveType.create({ data: { userId: admin.id, ...lt } }))
  );
  console.log(`✅ HRMS: ${leaveTypes.length} leave types created`);

  // ─── HRMS: Employees ───────────────────────────────────────────────
  const empData = [
    { fn: "Sarah", ln: "Connor", email: "sarah@erp.com", pos: "Lead Engineer", dept: 0, salary: 95000 },
    { fn: "Mike", ln: "Chen", email: "mike@erp.com", pos: "Senior Developer", dept: 0, salary: 85000 },
    { fn: "Lisa", ln: "Park", email: "lisa@erp.com", pos: "Marketing Manager", dept: 1, salary: 78000 },
    { fn: "Tom", ln: "Harris", email: "tom@erp.com", pos: "Sales Rep", dept: 2, salary: 65000 },
    { fn: "Anna", ln: "Klein", email: "anna@erp.com", pos: "HR Manager", dept: 3, salary: 72000 },
    { fn: "James", ln: "Wong", email: "james@erp.com", pos: "Accountant", dept: 4, salary: 68000 },
    { fn: "Emily", ln: "Rivera", email: "emily@erp.com", pos: "Operations Lead", dept: 5, salary: 82000 },
    { fn: "Chris", ln: "Patel", email: "chris@erp.com", pos: "UI Designer", dept: 6, salary: 70000 },
  ];

  const employees = await Promise.all(
    empData.map((e, i) =>
      prisma.employee.create({
        data: {
          userId: admin.id,
          firstName: e.fn,
          lastName: e.ln,
          email: e.email,
          phone: `+1-555-${String(300 + i).padStart(4, "0")}`,
          position: e.pos,
          departmentId: departments[e.dept].id,
          salary: e.salary,
          hireDate: new Date(Date.now() - Math.random() * 365 * 86400000 * 2),
          employeeId: `EMP${String(i + 1).padStart(4, "0")}`,
        },
      })
    )
  );
  console.log(`✅ HRMS: ${employees.length} employees created`);

  // ─── HRMS: Attendance ──────────────────────────────────────────────
  const attStatuses = ["PRESENT", "PRESENT", "PRESENT", "LATE", "ABSENT", "PRESENT", "HALF_DAY"] as const;
  for (const emp of employees) {
    for (let d = 0; d < 10; d++) {
      const date = new Date(Date.now() - d * 86400000);
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      const status = attStatuses[Math.floor(Math.random() * attStatuses.length)];
      await prisma.attendance.create({
        data: {
          userId: admin.id,
          employeeId: emp.id,
          date,
          status,
          checkIn: status === "ABSENT" ? null : new Date(date.setHours(8, Math.floor(Math.random() * 30), 0)),
          checkOut: status === "ABSENT" ? null : new Date(date.setHours(17, Math.floor(Math.random() * 30), 0)),
        },
      }).catch(() => {});
    }
  }
  console.log(`✅ HRMS: Attendance records created`);

  // ─── Inventory: Categories ─────────────────────────────────────────
  const catData = [
    { name: "Electronics", color: "#3B82F6" },
    { name: "Clothing", color: "#EC4899" },
    { name: "Food & Beverages", color: "#10B981" },
    { name: "Office Supplies", color: "#F59E0B" },
    { name: "Furniture", color: "#8B5CF6" },
    { name: "Books & Media", color: "#6B7280" },
    { name: "Health & Beauty", color: "#EF4444" },
    { name: "Sports & Outdoors", color: "#F97316" },
  ];

  const categories = await Promise.all(
    catData.map((c) =>
      prisma.category.create({ data: { userId: admin.id, name: c.name, description: `${c.name} category`, color: c.color } })
    )
  );
  console.log(`✅ Inventory: ${categories.length} categories created`);

  // ─── Inventory: Suppliers ──────────────────────────────────────────
  const suppData = [
    { name: "GlobalTech Distributors", contact: "Raj Mehta", city: "New York" },
    { name: "FashionWholesale Inc", contact: "Sophie Laurent", city: "Los Angeles" },
    { name: "FreshFarm Produce", contact: "Carlos Gomez", city: "Miami" },
    { name: "OfficeMax Supplies", contact: "Pat Lee", city: "Chicago" },
    { name: "HomeStyle Furniture", contact: "Olga Petrov", city: "Dallas" },
    { name: "BookWorld Media", contact: "Sam Rivers", city: "Boston" },
    { name: "BeautyGlow Co", contact: "Lily Chen", city: "San Francisco" },
    { name: "SportPro Gear", contact: "Mark Torres", city: "Denver" },
  ];

  const suppliers = await Promise.all(
    suppData.map((s, i) =>
      prisma.supplier.create({
        data: {
          userId: admin.id,
          name: s.name,
          contactName: s.contact,
          email: s.contact.toLowerCase().replace(/\s/g, ".") + "@supplier.com",
          phone: `+1-555-${String(400 + i).padStart(4, "0")}`,
          city: s.city,
          country: "USA",
          address: `${100 + i} ${s.city} Blvd`,
        },
      })
    )
  );
  console.log(`✅ Inventory: ${suppliers.length} suppliers created`);

  // ─── Inventory: Products ───────────────────────────────────────────
  const productData = [
    { name: "Wireless Bluetooth Headphones", sku: "ELEC-001", price: 79.99, cost: 35.00, cat: 0, sup: 0, unit: "pcs" },
    { name: "USB-C Hub 7-in-1", sku: "ELEC-002", price: 34.99, cost: 14.50, cat: 0, sup: 0, unit: "pcs" },
    { name: "Smart LED Light Bulb", sku: "ELEC-003", price: 24.99, cost: 9.00, cat: 0, sup: 0, unit: "pcs" },
    { name: "Portable Power Bank 20000mAh", sku: "ELEC-004", price: 49.99, cost: 22.00, cat: 0, sup: 0, unit: "pcs" },
    { name: "Cotton T-Shirt (Classic Fit)", sku: "CLTH-001", price: 19.99, cost: 6.50, cat: 1, sup: 1, unit: "pcs" },
    { name: "Denim Jacket", sku: "CLTH-002", price: 89.99, cost: 35.00, cat: 1, sup: 1, unit: "pcs" },
    { name: "Running Sneakers", sku: "CLTH-003", price: 129.99, cost: 55.00, cat: 1, sup: 1, unit: "pair" },
    { name: "Organic Green Tea (50 bags)", sku: "FOOD-001", price: 12.99, cost: 4.50, cat: 2, sup: 2, unit: "box" },
    { name: "Dark Chocolate 70% Cocoa", sku: "FOOD-002", price: 5.99, cost: 2.00, cat: 2, sup: 2, unit: "pcs" },
    { name: "Premium Coffee Beans 1kg", sku: "FOOD-003", price: 24.99, cost: 10.00, cat: 2, sup: 2, unit: "kg" },
    { name: "Stapler (Heavy Duty)", sku: "OFFC-001", price: 14.99, cost: 5.00, cat: 3, sup: 3, unit: "pcs" },
    { name: "Executive Desk Lamp", sku: "OFFC-002", price: 39.99, cost: 16.00, cat: 3, sup: 3, unit: "pcs" },
    { name: "Ergonomic Office Chair", sku: "FURN-001", price: 349.99, cost: 150.00, cat: 4, sup: 4, unit: "pcs" },
    { name: "Standing Desk (Electric)", sku: "FURN-002", price: 599.99, cost: 280.00, cat: 4, sup: 4, unit: "pcs" },
    { name: "The Art of Coding (Book)", sku: "BOOK-001", price: 29.99, cost: 12.00, cat: 5, sup: 5, unit: "pcs" },
    { name: "Leadership in Tech", sku: "BOOK-002", price: 24.99, cost: 10.00, cat: 5, sup: 5, unit: "pcs" },
    { name: "Vitamin C Serum 30ml", sku: "HEAL-001", price: 22.99, cost: 8.00, cat: 6, sup: 6, unit: "pcs" },
    { name: "Organic Moisturizer", sku: "HEAL-002", price: 18.99, cost: 6.50, cat: 6, sup: 6, unit: "pcs" },
    { name: "Yoga Mat Premium", sku: "SPRT-001", price: 44.99, cost: 18.00, cat: 7, sup: 7, unit: "pcs" },
    { name: "Resistance Bands Set", sku: "SPRT-002", price: 19.99, cost: 7.00, cat: 7, sup: 7, unit: "set" },
  ];

  const products = await Promise.all(
    productData.map((p) =>
      prisma.product.create({
        data: {
          userId: admin.id,
          name: p.name,
          sku: p.sku,
          barcode: `BAR-${p.sku}`,
          price: p.price,
          costPrice: p.cost,
          unit: p.unit as any,
          minStock: 5,
          maxStock: 100,
          categoryId: categories[p.cat].id,
          supplierId: suppliers[p.sup].id,
          imageUrl: img(p.name),
        },
      })
    )
  );
  console.log(`✅ Inventory: ${products.length} products created (with images)`);

  // ─── Inventory: Stock Movements ────────────────────────────────────
  for (const product of products) {
    await prisma.stockMovement.create({
      data: {
        userId: admin.id,
        productId: product.id,
        type: "INBOUND",
        quantity: Math.floor(Math.random() * 80) + 20,
        reference: `PO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      },
    });
  }
  console.log(`✅ Inventory: Stock movements created`);

  // ─── Accounting: Chart of Accounts ─────────────────────────────────
  const accountData = [
    { code: "1000", name: "Cash", type: "ASSET" as const },
    { code: "1100", name: "Accounts Receivable", type: "ASSET" as const },
    { code: "1200", name: "Inventory", type: "ASSET" as const },
    { code: "1300", name: "Prepaid Expenses", type: "ASSET" as const },
    { code: "1400", name: "Fixed Assets", type: "ASSET" as const },
    { code: "2000", name: "Accounts Payable", type: "LIABILITY" as const },
    { code: "2100", name: "Accrued Liabilities", type: "LIABILITY" as const },
    { code: "2200", name: "Short-term Loans", type: "LIABILITY" as const },
    { code: "3000", name: "Owner's Equity", type: "EQUITY" as const },
    { code: "3100", name: "Retained Earnings", type: "EQUITY" as const },
    { code: "4000", name: "Sales Revenue", type: "REVENUE" as const },
    { code: "4100", name: "Service Revenue", type: "REVENUE" as const },
    { code: "5000", name: "Cost of Goods Sold", type: "EXPENSE" as const },
    { code: "5100", name: "Salaries Expense", type: "EXPENSE" as const },
    { code: "5200", name: "Rent Expense", type: "EXPENSE" as const },
    { code: "5300", name: "Utilities Expense", type: "EXPENSE" as const },
    { code: "5400", name: "Marketing Expense", type: "EXPENSE" as const },
    { code: "5500", name: "Depreciation", type: "EXPENSE" as const },
  ];

  const accounts = await Promise.all(
    accountData.map((a) =>
      prisma.chartAccount.create({ data: { userId: admin.id, code: a.code, name: a.name, type: a.type } })
    )
  );
  console.log(`✅ Accounting: ${accounts.length} chart accounts created`);

  // ─── Accounting: Journal Entries ───────────────────────────────────
  const jeData = [
    { desc: "Opening Balance", ref: "OB-001", lines: [{ accountIdx: 0, debit: 50000 }, { accountIdx: 8, credit: 50000 }] },
    { desc: "Sales Revenue - Q1", ref: "INV-001", lines: [{ accountIdx: 1, debit: 25000 }, { accountIdx: 10, credit: 25000 }] },
    { desc: "Inventory Purchase", ref: "PO-001", lines: [{ accountIdx: 2, debit: 15000 }, { accountIdx: 5, credit: 15000 }] },
    { desc: "Salary Payment", ref: "SAL-001", lines: [{ accountIdx: 14, debit: 12000 }, { accountIdx: 0, credit: 12000 }] },
    { desc: "Rent Payment", ref: "RENT-001", lines: [{ accountIdx: 15, debit: 5000 }, { accountIdx: 0, credit: 5000 }] },
    { desc: "Marketing Campaign", ref: "MKT-001", lines: [{ accountIdx: 17, debit: 3000 }, { accountIdx: 0, credit: 3000 }] },
    { desc: "Equipment Purchase", ref: "FA-001", lines: [{ accountIdx: 4, debit: 25000 }, { accountIdx: 5, credit: 25000 }] },
  ];

  for (let i = 0; i < jeData.length; i++) {
    const je = jeData[i];
    const lines = je.lines.map((l) => ({
      accountId: accounts[l.accountIdx].id,
      debit: l.debit || 0,
      credit: l.credit || 0,
      description: je.desc,
    }));
    await prisma.journalEntry.create({
      data: {
        userId: admin.id,
        entryNumber: `JE-${String(i + 1).padStart(4, "0")}`,
        date: new Date(Date.now() - (jeData.length - i) * 7 * 86400000),
        description: je.desc,
        reference: je.ref,
        lines: { create: lines },
      },
    });
  }
  console.log(`✅ Accounting: ${jeData.length} journal entries created`);

  // ─── Accounting: Invoices ──────────────────────────────────────────
  const invStatuses = ["DRAFT", "SENT", "PAID", "OVERDUE"] as const;
  for (let i = 0; i < 6; i++) {
    const contact = contacts[i % contacts.length];
    const total = Math.floor(Math.random() * 5000) + 500;
    const subtotal = +(total / 1.1).toFixed(2);
    await prisma.invoice.create({
      data: {
        userId: admin.id,
        invoiceNumber: `INV-${String(i + 1).padStart(4, "0")}`,
        customerName: `${contact.firstName} ${contact.lastName}`,
        customerEmail: contact.email,
        date: new Date(Date.now() - (6 - i) * 14 * 86400000),
        dueDate: new Date(Date.now() + (6 - i) * 7 * 86400000),
        status: invStatuses[i % invStatuses.length],
        subtotal,
        taxRate: 10,
        taxAmount: +(subtotal * 0.1).toFixed(2),
        total: +subtotal * 1.1,
        lines: {
          create: Array.from({ length: Math.floor(Math.random() * 3) + 1 }, (_, j) => ({
            description: `Service Item ${j + 1} - ${contact.company}`,
            quantity: Math.floor(Math.random() * 5) + 1,
            unitPrice: +(total / 3).toFixed(2),
            amount: +(total / 3).toFixed(2),
          })),
        },
      },
    });
  }
  console.log(`✅ Accounting: 6 invoices created`);

  // ─── POS: Sessions & Orders ────────────────────────────────────────
  const posSession = await prisma.posSession.create({
    data: {
      userId: admin.id,
      sessionNumber: "POS-0001",
      status: "OPEN",
      openingCash: 500,
      openedAt: new Date(Date.now() - 3600000),
    },
  });

  for (let i = 0; i < 4; i++) {
    const idx = Math.floor(Math.random() * products.length);
    const p = products[idx];
    const qty = Math.floor(Math.random() * 3) + 1;
    const subtotal = +(p.price * qty).toFixed(2);
    const total = +(subtotal * 1.1).toFixed(2);
    await prisma.posOrder.create({
      data: {
        userId: admin.id,
        sessionId: posSession.id,
        orderNumber: `ORD-${String(i + 1).padStart(6, "0")}`,
        customerName: contacts[i % contacts.length].firstName + " " + contacts[i % contacts.length].lastName,
        subtotal,
        taxRate: 10,
        taxAmount: +(subtotal * 0.1).toFixed(2),
        discount: i === 2 ? 5 : 0,
        total,
        method: (["CASH", "CREDIT_CARD", "DEBIT_CARD", "MOBILE_PAYMENT"] as const)[i % 4],
        items: {
          create: [{ name: p.name, quantity: qty, unitPrice: p.price, amount: subtotal, productId: p.id }],
        },
      },
    });
  }

  await prisma.posSession.update({
    where: { id: posSession.id },
    data: { totalSales: 500 },
  });
  console.log(`✅ POS: Session and ${4} orders created`);

  // ─── Admin: Audit Logs ────────────────────────────────────────────
  const actions = ["LOGIN", "CREATE", "UPDATE", "DELETE", "EXPORT", "IMPORT"] as const;
  const entities = ["User", "Contact", "Lead", "Deal", "Product", "Invoice", "Employee"] as const;
  for (let i = 0; i < 20; i++) {
    await prisma.auditLog.create({
      data: {
        userId: admin.id,
        action: actions[Math.floor(Math.random() * actions.length)],
        entity: entities[Math.floor(Math.random() * entities.length)],
        entityId: `id-${Math.random().toString(36).substring(2, 8)}`,
        details: { description: "Seed generated activity" },
        ipAddress: "127.0.0.1",
      },
    });
  }
  console.log(`✅ Admin: 20 audit logs created`);

  // ─── Notifications ─────────────────────────────────────────────────
  const notifTypes = ["INFO", "WARNING", "SUCCESS", "ERROR"] as const;
  const notifMsgs = [
    { title: "Welcome!", message: "Welcome to ERP System. Get started by exploring modules." },
    { title: "Tasks Pending", message: "You have 3 pending approval requests." },
    { title: "Backup Complete", message: "Daily backup completed successfully." },
    { title: "New Update Available", message: "Version 2.1.0 is available for upgrade." },
  ];
  for (const n of notifMsgs) {
    await prisma.notification.create({
      data: {
        userId: admin.id,
        title: n.title,
        message: n.message,
        type: notifTypes[Math.floor(Math.random() * notifTypes.length)],
      },
    });
  }
  console.log(`✅ Notifications created`);

  console.log("\n🎉 Seeding complete!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📧 Login Credentials:");
  console.log("   SUPER_ADMIN: admin@erp.com / admin123");
  console.log("   MANAGER:     manager@erp.com / user123");
  console.log("   USER:        user@erp.com / user123");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
