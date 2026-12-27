"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mutateServerCollection } from "@/lib/server-api";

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
  if (!name || !description || !subCategoryId) {
    redirect("/products?error=Name%2C%20description%2C%20and%20subcategory%20are%20required.");
  }
  const common = {
    name,
    description,
    ...(field(formData, "type") ? { type: field(formData, "type") } : {}),
    ...(field(formData, "color") ? { color: field(formData, "color") } : {}),
  };
  const payload = id
    ? { ...common, subCategoryId }
    : { ...common, subCategory: { id: subCategoryId } };
  return finishMutation("/api/products", id ? "PUT" : "POST", id, payload, "/products", id ? "Product updated." : "Product created.");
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

export async function saveWarehouseAction(formData: FormData): Promise<never> {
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
    redirect("/warehouses?error=Enter%20a%20valid%20name%2C%20status%2C%20and%20storage%20values.");
  }
  if (available + occupied > capacity) {
    redirect("/warehouses?error=Available%20plus%20occupied%20storage%20cannot%20exceed%20capacity.");
  }

  const locationId = field(formData, "locationId");
  const location = {
    name: field(formData, "locationName"),
    locationType: field(formData, "locationType"),
    address: {
      street: field(formData, "street"),
      city: field(formData, "city"),
      state: field(formData, "state"),
      country: field(formData, "country"),
      zip: field(formData, "zip"),
    },
  };
  if (!id && location.locationType !== "UNIT" && location.locationType !== "SHOP") {
    redirect("/warehouses?error=Choose%20a%20valid%20location%20type.");
  }
  if (id && !locationId) redirect("/warehouses?error=Location%20ID%20is%20required.");
  if (!id && Object.values(location.address).some((value) => !value)) {
    redirect("/warehouses?error=Complete%20all%20warehouse%20location%20address%20fields.");
  }
  if (!id && !location.name) redirect("/warehouses?error=Location%20name%20is%20required.");

  const payload = {
    name,
    status,
    storageCapacity: capacity,
    storageAvailable: available,
    storageOccupied: occupied,
    ...(field(formData, "contactNo") ? { contactNo: field(formData, "contactNo") } : {}),
    ...(field(formData, "supervisorId") ? { supervisorId: field(formData, "supervisorId") } : {}),
    ...(id ? { locationId } : { location }),
  };
  return finishMutation("/api/warehouses", id ? "PUT" : "POST", id, payload, "/warehouses", id ? "Warehouse updated." : "Warehouse created.");
}

export async function createUserAction(formData: FormData): Promise<never> {
  const email = field(formData, "email");
  const contact = field(formData, "contact");
  const roleId = field(formData, "roleId");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !contact || !roleId) {
    redirect("/users?error=Email%2C%20contact%2C%20and%20role%20are%20required.");
  }
  return finishMutation("/api/users", "POST", null, {
    email,
    contact,
    role: { id: roleId },
  }, "/users", "User created.");
}

export async function deactivateUserAction(formData: FormData): Promise<never> {
  const id = field(formData, "id");
  return finishMutation("/api/users", "DELETE", id, undefined, "/users", "User deactivated.");
}
