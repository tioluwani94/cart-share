import { getGlassSheetMaterial, resolvePercentSnapPoints } from "./bottomSheet";

describe("glass bottom sheet material", () => {
  it("uses a frosted material while transparency is allowed", () => {
    expect(getGlassSheetMaterial({ reduceTransparency: false })).toEqual(
      expect.objectContaining({
        blurIntensity: 72,
        tint: "systemMaterialLight",
        surfaceColor: "rgba(250, 250, 250, 0.74)",
        highlightColor: "rgba(255, 255, 255, 0.12)",
      }),
    );
  });

  it("uses a solid, high-contrast surface when transparency is reduced", () => {
    expect(getGlassSheetMaterial({ reduceTransparency: true })).toEqual(
      expect.objectContaining({
        blurIntensity: 0,
        surfaceColor: "#FAFAFA",
        highlightColor: "transparent",
        borderColor: "rgba(255, 255, 255, 0.72)",
      }),
    );
  });
});

describe("resolvePercentSnapPoints", () => {
  it("sizes percentage snap points against the whole window", () => {
    // A 72% sheet on an 874 pt window stays 629.28 pt tall once the sheet
    // container starts below the status bar.
    expect(resolvePercentSnapPoints(["72%", "94%"], 874)).toEqual([
      629.28, 821.56,
    ]);
  });

  it("keeps fixed snap points as they are", () => {
    expect(resolvePercentSnapPoints([320, "50%"], 800)).toEqual([320, 400]);
  });

  it("leaves animated and missing snap points to the sheet", () => {
    const animatedSnapPoints = { value: ["50%"] };

    expect(resolvePercentSnapPoints(animatedSnapPoints, 800)).toBe(
      animatedSnapPoints,
    );
    expect(resolvePercentSnapPoints(undefined, 800)).toBeUndefined();
  });
});
