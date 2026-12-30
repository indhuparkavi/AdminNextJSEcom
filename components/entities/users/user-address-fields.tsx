"use client";

import { useState } from "react";

export type UserAddressValue = {
  id?: string;
  addressType?: "HOME" | "WORK" | "OTHER";
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  zip?: string;
  isDefault?: boolean;
};

const emptyAddress = (): UserAddressValue => ({
  addressType: "HOME",
  street: "",
  city: "",
  state: "",
  country: "",
  zip: "",
  isDefault: true,
});

export function UserAddressFields({ initialAddresses }: { initialAddresses: UserAddressValue[] }) {
  const [addresses, setAddresses] = useState<UserAddressValue[]>(
    initialAddresses.length ? initialAddresses : [emptyAddress()],
  );

  function updateAddress(index: number, patch: Partial<UserAddressValue>) {
    setAddresses((current) => current.map((address, addressIndex) => ({
      ...address,
      ...(addressIndex === index ? patch : {}),
      ...(patch.isDefault && addressIndex !== index ? { isDefault: false } : {}),
    })));
  }

  return (
    <section className="space-y-3 sm:col-span-2" aria-label="User addresses">
      <input type="hidden" name="addressesCount" value={addresses.length} />
      {addresses.map((address, index) => (
        <fieldset key={address.id ?? index} className="grid gap-3 rounded-lg border border-line p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-semibold text-slate-700">Address {index + 1}</legend>
          {address.id && <input type="hidden" name={`address_${index}_id`} value={address.id} />}
          <label className="block text-xs font-semibold text-slate-700">
            Type
            <select
              className="field mt-1.5"
              name={`address_${index}_addressType`}
              value={address.addressType ?? "OTHER"}
              onChange={(event) => updateAddress(index, { addressType: event.target.value as UserAddressValue["addressType"] })}
              required
            >
              <option value="HOME">Home</option>
              <option value="WORK">Work</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Street
            <input className="field mt-1.5" name={`address_${index}_street`} value={address.street ?? ""} onChange={(event) => updateAddress(index, { street: event.target.value })} required />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            City
            <input className="field mt-1.5" name={`address_${index}_city`} value={address.city ?? ""} onChange={(event) => updateAddress(index, { city: event.target.value })} required />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            State
            <input className="field mt-1.5" name={`address_${index}_state`} value={address.state ?? ""} onChange={(event) => updateAddress(index, { state: event.target.value })} required />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Country
            <input className="field mt-1.5" name={`address_${index}_country`} value={address.country ?? ""} onChange={(event) => updateAddress(index, { country: event.target.value })} required />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            ZIP / postal code
            <input className="field mt-1.5" name={`address_${index}_zip`} value={address.zip ?? ""} onChange={(event) => updateAddress(index, { zip: event.target.value })} required />
          </label>
          <div className="flex items-center justify-between gap-3 sm:col-span-2">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <input
                type="checkbox"
                name={`address_${index}_isDefault`}
                value="true"
                checked={Boolean(address.isDefault)}
                onChange={(event) => {
                  if (event.target.checked) updateAddress(index, { isDefault: true });
                }}
              />
              Default address
            </label>
            {addresses.length > 1 && (
              <button
                className="text-xs font-semibold text-red-600"
                type="button"
                onClick={() => setAddresses((current) => current.filter((_, addressIndex) => addressIndex !== index))}
              >
                Remove address
              </button>
            )}
          </div>
        </fieldset>
      ))}
      <button
        className="button-secondary"
        type="button"
        onClick={() => setAddresses((current) => [...current, { ...emptyAddress(), isDefault: false }])}
      >
        Add another address
      </button>
    </section>
  );
}
