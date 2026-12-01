import "server-only";
import fs from "fs";
import path from "path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { TableName, Tables } from "./types";
import { buildSeed } from "./seed";

/**
 * Generic table store. Two drivers:
 *  - Supabase/PostgreSQL (when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set) → production
 *  - Local JSON file (data/db.json, or /tmp on serverless) seeded with demo data → zero-config demo
 */
export interface Store {
  driver: "supabase" | "json";
  list<K extends TableName>(table: K, filter?: Partial<Tables[K]>): Promise<Tables[K][]>;
  get<K extends TableName>(table: K, id: string): Promise<Tables[K] | null>;
  insert<K extends TableName>(table: K, row: Tables[K]): Promise<Tables[K]>;
  update<K extends TableName>(table: K, id: string, patch: Partial<Tables[K]>): Promise<Tables[K]>;
  remove<K extends TableName>(table: K, id: string): Promise<void>;
}

type DB = { [K in TableName]: Tables[K][] };

/* ---------------- JSON driver ---------------- */
class JsonStore implements Store {
  driver = "json" as const;
  private file: string;
  private data: DB;

  constructor() {
    const isServerless = !!process.env.VERCEL || !!process.env.AWS_LAMBDA_FUNCTION_NAME;
    const dir = isServerless ? "/tmp/kongu-rekla" : path.join(process.cwd(), "data");
    this.file = path.join(dir, "db.json");
    try {
      fs.mkdirSync(dir, { recursive: true });
      if (fs.existsSync(this.file)) {
        this.data = JSON.parse(fs.readFileSync(this.file, "utf8"));
        const seed = buildSeed();
        for (const k of Object.keys(seed) as TableName[]) if (!this.data[k]) (this.data as any)[k] = seed[k];
      } else {
        this.data = buildSeed();
        this.flush();
      }
    } catch {
      this.data = buildSeed();
    }
  }
  private flush() {
    try {
      fs.writeFileSync(this.file, JSON.stringify(this.data, null, 1));
    } catch {
      /* read-only FS: keep in memory */
    }
  }
  async list<K extends TableName>(table: K, filter?: Partial<Tables[K]>) {
    const rows = this.data[table] as Tables[K][];
    if (!filter) return [...rows];
    return rows.filter((r) => Object.entries(filter).every(([k, v]) => (r as any)[k] === v));
  }
  async get<K extends TableName>(table: K, id: string) {
    return ((this.data[table] as Tables[K][]).find((r: any) => r.id === id) ?? null) as Tables[K] | null;
  }
  async insert<K extends TableName>(table: K, row: Tables[K]) {
    if ((this.data[table] as any[]).some((r) => r.id === (row as any).id)) throw new Error(`Duplicate id ${(row as any).id}`);
    (this.data[table] as Tables[K][]).push(row);
    this.flush();
    return row;
  }
  async update<K extends TableName>(table: K, id: string, patch: Partial<Tables[K]>) {
    const rows = this.data[table] as any[];
    const i = rows.findIndex((r) => r.id === id);
    if (i < 0) throw new Error("Not found");
    rows[i] = { ...rows[i], ...patch, id };
    this.flush();
    return rows[i] as Tables[K];
  }
  async remove<K extends TableName>(table: K, id: string) {
    (this.data as any)[table] = (this.data[table] as any[]).filter((r) => r.id !== id);
    this.flush();
  }
}

/* ---------------- Supabase driver ---------------- */
class SupabaseStore implements Store {
  driver = "supabase" as const;
  constructor(private sb: SupabaseClient) {}
  async list<K extends TableName>(table: K, filter?: Partial<Tables[K]>) {
    let q = this.sb.from(table).select("*");
    if (filter) q = q.match(filter as Record<string, unknown>);
    const { data, error } = await q.limit(5000);
    if (error) throw new Error(error.message);
    return (data ?? []) as Tables[K][];
  }
  async get<K extends TableName>(table: K, id: string) {
    const { data, error } = await this.sb.from(table).select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data ?? null) as Tables[K] | null;
  }
  async insert<K extends TableName>(table: K, row: Tables[K]) {
    const { data, error } = await this.sb.from(table).insert(row as any).select("*").single();
    if (error) throw new Error(error.message);
    return data as Tables[K];
  }
  async update<K extends TableName>(table: K, id: string, patch: Partial<Tables[K]>) {
    const { data, error } = await this.sb.from(table).update(patch as any).eq("id", id).select("*").single();
    if (error) throw new Error(error.message);
    return data as Tables[K];
  }
  async remove<K extends TableName>(table: K, id: string) {
    const { error } = await this.sb.from(table).delete().eq("id", id);
    if (error) throw new Error(error.message);
  }
}

const g = globalThis as unknown as { __krStore?: Store };

export function db(): Store {
  if (!g.__krStore) {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    g.__krStore = url && key
      ? new SupabaseStore(createClient(url, key, { auth: { persistSession: false } }))
      : new JsonStore();
  }
  return g.__krStore;
}

export const uid = (p = "") =>
  p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const nowIso = () => new Date().toISOString();
