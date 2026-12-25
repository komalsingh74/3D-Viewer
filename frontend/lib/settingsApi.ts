import api from "./api";

interface ViewerSettings {
  backgroundColor: string;
  wireframe: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isViewerSettings = (
  value: unknown
): value is ViewerSettings & Record<string, unknown> =>
  isRecord(value) &&
  typeof value.backgroundColor === "string" &&
  typeof value.wireframe === "boolean";

const getUpdatedAt = (settings: Record<string, unknown>) => {
  if (typeof settings.updatedAt !== "string") return Number.NEGATIVE_INFINITY;

  const timestamp = Date.parse(settings.updatedAt);
  return Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp;
};

const parseSettings = (payload: unknown): ViewerSettings => {
  const responseData =
    isRecord(payload) && "data" in payload ? payload.data : payload;
  const candidates = Array.isArray(responseData)
    ? responseData.filter(isViewerSettings)
    : isViewerSettings(responseData)
      ? [responseData]
      : [];

  if (candidates.length === 0) {
    throw new Error(
      "Settings API response must contain backgroundColor and wireframe."
    );
  }

  const settings = candidates.reduce((latest, candidate) =>
    getUpdatedAt(candidate) > getUpdatedAt(latest) ? candidate : latest
  );

  return {
    backgroundColor: settings.backgroundColor,
    wireframe: settings.wireframe,
  };
};

export const getSettings = async () => {
  const response = await api.get<unknown>("/settings");
  return parseSettings(response.data);
};

export const saveSettings = async (
  backgroundColor: string,
  wireframe: boolean
) => {
  const response = await api.post<unknown>("/settings", {
    backgroundColor,
    wireframe,
  });

  return parseSettings(response.data);
};