"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerRecord, mutateServerCollection } from "@/lib/server-api";
import {
  initialOrderStatus,
  isOrderStatus,
  isOrderType,
  normalizeOrderStatus,
} from "@/lib/order-workflow";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

async function finishMutation(
  endpoint: string,
  method: string,
  id: string | null,
  payload: object | undefined,
  route: string,
  successMessage: string,
): Promise<never> {
  const result = await mutateServerCollection(endpoint, method, id, payload);
  if (!result.ok) {
    redirect(`${route}?error=${encodeURIComponent(result.error)}`);
  }

  revalidatePath(route);
  redirect(`${route}?success=${encodeURIComponent(successMessage)}`);
}

export async function saveProductAction(formData: FormData): Promise<never> {
  const id = field(formData, "id") || null;
  const name = field(formData, "name");
  const description = field(formData, "description");
  const subCategoryId = field(formData, "subCategoryId");
  const colorId = field(formData, "colorId");
  const locationId = field(formData, "locationId");
  const price = Number(field(formData, "price"));
  const quantityTotal = Number(field(formData, "quantityTotal"));
  const quantityAvailable = Number(field(formData, "quantityAvailable"));
  const quantityReserved = Number(field(formData, "quantityReserved") || "0");
  const quantityOrdered = Number(field(formData, "quantityOrdered") || "0");
  const stockStatus = field(formData, "stockStatus");
  const image = field(formData, "image");
  const requiredQuantityFields = [
    ["price", price],
    ["quantityTotal", quantityTotal],
    ["quantityAvailable", quantityAvailable],
  ] as const;

  if (
    !name || !description || !subCategoryId || !colorId || !locationId ||
    !image || !stockStatus ||
    requiredQuantityFields.some(([name, value]) => !field(formData, name) || !Number.isFinite(value)) ||
    [price, quantityTotal, quantityAvailable, quantityReserved, quantityOrdered]
      .some((value) => !Number.isFinite(value) || value < 0) ||
    quantityAvailable > quantityTotal
  ) {
    redirect("/products?error=Enter%20valid%20product%2C%20variant%2C%20and%20stock%20details.");
  }
  const common = {
    name,
    description,
    ...(field(formData, "type") ? { type: field(formData, "type") } : {}),
  };
  const variantId = field(formData, "variantId");
  const stockId = field(formData, "stockId");
  const stock = {
    ...(stockId ? { id: stockId } : {}),
    locationId,
    quantityTotal,
    quantityAvailable,
    quantityReserved,
    quantityOrdered,
    status: stockStatus,
  };
  const variant = {
    ...(variantId ? { id: variantId } : {}),
    colorId,
    price,
    image,
    type: field(formData, "variantType"),
    ...(stockId ? { stockId } : {}),
  };
  const payload = {
    ...common,
    subCategory: { id: subCategoryId },
    stock,
    variant,
  };
  return finishMutation("/api/products", id ? "PUT" : "POST", id, payload, "/products", id ? "Product updated." : "Product created.");
}

export async function saveStockAction(formData: FormData): Promise<never> {
  const id = field(formData, "id") || null;
  const productId = field(formData, "productId");
  const locationId = field(formData, "locationId");
  const status = field(formData, "status");
  const quantityTotal = Number(field(formData, "quantityTotal"));
  const quantityAvailable = Number(field(formData, "quantityAvailable"));
  const quantityReserved = Number(field(formData, "quantityReserved") || "0");
  const quantityOrdered = Number(field(formData, "quantityOrdered") || "0");

  if (
    !productId || !locationId || !status ||
    !field(formData, "quantityTotal") || !field(formData, "quantityAvailable") ||
    [quantityTotal, quantityAvailable, quantityReserved, quantityOrdered]
      .some((value) => !Number.isFinite(value) || value < 0) ||
    quantityAvailable > quantityTotal
  ) {
    redirect("/stock?error=Enter%20valid%20stock%2C%20product%2C%20location%2C%20and%20quantities.");
  }

  const payload = {
    productId,
    locationId,
    status,
    quantityTotal,
    quantityAvailable,
    quantityReserved,
    quantityOrdered,
  };
  return finishMutation("/api/stock", id ? "PUT" : "POST", id, payload, "/stock", id ? "Stock updated." : "Stock created.");
}

