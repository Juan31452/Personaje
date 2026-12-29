import { POSES, type Pose, type PoseName } from "./poses";

interface ApiPose {
  name: string;
  parameters?: Record<string, unknown>;
  hands?: Record<string, unknown>;
  expression?: Record<string, unknown>;
  is_active?: boolean;
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

const numericFields = (values?: Record<string, unknown>): Partial<Pose> =>
  Object.fromEntries(
    Object.entries(values ?? {}).filter(
      ([, value]) => typeof value === "number" && Number.isFinite(value),
    ),
  ) as Partial<Pose>;

/**
 * Pide las poses al backend y las mezcla sobre las locales.
 * Si la API no responde, devuelve null y el frontend sigue con poses.ts.
 */
export async function fetchPosesFromApi(): Promise<Record<PoseName, Pose> | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch(`${API_URL}/poses`, {
      signal: controller.signal,
    });
    if (!response.ok) return null;

    const data = (await response.json()) as ApiPose[];
    if (!Array.isArray(data) || data.length === 0) return null;

    const poses: Record<PoseName, Pose> = { ...POSES };
    let loaded = 0;

    for (const item of data) {
      if (item.is_active === false || !(item.name in POSES)) continue;
      const name = item.name as PoseName;
      poses[name] = {
        ...POSES[name],
        ...numericFields(item.parameters),
        ...numericFields(item.hands),
        ...numericFields(item.expression),
      };
      loaded += 1;
    }

    return loaded > 0 ? poses : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}
