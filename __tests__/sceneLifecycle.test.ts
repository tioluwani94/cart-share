import fs from "node:fs";
import path from "node:path";

import appConfig from "../app.json";
import {
  SCENE_DELEGATE_TEMPLATE,
  SCENE_MANIFEST,
  addSceneLifecycleToAppDelegate,
} from "../plugins/withSceneLifecycle";

// The iOS 27 SDK requires the UIKit scene life cycle: an app built with it
// that has no scene manifest stops at launch on iOS 27.
const iosAppDir = path.join(__dirname, "../ios/CartShare");
const read = (file: string) => fs.readFileSync(file, "utf8");
// XML without the whitespace between its elements.
const compact = (xml: string) => xml.replace(/>\s+</g, "><").trim();

describe("iOS scene life cycle", () => {
  it("keeps the scene life cycle plugin in the Expo config", () => {
    expect(appConfig.expo.plugins).toContain("./plugins/withSceneLifecycle");
  });

  it("declares one window scene, managed by SceneDelegate", () => {
    const infoPlist = read(path.join(iosAppDir, "Info.plist"));

    expect(SCENE_MANIFEST).toEqual({
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [
          {
            UISceneConfigurationName: "Default Configuration",
            UISceneDelegateClassName: "$(PRODUCT_MODULE_NAME).SceneDelegate",
          },
        ],
      },
    });
    expect(compact(infoPlist)).toContain(
      compact(`
        <key>UIApplicationSceneManifest</key>
        <dict>
          <key>UIApplicationSupportsMultipleScenes</key>
          <false/>
          <key>UISceneConfigurations</key>
          <dict>
            <key>UIWindowSceneSessionRoleApplication</key>
            <array>
              <dict>
                <key>UISceneConfigurationName</key>
                <string>Default Configuration</string>
                <key>UISceneDelegateClassName</key>
                <string>$(PRODUCT_MODULE_NAME).SceneDelegate</string>
              </dict>
            </array>
          </dict>
        </dict>
      `),
    );
  });

  it("builds the plugin's SceneDelegate into the app target", () => {
    const sceneDelegate = read(path.join(iosAppDir, "SceneDelegate.swift"));
    const project = read(
      path.join(__dirname, "../ios/CartShare.xcodeproj/project.pbxproj"),
    );

    expect(sceneDelegate).toBe(read(SCENE_DELEGATE_TEMPLATE));
    expect(project).toContain("/* SceneDelegate.swift in Sources */");
  });

  it("leaves the window and React Native's start to the scene", () => {
    const sdk54AppDelegate = read(
      path.join(__dirname, "fixtures/scene-lifecycle/AppDelegate.sdk54.swift"),
    );
    const appDelegate = read(path.join(iosAppDir, "AppDelegate.swift"));

    expect(addSceneLifecycleToAppDelegate(sdk54AppDelegate)).toBe(appDelegate);
    expect(appDelegate).not.toContain("UIWindow(frame:");
  });

  it("changes an AppDelegate only once", () => {
    const appDelegate = read(path.join(iosAppDir, "AppDelegate.swift"));

    expect(addSceneLifecycleToAppDelegate(appDelegate)).toBe(appDelegate);
  });

  it("refuses an AppDelegate that isn't Expo SDK 54's", () => {
    expect(() =>
      addSceneLifecycleToAppDelegate("class AppDelegate: ExpoAppDelegate {}"),
    ).toThrow(/Expo SDK 54/);
  });
});
