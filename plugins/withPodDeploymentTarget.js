// @ts-check
/**
 * Builds every CocoaPods target for at least the app's minimum iOS version.
 *
 * Xcode 27 refuses to build a target whose iOS deployment target is below
 * 15.0. React Native's post_install raises the pods' own targets to 15.1, but
 * not the resource bundle targets that CocoaPods adds for some pods: those
 * keep their pod's minimum, as low as 9.0 for SDWebImage. This plugin adds a
 * step to the Podfile's post_install that raises every pod target below the
 * app's minimum to it. The minimum is Podfile.properties.json's
 * ios.deploymentTarget, which @clerk/expo's plugin sets to 17.0. The result
 * is what passing IPHONEOS_DEPLOYMENT_TARGET=17.0 to xcodebuild gave.
 *
 * The ios directory is committed and EAS Build doesn't run prebuild, so the
 * result is checked in as well; __tests__/podDeploymentTarget.test.ts keeps
 * the two in step. Remove this plugin once an Xcode 27 build passes without it.
 *
 * It's CommonJS because Expo SDK 54 loads config plugins with require().
 */
const { withPodfile } = require("expo/config-plugins");

const PLUGIN_NAME = "withPodDeploymentTarget";
const POST_INSTALL = "  post_install do |installer|\n";
const STEP_BEGIN = `    # @generated begin ${PLUGIN_NAME}`;
const STEP_END = `    # @generated end ${PLUGIN_NAME}\n`;

const STEP = `${STEP_BEGIN} (plugins/${PLUGIN_NAME}.js)
    # Xcode 27 refuses deployment targets below iOS 15.0. Some pods' resource
    # bundles still declare one, and react_native_post_install doesn't raise
    # them, so build every pod target for at least the app's minimum.
    app_deployment_target = Gem::Version.new(podfile_properties['ios.deploymentTarget'] || '17.0')
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |build_configuration|
        deployment_target = build_configuration.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
        if deployment_target && Gem::Version.new(deployment_target) < app_deployment_target
          build_configuration.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = app_deployment_target.to_s
        end
      end
    end
${STEP_END}`;

/**
 * Adds the step to the start of the Podfile's post_install block, or replaces
 * an earlier version of it. Returns a Podfile that has the step as it is.
 *
 * @param {string} podfile ios/Podfile
 * @returns {string}
 */
function addPodDeploymentTargetToPodfile(podfile) {
  const begin = podfile.indexOf(STEP_BEGIN);
  if (begin !== -1) {
    const end = podfile.indexOf(STEP_END, begin);
    if (end === -1) {
      throw new Error(
        `${PLUGIN_NAME} found the start of its step in ios/Podfile but not its end. ` +
          "Delete what's left of the step, then run prebuild again.",
      );
    }
    return podfile.slice(0, begin) + STEP + podfile.slice(end + STEP_END.length);
  }
  if (!podfile.includes(POST_INSTALL)) {
    throw new Error(
      `${PLUGIN_NAME} adds its step to the "post_install do |installer|" block of ios/Podfile, ` +
        "and this Podfile has none.",
    );
  }
  return podfile.replace(POST_INSTALL, POST_INSTALL + STEP);
}

/** @type {import("expo/config-plugins").ConfigPlugin} */
const withPodDeploymentTarget = (config) =>
  withPodfile(config, (config) => {
    config.modResults.contents = addPodDeploymentTargetToPodfile(config.modResults.contents);
    return config;
  });

module.exports = withPodDeploymentTarget;
module.exports.addPodDeploymentTargetToPodfile = addPodDeploymentTargetToPodfile;
