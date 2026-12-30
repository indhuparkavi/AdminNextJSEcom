import type { ApiRecord } from "@/lib/api";
import { EntityTable } from "../shared/entity-table";
import type { EntityColumn } from "../shared/entity-table";

export type NamedRelation = {
  id?: string;
  name?: string;
  locationType?: string;
};

export type StockRecord = ApiRecord & {
  quantityTotal?: number;
  quantityAvailable?: number;
  quantityReserved?: number;
  quantityOrdered?: number;
  locationId?: string;
  location?: NamedRelation | string | null;
  status?: string;
};

export type VariantRecord = ApiRecord & {
  image?: string | null;
  type?: string | null;
  price?: number | null;
  colorId?: string;
  stockId?: string;
  color?: NamedRelation | string | null;
  size?: NamedRelation | string | null;
  stock?: StockRecord | null;
};

export type ProductRecord = ApiRecord & {
  name?: string;
  description?: string;
  subCategoryId?: string;
  type?: string | null;
  color?: string | null;
  variants?: VariantRecord[];
  stocks?: StockRecord[];
};

function relationName(relation: NamedRelation | string | null | undefined): string {
  if (typeof relation === "string") return relation;
  return relation?.name ?? relation?.id ?? "";
}

function productColors(product: ProductRecord): string {
  const colors = [...new Set(
    (product.variants ?? [])
      .map((variant) => relationName(variant.color))
      .filter(Boolean),
  )];
  if (!colors.length && product.color) colors.push(product.color);
  return colors.join(", ") || "—";
}

function productVariants(product: ProductRecord): string {
  return (product.variants ?? [])
    .map((variant) => {
      const details = [
        variant.type,
        relationName(variant.size),
        variant.price != null ? `Price ${variant.price}` : "",
      ].filter(Boolean);
      return details.join(" · ");
    })
    .filter(Boolean)
    .join("; ") || "—";
}

function productStocks(product: ProductRecord): StockRecord[] {
  const stocks = product.stocks?.length
    ? product.stocks
    : (product.variants ?? [])
        .map((variant) => variant.stock)
        .filter((stock): stock is StockRecord => Boolean(stock));
  return [...new Map(stocks.map((stock, index) => [stock.id ?? String(index), stock])).values()];
}

function stockSummary(stock: StockRecord): string {
  const quantities = [
    stock.quantityAvailable != null ? `Available ${stock.quantityAvailable}` : "",
    stock.quantityTotal != null ? `Total ${stock.quantityTotal}` : "",
    stock.quantityReserved != null ? `Reserved ${stock.quantityReserved}` : "",
    stock.quantityOrdered != null ? `Ordered ${stock.quantityOrdered}` : "",
    stock.status ?? "",
  ].filter(Boolean);
  return quantities.join(" · ") || "—";
}

function locationName(stock: StockRecord, locations: ApiRecord[]): string {
  const relation =
    typeof stock.location === "object" && stock.location
      ? stock.location
      : undefined;
  const relationId =
    relation?.id ??
    (typeof stock.location === "string" ? stock.location : undefined);
  const locationId = stock.locationId ?? relationId;
  const matchedLocation = locations.find(
    (location) => location.id === locationId,
  );
  const name =
    relation?.name ||
    (typeof matchedLocation?.name === "string" ? matchedLocation.name : "") ||
    (typeof stock.location === "string" && !matchedLocation
      ? stock.location
      : "");
  const locationType =
    relation?.locationType ||
    (typeof matchedLocation?.locationType === "string"
      ? matchedLocation.locationType
      : "");

  if (name && locationType) return `${name} (${locationType})`;
  return name || locationId || "—";
}

function productColumns(locations: ApiRecord[]): EntityColumn<ProductRecord>[] {
  return [
    {
      key: "name",
      header: "Product",
      cell: (product) => <div className="min-w-0"><p className="truncate font-semibold text-slate-800">{product.name}</p><p className="mt-1 truncate text-[11px] text-slate-400">{product.description}</p></div>,
      searchValue: (product) => `${product.name ?? ""} ${product.description ?? ""}`,
    },
    { key: "type", header: "Type", cell: (product) => product.type || "—", searchValue: (product) => product.type ?? "" },
    { key: "color", header: "Color", cell: productColors, searchValue: productColors },
    { key: "variants", header: "Variants", cell: productVariants, searchValue: productVariants },
    {
      key: "stock",
      header: "Stock",
      cell: (product) => {
        const stocks = productStocks(product);
        return stocks.length ? (
          <div className="space-y-1">
            {stocks.map((stock, index) => (
              <p key={stock.id ?? index}>{stockSummary(stock)}</p>
            ))}
          </div>
        ) : "—";
      },
      searchValue: (product) => productStocks(product).map(stockSummary).join(" "),
    },
    {
      key: "location",
      header: "Location",
      cell: (product) => {
        const stocks = productStocks(product);
        return stocks.length ? (
          <div className="space-y-1">
            {stocks.map((stock, index) => (
              <p key={stock.id ?? index}>{locationName(stock, locations)}</p>
            ))}
          </div>
        ) : "—";
      },
      searchValue: (product) =>
        productStocks(product)
          .map((stock) => locationName(stock, locations))
          .join(" "),
    },
  ];
}

export function ProductsTable(props: {
  records: ProductRecord[];
  locations: ApiRecord[];
  error: string;
  query: string;
  page: number;
  renderCreate: React.ReactNode;
  renderActions: (record: ProductRecord) => React.ReactNode;
}) {
  return <EntityTable {...props} columns={productColumns(props.locations)} entityLabel="products" route="/products" />;
}
