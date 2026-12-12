import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={({ route }) => ({
        headerShown: false,
        contentStyle: { backgroundColor: "#FAFAFA" },
        // Light status bar text on the coral welcome, dark on the sign-in form.
        statusBarStyle: route.name === "welcome" ? "light" : "dark",
      })}
    />
  );
}
