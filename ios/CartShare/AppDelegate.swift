import Expo
import React
import ReactAppDependencyProvider

@UIApplicationMain
public class AppDelegate: ExpoAppDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ExpoReactNativeFactoryDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  private var launchOptions: [UIApplication.LaunchOptionsKey: Any]?

  public override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    let delegate = ReactNativeDelegate()
    let factory = ExpoReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory
    bindReactNativeFactory(factory)

    // The iOS 27 SDK requires the UIKit scene life cycle. SceneDelegate creates
    // the window when the app's scene connects and calls startReactNative(in:launchOptions:).
    self.launchOptions = launchOptions
    return true
  }

  /// Shows React Native in the connecting scene's window, starting it the first time.
  ///
  /// After starting it, this runs the launch callbacks of Expo's app delegate subscribers,
  /// which need React Native started and a window, as when this delegate created the
  /// window at launch: expo-dev-launcher does. `sceneLaunchOptions` carries a link that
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

  // Linking API
  public override func application(
    _ app: UIApplication,
    open url: URL,
    options: [UIApplication.OpenURLOptionsKey: Any] = [:]
  ) -> Bool {
    return super.application(app, open: url, options: options) || RCTLinkingManager.application(app, open: url, options: options)
  }

  // Universal Links
  public override func application(
    _ application: UIApplication,
    continue userActivity: NSUserActivity,
    restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void
  ) -> Bool {
    let result = RCTLinkingManager.application(application, continue: userActivity, restorationHandler: restorationHandler)
    return super.application(application, continue: userActivity, restorationHandler: restorationHandler) || result
  }
}

class ReactNativeDelegate: ExpoReactNativeFactoryDelegate {
  // Extension point for config-plugins

  override func sourceURL(for bridge: RCTBridge) -> URL? {
    // needed to return the correct URL for expo-dev-client.
    bridge.bundleURL ?? bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: ".expo/.virtual-metro-entry")
#else
    return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