export async function saveOrderAction(formData: FormData): Promise<never> {
  const id = field(formData, "id") || null;
  const orderType = field(formData, "orderType");
  const status = field(formData, "status");
  const orderedBy = field(formData, "orderedBy");
  const productId = field(formData, "productId");
  const quantity = Number(field(formData, "quantity"));
  const price = Number(field(formData, "price"));
  const fromLocationId = field(formData, "fromLocationId");
  const toLocationId = field(formData, "toLocationId");
  const supplierName = field(formData, "supplierName");

  if (
    !isOrderStatus(orderType, status) ||
    (!id &&
      (!isOrderType(orderType) ||
        status !== initialOrderStatus(orderType))) ||
    !orderedBy ||
    !productId ||
    !field(formData, "quantity") ||
    !Number.isInteger(quantity) ||
    quantity <= 0 ||
    !field(formData, "price") ||
    !Number.isInteger(price) ||
    price <= 0 ||
    (orderType === "Purchase" && !supplierName)
  ) {
    redirect("/orders?error=Enter%20valid%20order%2C%20customer%2C%20product%2C%20quantity%2C%20and%20price%20details.");
  }

  const payload = {
    orderType,
    status,
    orderedBy,
    productId,
    quantity,
    price,
    ...(field(formData, "supplierName")
      ? { supplierName: field(formData, "supplierName") }
      : {}),
    ...(fromLocationId ? { fromLocationId } : {}),
    ...(toLocationId ? { toLocationId } : {}),
  };
  return finishMutation(
    "/api/orders",
    id ? "PUT" : "POST",
    id,
    payload,
    "/orders",
    id ? "Order updated." : "Order created.",
  );
}

export async function recordPaymentForOrderAction(formData: FormData): Promise<never> {
  const id = field(formData, "id");
  const orderType = field(formData, "orderType");
  const currentStatus = normalizeOrderStatus(field(formData, "currentStatus"));
  const amount = Number(field(formData, "amount"));
  const paymentMethod = field(formData, "paymentMethod");
  const transactionId = field(formData, "transactionId");
  const submittedInvoiceId = field(formData, "invoiceId");
  const confirmed = field(formData, "confirmed");
  if (
    !id ||
    currentStatus !== "Confirmed" ||
    !isOrderStatus(orderType, "Paid") ||
    !paymentMethod ||
    !confirmed
  ) {
    redirect("/invoices?error=Complete%20the%20payment%20form%20and%20confirm%20before%20recording%20payment.");
  }

  const orderResult = await getServerRecord<{ price?: number }>(`/api/orders/${encodeURIComponent(id)}`);
  const expectedAmount = Number(orderResult.record?.price || 0);
  if (!orderResult.record || !Number.isFinite(amount) || amount <= 0 || (expectedAmount > 0 && amount !== expectedAmount)) {
    redirect(`/payments/${encodeURIComponent(id)}?error=Enter%20the%20exact%20order%20amount.%20Transaction%20ID%3A%20${encodeURIComponent(transactionId || "Not provided")}`);
  }

  const invoiceResult = await getServerRecord<{ id?: string }>(`/api/invoices/order/${encodeURIComponent(id)}`);
  if (!invoiceResult.record?.id) {
    redirect(`/invoices?error=${encodeURIComponent("No invoice exists for this order.")}`);
  }

  const invoiceId = invoiceResult.record.id;
  if (submittedInvoiceId && submittedInvoiceId !== invoiceId) {
    redirect(`/payments/${encodeURIComponent(id)}?error=${encodeURIComponent("The submitted invoice is not associated with this order.")}`);
  }
  const paymentResult = await mutateServerCollection(
    "/api/payments",
    "POST",
    null,
    {
      invoiceId,
      paymentMethod,
      ...(transactionId ? { transactionId } : {}),
    },
  );
  if (!paymentResult.ok) {
    redirect(`/invoices?error=${encodeURIComponent(paymentResult.error)}`);
  }

  revalidatePath("/invoices");
  revalidatePath("/orders");
  revalidatePath("/payments");
  redirect("/invoices?success=Payment%20recorded.");
}

