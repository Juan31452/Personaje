export interface ExportSceneConfig {
  dialogos: string[];
  durationMs: number;
  backgroundImageUrl: string;
  backgroundZoom: number;
}

export type SceneRenderConfig = Pick<
  ExportSceneConfig,
  "dialogos" | "durationMs" | "backgroundZoom"
>;