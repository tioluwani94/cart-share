// @ts-check
/**
 * Adopts the UIKit scene life cycle on iOS. An app built with the iOS 27 SDK
 * that doesn't use it is stopped at launch on iOS 27 (Apple TN3187).
 *
 * Expo SDK 58's project template does this, and SDK 57 can opt in through
 * expo-build-properties' `ios.enableSceneSupport`. Expo SDK 54 has neither, so
 * this plugin makes the same change to the SDK 54 template:
 * - Info.plist declares one window scene, managed by SceneDelegate;
 * - SceneDelegate.swift, next to this file, is added to the app target;
 * - AppDelegate.swift leaves the window and React Native's start to it.
 *
 * The ios directory is committed and EAS Build doesn't run prebuild, so the
 * result is checked in as well; __tests__/sceneLifecycle.test.ts keeps the two
 * in step. Remove this plugin when upgrading to Expo SDK 58 or later.
 *
 * It's CommonJS because Expo SDK 54 loads config plugins with require().
 */
const fs = require("node:fs");
const path = require("node:path");
const {
  IOSConfig,
  WarningAggregator,
  withAppDelegate,
  withDangerousMod,
  withInfoPlist,
  withXcodeProject,
} = require("expo/config-plugins");

const PLUGIN_NAME = "withSceneLifecycle";
const SUPPORTED_SDK_MAJOR = 54;
const SCENE_DELEGATE_FILE = "SceneDelegate.swift";
const SCENE_DELEGATE_TEMPLATE = path.join(__dirname, SCENE_DELEGATE_FILE);

const SCENE_MANIFEST = {
  UIApplicationSupportsMultipleScenes: false,
  UISceneConfigurations: {
    UIWindowSceneSessionRoleApplication: [
      {
        UISceneConfigurationName: "Default Configuration",
        UISceneDelegateClassName: "$(PRODUCT_MODULE_NAME).SceneDelegate",
      },
    ],
  },
};

const SDK54_PROPERTIES = `  var reactNativeDelegate: ExpoReactNativeFactoryDelegate?
  var reactNativeFactory: RCTReactNativeFactory?
`;

const SCENE_PROPERTIES = `${SDK54_PROPERTIES}
  private var launchOptions: [UIApplication.LaunchOptionsKey: Any]?
`;

const SDK54_START = `    bindReactNativeFactory(factory)

#if os(iOS) || os(tvOS)
    window = UIWindow(frame: UIScreen.main.bounds)
    factory.startReactNative(
      withModuleName: "main",
      in: window,
      launchOptions: launchOptions)
#endif

    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }
`;

const SCENE_START = `    bindReactNativeFactory(factory)

    // The iOS 27 SDK requires the UIKit scene life cycle. SceneDelegate creates
    // the window when the app's scene connects and calls startReactNative(in:launchOptions:).
    self.launchOptions = launchOptions
    return true
  }

  /// Shows React Native in the connecting scene's window, starting it the first time.
  ///
  /// After starting it, this runs the launch callbacks of Expo's app delegate subscribers,
  /// which need React Native started and a window, as when this delegate created the
  /// window at launch: expo-dev-launcher does. \`sceneLaunchOptions\` carries a link that
  /// launched the app, which now reaches the scene instead of the launch options.
  func startReactNative(
    in window: UIWindow,
    launchOptions sceneLaunchOptions: [UIApplication.LaunchOptionsKey: Any]
  ) {
    if let runningWindow = self.window {
      // The system disconnected the first scene and connected a new one: move the app into it.
      let rootViewController = runningWindow.rootViewController
      runningWindow.rootViewController = nil
      window.rootViewController = rootViewController
      self.window = window
      window.makeKeyAndVisible()
      return
    }

    self.window = window
    let allLaunchOptions = (self.launchOptions ?? [:]).merging(sceneLaunchOptions) { $1 }
    let launchOptions = allLaunchOptions.isEmpty ? nil : allLaunchOptions
    reactNativeFactory?.startReactNative(
      withModuleName: "main",
      in: window,
      launchOptions: launchOptions)
    _ = super.application(UIApplication.shared, didFinishLaunchingWithOptions: launchOptions)
  }
`;