export async function saveCategoryAction(formData: FormData): Promise<never> {
  const id = field(formData, "id") || null;
  const name = field(formData, "name");
  if (!name) redirect("/categories?error=Category%20name%20is%20required.");
  return finishMutation("/api/categories", id ? "PUT" : "POST", id, { name }, "/categories", id ? "Category updated." : "Category created.");
}

export async function deleteCategoryAction(formData: FormData): Promise<never> {
  const id = field(formData, "id");
  return finishMutation("/api/categories", "DELETE", id, undefined, "/categories", "Category deleted.");
}

export async function saveSubCategoryAction(formData: FormData): Promise<never> {
  const id = field(formData, "id") || null;
  const name = field(formData, "name");
  const categoryId = field(formData, "categoryId");
  if (!name || !categoryId) {
    redirect("/categories?error=Subcategory%20name%20and%20category%20are%20required.");
  }
  return finishMutation(
    "/api/subCategories",
    id ? "PUT" : "POST",
    id,
    { name, categoryId },
    "/categories",
    id ? "Subcategory updated." : "Subcategory created.",
  );
}

export async function deleteSubCategoryAction(formData: FormData): Promise<never> {
  const id = field(formData, "id");
  return finishMutation("/api/subCategories", "DELETE", id, undefined, "/categories", "Subcategory deleted.");
}

export async function saveUnitAction(formData: FormData): Promise<never> {
  const id = field(formData, "id") || null;
  const name = field(formData, "name");
  const warehouseId = field(formData, "warehouseId");
  const storageCapacity = Number(field(formData, "storageCapacity"));
  const storageAvailable = Number(field(formData, "storageAvailable"));
  const status = field(formData, "status");
  const storageType = field(formData, "storageType")
    .split(",")
    .map((type) => type.trim())
    .filter(Boolean);

  if (
    !name ||
    !warehouseId ||
    !status ||
    !storageType.length ||
    !field(formData, "storageCapacity") ||
    !field(formData, "storageAvailable") ||
    !Number.isFinite(storageCapacity) ||
    !Number.isFinite(storageAvailable) ||
    storageCapacity < 0 ||
    storageAvailable < 0 ||
    storageAvailable > storageCapacity
  ) {
    redirect("/units?error=Enter%20valid%20unit%20details%20and%20ensure%20available%20storage%20does%20not%20exceed%20capacity.");
  }

  if (!["Active", "InActive", "Maintence"].includes(status)) {
    redirect("/units?error=Choose%20a%20valid%20unit%20status.");
  }

  return finishMutation(
    "/api/units",
    id ? "PUT" : "POST",
    id,
    { name, warehouseId, storageCapacity, storageAvailable, storageType, status },
    "/units",
    id ? "Unit updated." : "Unit created.",
  );
}

