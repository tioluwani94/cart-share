export interface GlassSheetMaterial {
  blurIntensity: number;
  tint: "systemMaterialLight";
  surfaceColor: string;
  highlightColor: string;
  borderColor: string;
  handleColor: string;
  backdropOpacity: number;
}

export function getGlassSheetMaterial({
  reduceTransparency,
}: {
  reduceTransparency: boolean;
}): GlassSheetMaterial {
  return {
    blurIntensity: reduceTransparency ? 0 : 72,
    tint: "systemMaterialLight",
    surfaceColor: reduceTransparency
      ? "#FAFAFA"
      : "rgba(250, 250, 250, 0.74)",
    highlightColor: reduceTransparency
      ? "transparent"
      : "rgba(255, 255, 255, 0.12)",
    borderColor: "rgba(255, 255, 255, 0.72)",
    handleColor: "rgba(92, 90, 84, 0.42)",
    backdropOpacity: 0.34,
  };
}

/**
 * Gives percentage snap points ("72%") a fixed height measured against the
 * whole window, the way the sheet sizes them when it can use the full
 * screen. A sheet with a top inset then keeps the same resting height.
 * Fixed heights pass through; animated or missing snap points are left to
 * the sheet.
 */
export function resolvePercentSnapPoints<SnapPoints>(
  snapPoints: SnapPoints,
  windowHeight: number,
): SnapPoints {
  if (!Array.isArray(snapPoints)) return snapPoints;
  return snapPoints.map((snapPoint: unknown) =>
    typeof snapPoint === "string"
      ? (Number(snapPoint.split("%")[0]) * windowHeight) / 100
      : snapPoint,
  ) as SnapPoints;
}