/**
 * Moves the window and React Native's start out of the Expo SDK 54 template's
 * `didFinishLaunchingWithOptions` and into a method SceneDelegate calls.
 * Returns an AppDelegate that already has the change as it is.
 *
 * @param {string} contents AppDelegate.swift
 * @returns {string}
 */
function addSceneLifecycleToAppDelegate(contents) {
  if (contents.includes(SCENE_START)) {
    return contents;
  }
  if (!contents.includes(SDK54_PROPERTIES) || !contents.includes(SDK54_START)) {
    throw new Error(
      `${PLUGIN_NAME} only knows how to change the AppDelegate.swift of the Expo SDK 54 template. ` +
        "Make the change by hand, or upgrade to Expo SDK 58, which adopts the scene life cycle.",
    );
  }
  return contents
    .replace(SDK54_PROPERTIES, SCENE_PROPERTIES)
    .replace(SDK54_START, SCENE_START);
}

/**
 * @param {import("expo/config").ExpoConfig} config
 * @returns {number | undefined}
 */
function getSdkMajor(config) {
  const version = config.sdkVersion ?? require("expo/package.json").version;
  const major = Number.parseInt(String(version).split(".")[0], 10);
  return Number.isNaN(major) ? undefined : major;
}

/** @type {import("expo/config-plugins").ConfigPlugin} */
const withSceneLifecycle = (config) => {
  const sdkMajor = getSdkMajor(config);
  if (sdkMajor !== SUPPORTED_SDK_MAJOR) {
    WarningAggregator.addWarningIOS(
      PLUGIN_NAME,
      `This plugin is for Expo SDK ${SUPPORTED_SDK_MAJOR} and made no changes on SDK ${sdkMajor}. ` +
        "Expo SDK 58 adopts the scene life cycle in its template, and SDK 57 through " +
        "expo-build-properties' ios.enableSceneSupport. Remove ./plugins/withSceneLifecycle.",
    );
    return config;
  }

  config = withInfoPlist(config, (config) => {
    config.modResults.UIApplicationSceneManifest = SCENE_MANIFEST;
    return config;
  });

  config = withAppDelegate(config, (config) => {
    if (config.modResults.language !== "swift") {
      throw new Error(`${PLUGIN_NAME} needs the Swift AppDelegate of the Expo SDK 54 template.`);
    }
    config.modResults.contents = addSceneLifecycleToAppDelegate(config.modResults.contents);
    return config;
  });

  config = withDangerousMod(config, [
    "ios",
    async (config) => {
      const projectName = IOSConfig.XcodeUtils.getProjectName(config.modRequest.projectRoot);
      await fs.promises.copyFile(
        SCENE_DELEGATE_TEMPLATE,
        path.join(config.modRequest.platformProjectRoot, projectName, SCENE_DELEGATE_FILE),
      );
      return config;
    },
  ]);

  return withXcodeProject(config, (config) => {
    const projectName = IOSConfig.XcodeUtils.getProjectName(config.modRequest.projectRoot);
    // Skips the file when the project already builds it.
    IOSConfig.XcodeUtils.addBuildSourceFileToGroup({
      filepath: path.join(projectName, SCENE_DELEGATE_FILE),
      groupName: projectName,
      project: config.modResults,
    });
    return config;
  });
};

module.exports = withSceneLifecycle;
module.exports.SCENE_MANIFEST = SCENE_MANIFEST;
module.exports.SCENE_DELEGATE_TEMPLATE = SCENE_DELEGATE_TEMPLATE;
module.exports.addSceneLifecycleToAppDelegate = addSceneLifecycleToAppDelegate;