export async function saveWarehouseAction(
  _previousError: string | null,
  formData: FormData,
): Promise<string | null> {
  const id = field(formData, "id") || null;
  const name = field(formData, "name");
  const status = field(formData, "status");
  const capacity = Number(field(formData, "storageCapacity"));
  const available = Number(field(formData, "storageAvailable"));
  const occupied = Number(field(formData, "storageOccupied"));
  if (
    !name ||
    !status ||
    ["storageCapacity", "storageAvailable", "storageOccupied"].some((name) => !field(formData, name)) ||
    [capacity, available, occupied].some((value) => !Number.isFinite(value) || value < 0)
  ) {
    return "Enter a valid name, status, and storage values.";
  }
  if (available + occupied > capacity) {
    return "Available plus occupied storage cannot exceed capacity.";
  }

  const locationId = field(formData, "locationId");
  const location = {
    ...(locationId ? { id: locationId } : {}),
    name: field(formData, "locationName"),
    locationType: field(formData, "locationType"),
    address: {
      addressType: "WAREHOUSE",
      street: field(formData, "street"),
      city: field(formData, "city"),
      state: field(formData, "state"),
      country: field(formData, "country"),
      zip: field(formData, "zip"),
    },
  };
  if (location.locationType !== "UNIT" && location.locationType !== "SHOP") {
    return "Choose a valid location type.";
  }
  if (id && !locationId) return "Location ID is required.";
  if (Object.values(location.address).some((value) => !value)) {
    return "Complete all warehouse location address fields.";
  }
  if (!location.name) return "Location name is required.";

  const payload = {
    name,
    status,
    storageCapacity: capacity,
    storageAvailable: available,
    storageOccupied: occupied,
    ...(field(formData, "contactNo") ? { contactNo: field(formData, "contactNo") } : {}),
    ...(field(formData, "userId")
      ? id
        ? { supervisorId: field(formData, "userId") }
        : { userId: field(formData, "userId") }
      : {}),
    ...(id ? { locationId, location } : { location }),
  };
  const result = await mutateServerCollection(
    "/api/warehouses",
    id ? "PUT" : "POST",
    id,
    payload,
  );
  if (!result.ok) return result.error;

  revalidatePath("/warehouses");
  redirect(
    `/warehouses?success=${encodeURIComponent(id ? "Warehouse updated." : "Warehouse created.")}`,
  );
}

export async function createUserAction(formData: FormData): Promise<never> {
  const payload = userPayload(formData);
  if (!payload || !payload.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || !payload.contact || !payload.profile.name || !payload.role.id) {
    redirect("/users?error=Name%2C%20email%2C%20contact%2C%20and%20role%20are%20required.");
  }
  if (!payload.addresses.length) {
    redirect("/users?error=Add%20at%20least%20one%20address.");
  }
  return finishMutation("/api/users", "POST", null, payload, "/users", "User created.");
}

export async function saveUserAction(formData: FormData): Promise<never> {
  const id = field(formData, "id");
  const payload = userPayload(formData);
  if (!id) redirect("/users?error=A%20user%20ID%20is%20required.");
  if (!payload || !payload.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || !payload.contact || !payload.profile.name || !payload.role.id) {
    redirect(`/users/${encodeURIComponent(id)}?error=${encodeURIComponent("Name, email, contact, and role are required.")}`);
  }
  return finishMutation("/api/users", "PUT", id, payload, `/users/${encodeURIComponent(id)}`, "User updated.");
}

function userPayload(formData: FormData) {
  const email = field(formData, "email");
  const contact = field(formData, "contact");
  const name = field(formData, "name");
  const roleId = field(formData, "roleId");
  const count = Number(field(formData, "addressesCount"));
  if (!Number.isInteger(count) || count < 0) return null;

  const addresses = Array.from({ length: count }, (_, index) => {
    const addressField = (name: string) => field(formData, `address_${index}_${name}`);
    return {
      ...(addressField("id") ? { id: addressField("id") } : {}),
      addressType: addressField("addressType"),
      street: addressField("street"),
      city: addressField("city"),
      state: addressField("state"),
      country: addressField("country"),
      zip: addressField("zip"),
      isDefault: formData.get(`address_${index}_isDefault`) === "true",
    };
  });

  return {
    name,
    email,
    contact,
    role: { id: roleId },
    profile: {
      name,
      email,
      contact,
      gender: field(formData, "gender"),
      ...(field(formData, "dob") ? { dob: field(formData, "dob") } : {}),
      gst: field(formData, "gst"),
      pan: field(formData, "pan"),
      businessType: field(formData, "businessType"),
    },
    addresses,
  };
}

export async function deactivateUserAction(formData: FormData): Promise<never> {
  const id = field(formData, "id");
  return finishMutation("/api/users", "DELETE", id, undefined, "/users", "User deactivated.");
}
