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
