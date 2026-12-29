import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { decryptField, encryptField, isEncryptedField } from "./crypto";

// Candidate details and private notes kept encrypted in the database; none of them is searched or filtered on
export const ENCRYPTED_FIELDS: Readonly<Record<string, readonly string[]>> = {
  Candidate: ["address", "phone", "email", "parentsInfo", "about", "lookingFor"],
  PrivateNote: ["body"],
};

type Data = Record<string, unknown>;

const isPlainObject = (value: unknown): value is Data =>
  typeof value === "object" && value !== null && [Object.prototype, null].includes(Object.getPrototypeOf(value));

function encryptValue(value: unknown): unknown {
  if (typeof value === "string") return encryptField(value);
  // Prisma's explicit form, e.g. { phone: { set: "050..." } }
  if (isPlainObject(value) && typeof value.set === "string") return { ...value, set: encryptField(value.set) };
  return value;
}

// Returns write data with the listed fields encrypted; other fields and empty values pass through
export function encryptData<T>(data: T, fields: readonly string[]): T {
  if (Array.isArray(data)) return data.map((row) => encryptData(row, fields)) as T;
  if (!isPlainObject(data)) return data;
  const copy: Data = { ...data };
  for (const field of fields) if (field in copy) copy[field] = encryptValue(copy[field]);
  return copy as T;
}

// Decrypts every encrypted text in a query result, however deeply it is nested in included relations
export function decryptDeep<T>(value: T): T {
  if (typeof value === "string") return (isEncryptedField(value) ? decryptField(value) : value) as T;
  if (Array.isArray(value)) return value.map(decryptDeep) as T;
  if (!isPlainObject(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, decryptDeep(inner)])) as T;
}

// Encrypts the given model's fields in the arguments of a write
export function encryptArgs(model: string | undefined, operation: string, args: Data): Data {
  const fields = model ? ENCRYPTED_FIELDS[model] : undefined;
  if (!fields) return args;
  if (operation === "upsert") return { ...args, create: encryptData(args.create, fields), update: encryptData(args.update, fields) };
  return "data" in args ? { ...args, data: encryptData(args.data, fields) } : args;
}

// Prisma client extension: encrypts listed fields on the way in and decrypts any encrypted text on the way out
export const fieldEncryption = Prisma.defineExtension({
  name: "field-encryption",
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        return decryptDeep(await query(encryptArgs(model, operation, args as Data) as typeof args));
      },
    },
  },
});
