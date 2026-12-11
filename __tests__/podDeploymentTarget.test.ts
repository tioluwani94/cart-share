import fs from "node:fs";
import path from "node:path";

import appConfig from "../app.json";
import { addPodDeploymentTargetToPodfile } from "../plugins/withPodDeploymentTarget";

// Xcode 27 refuses to build a pod target whose iOS deployment target is below
// 15.0. The plugin adds a step to the Podfile's post_install that raises every
// pod target to the app's minimum. EAS Build doesn't run prebuild, so the
// committed Podfile has to match what the plugin makes.
const read = (file: string) =>
  fs.readFileSync(path.join(__dirname, file), "utf8");
const committedPodfile = () => read("../ios/Podfile");

describe("iOS pod deployment targets", () => {
  it("keeps the pod deployment target plugin in the Expo config", () => {
    expect(appConfig.expo.plugins).toContain(
      "./plugins/withPodDeploymentTarget",
    );
  });

  it("makes the committed Podfile from the Expo SDK 54 template's", () => {
    // ios/Podfile as prebuild made it from the SDK 54 template, before the plugin.
    const sdk54Podfile = read("fixtures/pod-deployment-target/Podfile.sdk54");

    expect(addPodDeploymentTargetToPodfile(sdk54Podfile)).toBe(
      committedPodfile(),
    );
  });

  it("changes a Podfile only once", () => {
    const podfile = committedPodfile();

    expect(addPodDeploymentTargetToPodfile(podfile)).toBe(podfile);
  });

  it("replaces an earlier version of its step", () => {
    const podfile = committedPodfile();
    const withEarlierStep = podfile.replace(
      /(# @generated begin withPodDeploymentTarget.*\n)[\s\S]*?( *# @generated end withPodDeploymentTarget\n)/,
      "$1    puts 'an earlier version'\n$2",
    );

    expect(withEarlierStep).not.toBe(podfile);
    expect(addPodDeploymentTargetToPodfile(withEarlierStep)).toBe(podfile);
  });

  it("refuses a Podfile whose step has lost its end", () => {
    const podfile = committedPodfile();
    const withoutStepEnd = podfile.replace(
      /\n *# @generated end withPodDeploymentTarget\n/,
      "\n",
    );

    expect(withoutStepEnd).not.toBe(podfile);
    expect(() => addPodDeploymentTargetToPodfile(withoutStepEnd)).toThrow(
      /not its end/,
    );
  });

  it("refuses a Podfile that has no post_install block", () => {
    expect(() =>
      addPodDeploymentTargetToPodfile("platform :ios, '17.0'\n"),
    ).toThrow(/post_install/);
  });
});
